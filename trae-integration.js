/**
 * TRAE IDE 集成模块
 * 用于监听IDE事件并自动触发记录功能
 */

import { EventEmitter } from "events";
import fs from "fs";
import path from "path";

class TraeIntegration extends EventEmitter {
    constructor(options = {}) {
        super();
        this.options = {
            autoRecord: true,
            tokenEstimation: true,
            contextThreshold: 0.8,
            ...options
        };
        
        this.isConnected = false;
        this.currentProject = null;
        this.activeFiles = new Set();
        this.sessionData = {
            startTime: new Date().toISOString(),
            interactions: 0,
            totalTokens: 0
        };
        
        this.init();
    }

    init() {
        // 模拟TRAE IDE事件监听
        // 在实际实现中，这里会连接到TRAE IDE的API
        console.log("🔌 初始化TRAE IDE集成...");
        
        // 监听文件系统变化（模拟IDE事件）
        this.watchFileSystem();
        
        // 定期检查IDE状态
        this.startStatusMonitoring();
        
        this.isConnected = true;
        this.emit('connected');
    }

    // 监听文件系统变化
    watchFileSystem() {
        const projectRoot = process.cwd();
        
        try {
            const watcher = fs.watch(projectRoot, { recursive: true }, (eventType, filename) => {
                if (filename && this.shouldTrackFile(filename)) {
                    this.handleFileEvent(eventType, filename);
                }
            });
            
            console.log(`📁 正在监听项目目录: ${projectRoot}`);
        } catch (error) {
            console.warn("⚠️ 无法监听文件系统:", error.message);
        }
    }

    // 判断是否应该跟踪文件
    shouldTrackFile(filename) {
        const ignoredExtensions = ['.log', '.tmp', '.cache', '.git'];
        const ignoredDirs = ['node_modules', '.git', 'dist', 'build'];
        
        // 检查文件扩展名
        const ext = path.extname(filename);
        if (ignoredExtensions.includes(ext)) return false;
        
        // 检查目录
        const parts = filename.split(path.sep);
        if (parts.some(part => ignoredDirs.includes(part))) return false;
        
        return true;
    }

    // 处理文件事件
    handleFileEvent(eventType, filename) {
        const filePath = path.resolve(filename);
        
        if (eventType === 'change') {
            this.activeFiles.add(filePath);
            this.emit('fileChanged', {
                file: filePath,
                timestamp: new Date().toISOString(),
                project: this.currentProject
            });
        }
    }

    // 模拟Builder输入监听
    simulateBuilderInput(input, context = {}) {
        const inputData = {
            content: input,
            timestamp: new Date().toISOString(),
            source: 'builder',
            project: this.currentProject || this.detectProject(),
            files: Array.from(this.activeFiles).slice(-5), // 最近5个活跃文件
            estimatedTokens: this.estimateTokens(input),
            ...context
        };

        this.sessionData.interactions++;
        this.sessionData.totalTokens += inputData.estimatedTokens;

        this.emit('builderInput', inputData);
        
        // 检查是否需要Context管理
        this.checkContextStatus();
        
        return inputData;
    }

    // 估算Token数量
    estimateTokens(text) {
        if (!this.options.tokenEstimation) return 0;
        
        // 简单的token估算：大约4个字符 = 1个token
        const baseTokens = Math.ceil(text.length / 4);
        
        // 考虑代码和特殊字符的额外开销
        const codeBlocks = (text.match(/```[\s\S]*?```/g) || []).length;
        const specialChars = (text.match(/[{}[\]()]/g) || []).length;
        
        return baseTokens + (codeBlocks * 10) + Math.ceil(specialChars / 10);
    }

    // 检测当前项目
    detectProject() {
        const cwd = process.cwd();
        const packageJsonPath = path.join(cwd, 'package.json');
        
        try {
            if (fs.existsSync(packageJsonPath)) {
                const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
                return packageJson.name || path.basename(cwd);
            }
        } catch (error) {
            // 忽略错误
        }
        
        return path.basename(cwd);
    }

    // 检查Context状态
    checkContextStatus() {
        const maxTokens = 128000; // 默认最大token数
        const usage = this.sessionData.totalTokens / maxTokens;
        
        if (usage >= this.options.contextThreshold) {
            this.emit('contextNearLimit', {
                usage,
                totalTokens: this.sessionData.totalTokens,
                maxTokens,
                interactions: this.sessionData.interactions
            });
        }
    }

    // 开始状态监控
    startStatusMonitoring() {
        setInterval(() => {
            this.emit('statusUpdate', {
                isConnected: this.isConnected,
                project: this.currentProject,
                activeFiles: this.activeFiles.size,
                sessionData: this.sessionData
            });
        }, 30000); // 每30秒更新一次状态
    }

    // 设置当前项目
    setProject(projectName) {
        this.currentProject = projectName;
        this.emit('projectChanged', projectName);
    }

