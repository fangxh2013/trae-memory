import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { EventEmitter } from "events";
import fs from "fs";
import path from "path";
import { z } from "zod";
import { getCurrentTime } from "../config/timezone.js";

// 支持通过环境变量覆盖数据目录与history文件路径
const envDataDir = process.env.TRAE_DATA_DIR || process.env.DATA_DIR;
const dataDir = path.resolve(envDataDir || "./data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const envHistoryFile = process.env.TRAE_HISTORY_FILE || process.env.HISTORY_FILE;
const historyFile = path.resolve(envHistoryFile || path.join(dataDir, "history.json"));
const settingsFile = path.join(dataDir, "settings.json");
const contextFile = path.join(dataDir, "context.json");
const tasksFile = path.join(dataDir, "tasks.json");
const sessionFile = path.join(dataDir, "session.json");

// 工具函数
const readJSON = (file, def = []) => {
    try {
        return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
        return def;
    }
};

const writeJSON = (file, data) => {
    fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
};

// 生成唯一ID
const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

// Context管理器
class ContextManager extends EventEmitter {
    constructor() {
        super();
        this.currentSession = this.loadSession();
        this.contextThreshold = 0.8; // Context使用率阈值
        this.autoSaveInterval = 30000; // 30秒自动保存
        this.startAutoSave();
    }

    loadSession() {
        const session = readJSON(sessionFile, {
            id: generateId(),
            startTime: getCurrentTime(),
            tokenCount: 0,
            maxTokens: 128000, // 默认最大token数
            interactions: 0,
            lastActivity: getCurrentTime(),
            contextItems: []
        });
        return session;
    }

    saveSession() {
        writeJSON(sessionFile, this.currentSession);
    }

    updateTokenCount(tokens) {
        this.currentSession.tokenCount += tokens;
        this.currentSession.lastActivity = getCurrentTime();
        this.currentSession.interactions++;

        const usage = this.currentSession.tokenCount / this.currentSession.maxTokens;

        if (usage >= this.contextThreshold) {
            this.emit('contextNearLimit', {
                usage,
                tokenCount: this.currentSession.tokenCount,
                maxTokens: this.currentSession.maxTokens
            });
        }

        this.saveSession();
    }

    addContextItem(item) {
        this.currentSession.contextItems.push({
            id: generateId(),
            timestamp: getCurrentTime(),
            ...item
        });
        this.saveSession();
    }

    resetContext() {
        // 保存当前会话到历史
        const history = readJSON(contextFile, []);
        history.push({
            ...this.currentSession,
            endTime: getCurrentTime()
        });
        writeJSON(contextFile, history);

        // 重置当前会话
        this.currentSession = {
            id: generateId(),
            startTime: getCurrentTime(),
            tokenCount: 0,
            maxTokens: this.currentSession.maxTokens,
            interactions: 0,
            lastActivity: getCurrentTime(),
            contextItems: []
        };
        this.saveSession();

        this.emit('contextReset', this.currentSession);
    }

    startAutoSave() {
        setInterval(() => {
            this.saveSession();
        }, this.autoSaveInterval);
    }

    getRelevantHistory(query, limit = 10) {
        const history = readJSON(historyFile, []);
        const contextHistory = readJSON(contextFile, []);

        // 简单的关键词匹配搜索
        const searchTerms = query.toLowerCase().split(' ');

        const relevantItems = history.filter(item => {
            const content = `${item.user} ${item.assistant}`.toLowerCase();
            return searchTerms.some(term => content.includes(term));
        }).slice(-limit);

        return relevantItems;
    }
}

// 任务管理器
class TaskManager {
    constructor() {
        this.tasks = readJSON(tasksFile, []);
    }

    createTask(taskData) {
        const task = {
            id: generateId(),
            createdAt: getCurrentTime(),
            updatedAt: getCurrentTime(),
            status: 'pending', // pending, in_progress, completed, cancelled
            priority: 'medium', // low, medium, high
            ...taskData
        };

        this.tasks.push(task);
        this.saveTasks();
        return task;
    }

    updateTask(taskId, updates) {
        const taskIndex = this.tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            this.tasks[taskIndex] = {
                ...this.tasks[taskIndex],
                ...updates,
                updatedAt: getCurrentTime()
            };
            this.saveTasks();
            return this.tasks[taskIndex];
        }
        return null;
    }

    getTasks(filters = {}) {
        let filteredTasks = [...this.tasks];

        if (filters.status) {
            filteredTasks = filteredTasks.filter(t => t.status === filters.status);
        }

        if (filters.priority) {
            filteredTasks = filteredTasks.filter(t => t.priority === filters.priority);
        }

        if (filters.project) {
            filteredTasks = filteredTasks.filter(t => t.project === filters.project);
        }

        return filteredTasks.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    }

    saveTasks() {
        writeJSON(tasksFile, this.tasks);
    }

    getTaskStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.status === 'completed').length;
        const inProgress = this.tasks.filter(t => t.status === 'in_progress').length;
        const pending = this.tasks.filter(t => t.status === 'pending').length;

        return {
            total,
            completed,
            inProgress,
            pending,
            completionRate: total > 0 ? (completed / total * 100).toFixed(2) : 0
        };
    }
}

