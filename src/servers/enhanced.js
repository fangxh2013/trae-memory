import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import fs from "fs";
import path from "path";
import { z } from "zod";
import { getCurrentTime } from "../config/timezone.js";

const dataDir = path.resolve("./data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const historyFile = path.join(dataDir, "history.json");
const settingsFile = path.join(dataDir, "settings.json");
const contextFile = path.join(dataDir, "context.json");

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

// 创建增强版 MCP 服务器
const mcpServer = new McpServer({
    name: "memory-mcp-enhanced",
    version: "2.0.0",
    description: "增强版记录对话历史与研发上下文的 MCP",
});

// 🔥 增强版对话记录 - 支持丰富的研发上下文
mcpServer.registerTool("log_dev_conversation", {
    description: "记录研发对话，包含代码、文件、项目等上下文信息",
    inputSchema: {
        user: z.string().describe("用户输入"),
        assistant: z.string().describe("模型回复"),
        context: z.object({
            project: z.string().optional().describe("项目名称"),
            files: z.array(z.string()).optional().describe("相关文件路径"),
            codeSnippets: z.array(z.object({
                language: z.string(),
                code: z.string(),
                description: z.string().optional()
            })).optional().describe("代码片段"),
            tags: z.array(z.string()).optional().describe("标签"),
            category: z.string().optional().describe("分类：bug, feature, optimization, discussion"),
            priority: z.enum(["low", "medium", "high"]).optional().describe("优先级"),
            workingDirectory: z.string().optional().describe("工作目录"),
            gitBranch: z.string().optional().describe("Git分支"),
            relatedIssues: z.array(z.string()).optional().describe("相关问题ID")
        }).optional().describe("研发上下文信息")
    },
}, async ({ user, assistant, context = {} }) => {
    const history = readJSON(historyFile, []);
    const record = {
        id: generateId(),
        timestamp: getCurrentTime(),
        user,
        assistant,
        context: {
            project: context.project || "unknown",
            files: context.files || [],
            codeSnippets: context.codeSnippets || [],
            tags: context.tags || [],
            category: context.category || "discussion",
            priority: context.priority || "medium",
            workingDirectory: context.workingDirectory || process.cwd(),
            gitBranch: context.gitBranch,
            relatedIssues: context.relatedIssues || []
        }
    };

    history.push(record);
    writeJSON(historyFile, history);

    return {
        content: [
            {
                type: "text",
                text: `✅ 已记录研发对话 [${record.id}]，总计 ${history.length} 条记录\n📁 项目: ${record.context.project}\n🏷️ 标签: ${record.context.tags.join(', ') || '无'}\n📂 分类: ${record.context.category}`,
            },
        ],
    };
});

// 🔍 智能搜索历史记录
mcpServer.registerTool("search_history", {
    description: "搜索历史记录，支持关键词、标签、项目、时间范围等过滤",
    inputSchema: {
        query: z.string().optional().describe("搜索关键词"),
        project: z.string().optional().describe("项目名称"),
        tags: z.array(z.string()).optional().describe("标签过滤"),
        category: z.string().optional().describe("分类过滤"),
        priority: z.string().optional().describe("优先级过滤"),
        dateFrom: z.string().optional().describe("开始日期 (ISO格式)"),
        dateTo: z.string().optional().describe("结束日期 (ISO格式)"),
        limit: z.number().optional().describe("返回条数限制，默认10")
    },
}, async ({ query, project, tags, category, priority, dateFrom, dateTo, limit = 10 }) => {
    const history = readJSON(historyFile, []);

    let filtered = history.filter(record => {
        // 关键词搜索
        if (query) {
            const searchText = `${record.user} ${record.assistant}`.toLowerCase();
            if (!searchText.includes(query.toLowerCase())) return false;
        }

        // 项目过滤
        if (project && record.context?.project !== project) return false;

        // 标签过滤
        if (tags && tags.length > 0) {
            const recordTags = record.context?.tags || [];
            if (!tags.some(tag => recordTags.includes(tag))) return false;
        }

        // 分类过滤
        if (category && record.context?.category !== category) return false;

        // 优先级过滤
        if (priority && record.context?.priority !== priority) return false;

        // 时间范围过滤
        if (dateFrom && new Date(record.timestamp) < new Date(dateFrom)) return false;
        if (dateTo && new Date(record.timestamp) > new Date(dateTo)) return false;

        return true;
    });

    // 按时间倒序排列，取最新的记录
    filtered = filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, limit);

    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    query: { query, project, tags, category, priority, dateFrom, dateTo },
                    count: filtered.length,
                    total: history.length,
                    results: filtered
                }, null, 2),
            },
        ],
    };
});