    // 获取会话统计
    getSessionStats() {
        return {
            ...this.sessionData,
            duration: Date.now() - new Date(this.sessionData.startTime).getTime(),
            activeFiles: this.activeFiles.size,
            avgTokensPerInteraction: this.sessionData.interactions > 0 
                ? Math.round(this.sessionData.totalTokens / this.sessionData.interactions) 
                : 0
        };
    }

    // 重置会话
    resetSession() {
        this.sessionData = {
            startTime: new Date().toISOString(),
            interactions: 0,
            totalTokens: 0
        };
        this.activeFiles.clear();
        this.emit('sessionReset');
    }

    // 断开连接
    disconnect() {
        this.isConnected = false;
        this.emit('disconnected');
        console.log("🔌 TRAE IDE集成已断开");
    }

    // ============================================
    // 演示和测试方法
    // ============================================

    /**
     * 模拟 Builder 输入
     */
    async simulateBuilderInput(input) {
        console.log(`🎭 [模拟] Builder 输入: ${input}`);
        this.emit('builderInput', {
            input,
            timestamp: new Date().toISOString(),
            source: 'demo'
        });
    }

    /**
     * 模拟 Context 警告
     */
    async simulateContextWarning() {
        console.log('🎭 [模拟] Context 使用率警告');
        this.emit('contextWarning', {
            usage: 0.8,
            threshold: 0.75,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * 模拟 Context 临界状态
     */
    async simulateContextCritical() {
        console.log('🎭 [模拟] Context 临界状态');
        this.emit('contextCritical', {
            usage: 0.95,
            threshold: 0.9,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * 模拟 Context 重置
     */
    async simulateContextReset() {
        console.log('🎭 [模拟] Context 重置');
        this.emit('contextReset', {
            reason: 'token_limit_exceeded',
            timestamp: new Date().toISOString()
        });
    }

    /**
     * 模拟记忆恢复
     */
    async simulateMemoryRecovery() {
        console.log('🎭 [模拟] 记忆恢复');
        this.emit('memoryRecovery', {
            recoveredItems: 5,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * 模拟任务更新
     */
    async simulateTaskUpdate(task) {
        console.log(`🎭 [模拟] 任务更新: ${task.content}`);
        this.emit('taskUpdate', {
            ...task,
            timestamp: new Date().toISOString()
        });
    }
}

// 自动记录处理器
class AutoRecordHandler {
    constructor(traeIntegration, mcpClient) {
        this.trae = traeIntegration;
        this.mcp = mcpClient;
        this.setupEventHandlers();
    }

    setupEventHandlers() {
        // 监听Builder输入
        this.trae.on('builderInput', async (inputData) => {
            try {
                await this.mcp.call('auto_log_input', {
                    input: inputData.content,
                    source: inputData.source,
                    project: inputData.project,
                    files: inputData.files,
                    estimatedTokens: inputData.estimatedTokens
                });
                console.log("✅ 自动记录Builder输入");
            } catch (error) {
                console.error("❌ 自动记录失败:", error);
            }
        });

        // 监听Context即将达到限制
        this.trae.on('contextNearLimit', async (data) => {
            console.log(`⚠️ Context使用率: ${(data.usage * 100).toFixed(1)}%`);
            
            try {
                // 触发记忆恢复
                await this.mcp.call('recover_memory', {
                    query: "当前工作上下文",
                    project: this.trae.currentProject,
                    includeCompleted: false
                });
                
                // 建议重置Context
                console.log("💡 建议重置Context以避免达到限制");
            } catch (error) {
                console.error("❌ 记忆恢复失败:", error);
            }
        });

        // 监听文件变化
        this.trae.on('fileChanged', async (fileData) => {
            // 可以在这里添加文件变化的自动记录逻辑
            console.log(`📝 文件变化: ${path.basename(fileData.file)}`);
        });

        // 监听项目变化
        this.trae.on('projectChanged', (projectName) => {
            console.log(`📁 项目切换: ${projectName}`);
        });
    }
}

// 模拟MCP客户端（用于测试）
class MockMcpClient {
    async call(method, params) {
        console.log(`🔧 MCP调用: ${method}`, params);
        return { success: true };
    }
}

// 导出模块
export { TraeIntegration, AutoRecordHandler, MockMcpClient };

// 如果直接运行此文件，启动演示
if (import.meta.url === `file://${process.argv[1]}`) {
    console.log("🚀 启动TRAE集成演示...");
    
    const trae = new TraeIntegration();
    const mockClient = new MockMcpClient();
    const handler = new AutoRecordHandler(trae, mockClient);
    
    // 演示自动输入记录
    setTimeout(() => {
        trae.simulateBuilderInput("请帮我创建一个React组件", {
            files: ["src/components/Button.jsx", "src/styles/button.css"]
        });
    }, 2000);
    
    setTimeout(() => {
        trae.simulateBuilderInput("添加点击事件处理", {
            files: ["src/components/Button.jsx"]
        });
    }, 4000);
    
    setTimeout(() => {
        console.log("📊 会话统计:", trae.getSessionStats());
    }, 6000);
}