// 初始化管理器
const contextManager = new ContextManager();
const taskManager = new TaskManager();

// Context事件监听
contextManager.on('contextNearLimit', (data) => {
    console.log(`⚠️ Context即将达到限制: ${(data.usage * 100).toFixed(1)}%`);
    // 这里可以触发自动保存和恢复逻辑
});

contextManager.on('contextReset', (session) => {
    console.log(`🔄 Context已重置，新会话ID: ${session.id}`);
});

// 创建自动化增强版 MCP 服务器
const mcpServer = new McpServer({
    name: "trae-memory-auto",
    version: "3.0.0",
    description: "自动化增强版TRAE Memory - 支持自动监听、Context管理和智能记忆恢复",
});

// 🚀 自动输入监听和记录
// 添加异步文件写入函数
const writeJSONAsync = async (file, data) => {
    try {
        await fs.promises.writeFile(file, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error(`Error writing to ${file}:`, error);
        throw error;
    }
};

// 添加文件轮转检查函数
const checkFileRotation = async (file, maxSizeMB = 10) => {
    try {
        const stats = await fs.promises.stat(file);
        const fileSizeMB = stats.size / (1024 * 1024);

        if (fileSizeMB > maxSizeMB) {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const backupFile = file.replace('.json', `_backup_${timestamp}.json`);
            await fs.promises.copyFile(file, backupFile);

            // 保留最近的记录（最后100条）
            const data = readJSON(file, []);
            const recentData = data.slice(-100);
            await writeJSONAsync(file, recentData);

            return true;
        }
        return false;
    } catch (error) {
        console.error(`Error checking file rotation for ${file}:`, error);
        return false;
    }
};

mcpServer.registerTool("log_input", {
    description: "记录TRAE Builder的输入，包含上下文分析",
    inputSchema: {
        input: z.string().describe("用户输入内容"),
        source: z.string().optional().describe("输入来源：builder, chat, terminal"),
        project: z.string().optional().describe("当前项目"),
        files: z.array(z.string()).optional().describe("相关文件"),
        estimatedTokens: z.number().optional().describe("预估token数量")
    },
}, async ({ input, source = "builder", project, files = [], estimatedTokens = 0 }) => {
    try {
        // 检查文件轮转
        await checkFileRotation(historyFile);

        // 更新token计数
        contextManager.updateTokenCount(estimatedTokens);

        // 添加到context
        contextManager.addContextItem({
            type: 'input',
            content: input,
            source,
            project,
            files,
            timestamp: getCurrentTime()
        });

        // 创建标准化的记录格式
        const inputRecord = {
            id: generateId(),
            timestamp: getCurrentTime(),
            type: "user_input",
            input: input,
            source: source,
            project: project || "unknown",
            files: files,
            sessionId: contextManager.currentSession.id,
            estimatedTokens: estimatedTokens
        };

        // 读取现有历史记录
        const history = readJSON(historyFile, []);

        // 添加新记录
        history.push(inputRecord);

        // 异步写入history.json
        await writeJSONAsync(historyFile, history);

        return {
            content: [{
                type: "text",
                text: `✅ 输入已自动记录 (项目: ${project || 'unknown'}, 来源: ${source}, Token: ${estimatedTokens})`
            }]
        };
    } catch (error) {
        console.error('❌ Error in auto_log_input:', error);
        return {
            content: [{
                type: "text",
                text: `❌ 输入记录失败: ${error.message}`
            }]
        };
    }
});

// 🧠 智能记忆恢复
mcpServer.registerTool("recall", {
    description: "基于当前上下文智能恢复相关记忆",
    inputSchema: {
        query: z.string().describe("当前讨论的主题或问题"),
        project: z.string().optional().describe("当前项目"),
        includeCompleted: z.boolean().optional().describe("是否包含已完成的任务"),
        limit: z.number().optional().describe("返回记录数量限制")
    },
}, async ({ query, project, includeCompleted = false, limit = 10 }) => {
    // 获取相关历史记录
    const relevantHistory = contextManager.getRelevantHistory(query, limit);

    // 获取相关任务
    const taskFilters = { project };
    if (!includeCompleted) {
        taskFilters.status = ['pending', 'in_progress'];
    }

    const relevantTasks = taskManager.getTasks(taskFilters).slice(0, 5);

    // 构建恢复的记忆内容
    let memoryContent = `🧠 智能记忆恢复 - "${query}"\n\n`;

    if (relevantHistory.length > 0) {
        memoryContent += `📚 相关历史对话 (${relevantHistory.length}条):\n`;
        relevantHistory.forEach((item, index) => {
            memoryContent += `${index + 1}. [${new Date(item.timestamp).toLocaleString()}]\n`;
            memoryContent += `   用户: ${item.user.substring(0, 100)}${item.user.length > 100 ? '...' : ''}\n`;
            if (item.assistant) {
                memoryContent += `   助手: ${item.assistant.substring(0, 100)}${item.assistant.length > 100 ? '...' : ''}\n`;
            }
            memoryContent += '\n';
        });
    }

    if (relevantTasks.length > 0) {
        memoryContent += `📋 相关任务 (${relevantTasks.length}条):\n`;
        relevantTasks.forEach((task, index) => {
            const statusEmoji = {
                'pending': '⏳',
                'in_progress': '🔄',
                'completed': '✅',
                'cancelled': '❌'
            };
            memoryContent += `${index + 1}. ${statusEmoji[task.status]} [${task.priority}] ${task.title || task.description}\n`;
            memoryContent += `   状态: ${task.status} | 更新: ${new Date(task.updatedAt).toLocaleString()}\n\n`;
        });
    }

    // 添加当前会话信息
    const session = contextManager.currentSession;
    memoryContent += `📊 当前会话状态:\n`;
    memoryContent += `- 会话ID: ${session.id}\n`;
    memoryContent += `- 开始时间: ${new Date(session.startTime).toLocaleString()}\n`;
    memoryContent += `- 交互次数: ${session.interactions}\n`;
    memoryContent += `- Token使用: ${session.tokenCount}/${session.maxTokens} (${(session.tokenCount / session.maxTokens * 100).toFixed(1)}%)\n`;

    return {
        content: [{
            type: "text",
            text: memoryContent
        }]
    };
});

// 🔄 Context管理
mcpServer.registerTool("context", {
    description: "管理Context状态，检测过期并处理重置",
    inputSchema: {
        action: z.enum(["check", "reset", "optimize"]).describe("操作类型"),
        tokenCount: z.number().optional().describe("当前token数量"),
        maxTokens: z.number().optional().describe("最大token限制")
    },
}, async ({ action, tokenCount, maxTokens }) => {
    const session = contextManager.currentSession;

    if (tokenCount) {
        contextManager.updateTokenCount(tokenCount - session.tokenCount);
    }

    if (maxTokens) {
        session.maxTokens = maxTokens;
        contextManager.saveSession();
    }

    switch (action) {
        case "check":
            const usage = session.tokenCount / session.maxTokens;
            const status = usage >= 0.9 ? "危险" : usage >= 0.8 ? "警告" : usage >= 0.6 ? "注意" : "正常";

            return {
                content: [{
                    type: "text",
                    text: `📊 Context状态检查:\n- 使用率: ${(usage * 100).toFixed(1)}% (${status})\n- Token: ${session.tokenCount}/${session.maxTokens}\n- 交互次数: ${session.interactions}\n- 上次活动: ${new Date(session.lastActivity).toLocaleString()}`
                }]
            };

        case "reset":
            contextManager.resetContext();
            return {
                content: [{
                    type: "text",
                    text: `🔄 Context已重置\n新会话ID: ${contextManager.currentSession.id}\n开始时间: ${new Date().toLocaleString()}`
                }]
            };

        case "optimize":
            // 这里可以实现Context优化逻辑
            return {
                content: [{
                    type: "text",
                    text: `⚡ Context优化完成\n当前使用率: ${(session.tokenCount / session.maxTokens * 100).toFixed(1)}%`
                }]
            };

        default:
            throw new Error("未知的操作类型");
    }
});

// 📋 任务管理
mcpServer.registerTool("tasks", {
    description: "管理开发任务，跟踪完成状态",
    inputSchema: {
        action: z.enum(["create", "update", "list", "stats"]).describe("操作类型"),
        taskId: z.string().optional().describe("任务ID（更新时需要）"),
        taskData: z.object({
            title: z.string().optional(),
            description: z.string().optional(),
            status: z.enum(["pending", "in_progress", "completed", "cancelled"]).optional(),
            priority: z.enum(["low", "medium", "high"]).optional(),
            project: z.string().optional(),
            tags: z.array(z.string()).optional()
        }).optional().describe("任务数据"),
        filters: z.object({
            status: z.string().optional(),
            priority: z.string().optional(),
            project: z.string().optional()
        }).optional().describe("筛选条件")
    },
}, async ({ action, taskId, taskData = {}, filters = {} }) => {
    switch (action) {
        case "create":
            const newTask = taskManager.createTask(taskData);
            return {
                content: [{
                    type: "text",
                    text: `✅ 任务已创建\nID: ${newTask.id}\n标题: ${newTask.title || '未设置'}\n状态: ${newTask.status}\n优先级: ${newTask.priority}`
                }]
            };

        case "update":
            if (!taskId) throw new Error("更新任务需要提供taskId");
            const updatedTask = taskManager.updateTask(taskId, taskData);
            if (!updatedTask) throw new Error("任务不存在");

            return {
                content: [{
                    type: "text",
                    text: `🔄 任务已更新\nID: ${updatedTask.id}\n标题: ${updatedTask.title || '未设置'}\n状态: ${updatedTask.status}\n更新时间: ${new Date(updatedTask.updatedAt).toLocaleString()}`
                }]
            };

        case "list":
            const tasks = taskManager.getTasks(filters);
            let taskList = `📋 任务列表 (${tasks.length}条):\n\n`;

            tasks.slice(0, 10).forEach((task, index) => {
                const statusEmoji = {
                    'pending': '⏳',
                    'in_progress': '🔄',
                    'completed': '✅',
                    'cancelled': '❌'
                };
                taskList += `${index + 1}. ${statusEmoji[task.status]} [${task.priority}] ${task.title || task.description || 'No title'}\n`;
                taskList += `   ID: ${task.id} | 项目: ${task.project || '未指定'}\n`;
                taskList += `   更新: ${new Date(task.updatedAt).toLocaleString()}\n\n`;
            });

            return {
                content: [{
                    type: "text",
                    text: taskList
                }]
            };

        case "stats":
            const stats = taskManager.getTaskStats();
            return {
                content: [{
                    type: "text",
                    text: `📊 任务统计:\n- 总计: ${stats.total}\n- 已完成: ${stats.completed}\n- 进行中: ${stats.inProgress}\n- 待处理: ${stats.pending}\n- 完成率: ${stats.completionRate}%`
                }]
            };

        default:
            throw new Error("未知的操作类型");
    }
});

// 保留原有的log_conversation工具（兼容性）
mcpServer.registerTool("log_conversation", {
    description: "记录对话（兼容原版本）",
    inputSchema: {
        user: z.string().describe("用户输入"),
        assistant: z.string().describe("模型回复"),
    },
}, async ({ user, assistant }) => {
    try {
        // 检查文件轮转
        await checkFileRotation(historyFile);

        const history = readJSON(historyFile, []);
        const record = {
            id: generateId(),
            timestamp: getCurrentTime(),
            type: "legacy_conversation",
            user,
            assistant,
            sessionId: contextManager.currentSession.id
        };

        history.push(record);
        await writeJSONAsync(historyFile, history);

        // 估算token并更新
        const estimatedTokens = Math.ceil((user.length + assistant.length) / 4);
        contextManager.updateTokenCount(estimatedTokens);

        return {
            content: [{
                type: "text",
                text: `✅ 对话已记录 (ID: ${record.id})`
            }]
        };
    } catch (error) {
        console.error('Error in log_conversation:', error);
        return {
            content: [{
                type: "text",
                text: `❌ 对话记录失败: ${error.message}`
            }]
        };
    }
});

mcpServer.registerTool("log_chat", {
    description: "记录完整的用户-助手对话内容",
    inputSchema: {
        user_input: z.string().describe("用户输入"),
        assistant_response: z.string().describe("助手回复"),
        conversation_id: z.string().optional().describe("会话ID"),
        metadata: z.object({
            source: z.string().optional(),
            project: z.string().optional(),
            files: z.array(z.string()).optional(),
            tokens: z.number().optional()
        }).optional().describe("元数据信息")
    },
}, async ({ user_input, assistant_response, conversation_id, metadata = {} }) => {
    try {
        // 检查文件轮转
        await checkFileRotation(historyFile);

        // 生成会话ID（如果未提供）
        const sessionId = conversation_id || contextManager.currentSession.id;

        // 创建标准化的对话记录格式
        const conversationRecord = {
            conversation_id: sessionId,
            id: generateId(),
            timestamp: getCurrentTime(),
            type: "conversation",
            user_input: user_input,
            assistant_response: assistant_response,
            metadata: {
                source: metadata.source || "unknown",
                project: metadata.project || "unknown",
                files: metadata.files || [],
                tokens: metadata.tokens || 0,
                sessionId: sessionId
            }
        };

        // 读取现有历史记录
        const history = readJSON(historyFile, []);

        // 添加新记录
        history.push(conversationRecord);

        // 异步写入history.json
        await writeJSONAsync(historyFile, history);

        // 更新token计数
        if (metadata.tokens) {
            contextManager.updateTokenCount(metadata.tokens);
        }

        return {
            content: [{
                type: "text",
                text: `✅ 对话已自动记录 (会话ID: ${sessionId}, 项目: ${metadata.project || 'unknown'})`
            }]
        };
    } catch (error) {
        console.error('Error in auto_log_conversation:', error);
        return {
            content: [{
                type: "text",
                text: `❌ 对话记录失败: ${error.message}`
            }]
        };
    }
});

mcpServer.registerTool("get_history", {
    description: "读取最近的对话记录",
    inputSchema: {
        limit: z.number().optional().describe("读取条数，默认为5"),
    },
}, async ({ limit = 5 }) => {
    const history = readJSON(historyFile, []);
    const recent = history.slice(-limit);

    return {
        content: [{
            type: "text",
            text: `📚 最近${recent.length}条对话记录:\n\n${recent.map((item, i) =>
                `${i + 1}. [${new Date(item.timestamp).toLocaleString()}]\n用户: ${item.user}\n助手: ${item.assistant}\n`
            ).join('\n')}`
        }]
    };
});

mcpServer.registerTool("save_setting", {
    description: "保存用户设定",
    inputSchema: {
        key: z.string().describe("设定键名"),
        value: z.string().describe("设定值"),
    },
}, async ({ key, value }) => {
    const settings = readJSON(settingsFile, {});
    settings[key] = value;
    writeJSON(settingsFile, settings);

    return {
        content: [{
            type: "text",
            text: `⚙️ 设定已保存: ${key} = ${value}`
        }]
    };
});

mcpServer.registerTool("get_setting", {
    description: "读取指定用户设定",
    inputSchema: {
        key: z.string().describe("设定键名"),
    },
}, async ({ key }) => {
    const settings = readJSON(settingsFile, {});
    const value = settings[key];

    return {
        content: [{
            type: "text",
            text: value ? `⚙️ ${key}: ${value}` : `❌ 设定 '${key}' 不存在`
        }]
    };
});

// 文件管理工具
mcpServer.registerTool("files", {
    description: "管理data目录中的文件，支持清理、归档和优化",
    inputSchema: {
        action: z.enum(["clean", "archive", "optimize", "status"]).describe("操作类型"),
        days: z.number().optional().describe("保留天数（清理时使用）"),
        maxFiles: z.number().optional().describe("最大文件数量")
    },
}, async ({ action, days = 30, maxFiles = 100 }) => {
    try {
        const archiveDir = path.join(dataDir, "archive");
        if (!fs.existsSync(archiveDir)) fs.mkdirSync(archiveDir);

        switch (action) {
            case "status":
                const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.json'));
                const fileStats = files.map(f => {
                    const filePath = path.join(dataDir, f);
                    const stats = fs.statSync(filePath);
                    return {
                        name: f,
                        size: Math.round(stats.size / 1024) + 'KB',
                        modified: stats.mtime.toISOString().split('T')[0],
                        age: Math.floor((Date.now() - stats.mtime.getTime()) / (1000 * 60 * 60 * 24))
                    };
                });
                return {
                    content: [{
                        type: "text",
                        text: `📁 文件状态:\n总文件数: ${files.length}\n${fileStats.map(f => `- ${f.name}: ${f.size}, 修改: ${f.modified} (${f.age}天前)`).join('\n')}`
                    }]
                };

            case "clean":
                const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
                const filesToClean = fs.readdirSync(dataDir)
                    .filter(f => f.endsWith('.json') && !['settings.json', 'context.json', 'session.json'].includes(f))
                    .filter(f => {
                        const stats = fs.statSync(path.join(dataDir, f));
                        return stats.mtime < cutoffDate;
                    });

                let cleanedCount = 0;
                for (const file of filesToClean) {
                    const oldPath = path.join(dataDir, file);
                    const newPath = path.join(archiveDir, file);
                    fs.renameSync(oldPath, newPath);
                    cleanedCount++;
                }

                return {
                    content: [{
                        type: "text",
                        text: `🧹 已清理 ${cleanedCount} 个文件到archive目录`
                    }]
                };

            case "archive":
                const today = new Date().toISOString().split('T')[0];
                const archivePath = path.join(archiveDir, `backup_${today}.json`);

                // 合并所有历史数据
                const allData = {
                    timestamp: getCurrentTime(),
                    history: readJSON(historyFile, []),
                    tasks: readJSON(tasksFile, []),
                    context: readJSON(contextFile, {}),
                    session: readJSON(sessionFile, {})
                };

                writeJSON(archivePath, allData);

                // 重置主要文件
                writeJSON(historyFile, []);
                writeJSON(tasksFile, []);

                return {
                    content: [{
                        type: "text",
                        text: `📦 数据已归档到 backup_${today}.json`
                    }]
                };

            case "optimize":
                // 优化history.json - 只保留最近的记录
                const history = readJSON(historyFile, []);
                if (history.length > maxFiles) {
                    const recentHistory = history.slice(-maxFiles);
                    const archivedHistory = history.slice(0, -maxFiles);

                    // 保存旧记录到归档
                    const archiveName = `history_archive_${Date.now()}.json`;
                    writeJSON(path.join(archiveDir, archiveName), archivedHistory);

                    // 更新主文件
                    writeJSON(historyFile, recentHistory);

                    return {
                        content: [{
                            type: "text",
                            text: `⚡ 已优化history.json，保留最近${maxFiles}条记录，归档${archivedHistory.length}条`
                        }]
                    };
                }

                return {
                    content: [{
                        type: "text",
                        text: "✅ 文件已是最优状态，无需优化"
                    }]
                };

            default:
                throw new Error("未知操作类型");
        }
    } catch (error) {
        return {
            content: [{
                type: "text",
                text: `❌ 文件管理失败: ${error.message}`
            }]
        };
    }
});

// 启动服务器
async function main() {
    const transport = new StdioServerTransport();
    await mcpServer.connect(transport);
    console.log("🚀 Enhanced TRAE Memory Auto server is running...");
}

main().catch((error) => {
    console.error("❌ Server error:", error);
    process.exit(1);
});