// 📊 获取项目统计信息
mcpServer.registerTool("get_project_stats", {
    description: "获取项目的统计信息和活动概览",
    inputSchema: {
        project: z.string().optional().describe("项目名称，不指定则返回所有项目"),
        days: z.number().optional().describe("统计天数，默认30天")
    },
}, async ({ project, days = 30 }) => {
    const history = readJSON(historyFile, []);
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const recentHistory = history.filter(record =>
        new Date(record.timestamp) >= cutoffDate &&
        (!project || record.context?.project === project)
    );

    // 统计信息
    const stats = {
        totalRecords: recentHistory.length,
        projects: {},
        categories: {},
        tags: {},
        priorities: {},
        dailyActivity: {}
    };

    recentHistory.forEach(record => {
        const proj = record.context?.project || 'unknown';
        const cat = record.context?.category || 'discussion';
        const pri = record.context?.priority || 'medium';
        const date = record.timestamp.split('T')[0];

        // 项目统计
        stats.projects[proj] = (stats.projects[proj] || 0) + 1;

        // 分类统计
        stats.categories[cat] = (stats.categories[cat] || 0) + 1;

        // 优先级统计
        stats.priorities[pri] = (stats.priorities[pri] || 0) + 1;

        // 标签统计
        (record.context?.tags || []).forEach(tag => {
            stats.tags[tag] = (stats.tags[tag] || 0) + 1;
        });

        // 每日活动
        stats.dailyActivity[date] = (stats.dailyActivity[date] || 0) + 1;
    });

    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    period: `${days} days`,
                    project: project || "all projects",
                    stats
                }, null, 2),
            },
        ],
    };
});

// 💾 导出项目数据
mcpServer.registerTool("export_project_data", {
    description: "导出指定项目的所有数据",
    inputSchema: {
        project: z.string().describe("项目名称"),
        format: z.enum(["json", "markdown"]).optional().describe("导出格式，默认json")
    },
}, async ({ project, format = "json" }) => {
    const history = readJSON(historyFile, []);
    const projectData = history.filter(record => record.context?.project === project);

    if (format === "markdown") {
        let markdown = `# ${project} 项目记录\n\n`;
        markdown += `总记录数: ${projectData.length}\n`;
        markdown += `导出时间: ${getCurrentTime()}\n\n`;

        projectData.forEach((record, index) => {
            markdown += `## 记录 ${index + 1} - ${record.id}\n`;
            markdown += `**时间**: ${record.timestamp}\n`;
            markdown += `**分类**: ${record.context.category}\n`;
            markdown += `**标签**: ${record.context.tags.join(', ')}\n\n`;
            markdown += `**用户**: ${record.user}\n\n`;
            markdown += `**助手**: ${record.assistant}\n\n`;

            if (record.context.codeSnippets?.length > 0) {
                markdown += `**代码片段**:\n`;
                record.context.codeSnippets.forEach(snippet => {
                    markdown += `\`\`\`${snippet.language}\n${snippet.code}\n\`\`\`\n`;
                    if (snippet.description) markdown += `*${snippet.description}*\n`;
                });
            }

            markdown += `---\n\n`;
        });

        const exportFile = path.join(dataDir, `export_${project}_${Date.now()}.md`);
        fs.writeFileSync(exportFile, markdown, 'utf8');

        return {
            content: [
                {
                    type: "text",
                    text: `✅ 已导出 ${project} 项目数据到 ${exportFile}\n📊 共 ${projectData.length} 条记录`,
                },
            ],
        };
    } else {
        const exportFile = path.join(dataDir, `export_${project}_${Date.now()}.json`);
        writeJSON(exportFile, {
            project,
            exportTime: getCurrentTime(),
            recordCount: projectData.length,
            data: projectData
        });

        return {
            content: [
                {
                    type: "text",
                    text: `✅ 已导出 ${project} 项目数据到 ${exportFile}\n📊 共 ${projectData.length} 条记录`,
                },
            ],
        };
    }
});

// 保持原有的基础功能
mcpServer.registerTool("log_conversation", {
    description: "记录基础对话（兼容原版本）",
    inputSchema: {
        user: z.string().describe("用户输入"),
        assistant: z.string().describe("模型回复"),
    },
}, async ({ user, assistant }) => {
    const history = readJSON(historyFile, []);
    history.push({
        id: generateId(),
        timestamp: getCurrentTime(),
        user,
        assistant,
        context: {
            project: "default",
            category: "discussion",
            priority: "medium",
            tags: [],
            files: [],
            codeSnippets: []
        }
    });
    writeJSON(historyFile, history);
    return {
        content: [
            {
                type: "text",
                text: `已记录对话，总计 ${history.length} 条记录`,
            },
        ],
    };
});

mcpServer.registerTool("get_history", {
    description: "读取最近的对话记录",
    inputSchema: {
        limit: z.number().optional().describe("读取条数，默认为5"),
    },
}, async ({ limit = 5 }) => {
    const history = readJSON(historyFile, []);
    const slice = history.slice(-limit);
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({ count: slice.length, data: slice }, null, 2),
            },
        ],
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
        content: [
            {
                type: "text",
                text: `已保存设定 ${key}=${value}`,
            },
        ],
    };
});

mcpServer.registerTool("get_setting", {
    description: "读取指定用户设定",
    inputSchema: {
        key: z.string().describe("设定键名"),
    },
}, async ({ key }) => {
    const settings = readJSON(settingsFile, {});
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({ key, value: settings[key] ?? null }, null, 2),
            },
        ],
    };
});

// 启动服务器
async function main() {
    const transport = new StdioServerTransport();
    await mcpServer.connect(transport);
    console.log("Enhanced TRAE Memory server is running...");
}

main().catch((error) => {
    console.error("Server error:", error);
    process.exit(1);
});