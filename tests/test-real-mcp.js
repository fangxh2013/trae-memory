#!/usr/bin/env node

/**
 * 真实的 MCP 客户端测试脚本
 * 连接到正在运行的 TRAE Memory 自动化服务进行测试
 */

import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { spawn } from "child_process";
import fs from 'fs';

console.log("🧪 开始真实 MCP 客户端测试...\n");

// 检查服务是否已经运行
function checkServiceRunning() {
    try {
        // 检查是否有 session.json 文件被更新（表示服务在运行）
        const sessionPath = './data/session.json';
        if (fs.existsSync(sessionPath)) {
            const stats = fs.statSync(sessionPath);
            const now = new Date();
            const fileTime = new Date(stats.mtime);
            const diffMinutes = (now - fileTime) / (1000 * 60);
            
            if (diffMinutes < 5) {
                console.log("✅ 检测到 TRAE Memory 服务正在运行");
                return true;
            }
        }
        console.log("⚠️ 未检测到活跃的 TRAE Memory 服务");
        return false;
    } catch (error) {
        console.log("⚠️ 无法检查服务状态:", error.message);
        return false;
    }
}

async function testMcpConnection() {
    console.log("🔌 尝试连接到 TRAE Memory MCP 服务...");
    
    // 启动一个新的 MCP 服务器进程用于测试
    const serverProcess = spawn("node", ["index-auto.js"], {
        stdio: ["pipe", "pipe", "pipe"],
        cwd: process.cwd()
    });

    // 等待服务器启动
    await new Promise(resolve => setTimeout(resolve, 2000));

    const transport = new StdioClientTransport({
        reader: serverProcess.stdout,
        writer: serverProcess.stdin
    });

    const client = new Client({
        name: "test-client",
        version: "1.0.0"
    }, {
        capabilities: {}
    });

    try {
        // 连接到服务器
        await client.connect(transport);
        console.log("✅ 成功连接到 MCP 服务\n");

        // 测试 1: 自动记录输入
        console.log("📝 测试 1: 自动记录 Builder 输入");
        const result1 = await client.request({
            method: "tools/call",
            params: {
                name: "auto_log_input",
                arguments: {
                    input: "创建一个用户登录组件",
                    source: "builder",
                    project: "test-react-app",
                    files: ["src/components/Login.jsx"],
                    estimatedTokens: 30
                }
            }
        });
        console.log("结果:", JSON.parse(result1.content[0].text));
        console.log("");

        // 测试 2: 记录对话
        console.log("📝 测试 2: 记录对话");
        const result2 = await client.request({
            method: "tools/call",
            params: {
                name: "log_conversation",
                arguments: {
                    user: "请帮我添加状态管理",
                    assistant: "我来帮你添加 Redux 状态管理。首先创建 store..."
                }
            }
        });
        console.log("结果:", JSON.parse(result2.content[0].text));
        console.log("");

        // 测试 3: 获取历史记录
        console.log("📚 测试 3: 获取历史记录");
        const result3 = await client.request({
            method: "tools/call",
            params: {
                name: "get_history",
                arguments: {
                    limit: 3
                }
            }
        });
        console.log("历史记录:", JSON.parse(result3.content[0].text));
        console.log("");

        // 测试 4: 保存设置
        console.log("⚙️ 测试 4: 保存用户设置");
        const result4 = await client.request({
            method: "tools/call",
            params: {
                name: "save_setting",
                arguments: {
                    key: "test_preference",
                    value: "自动记录所有 Builder 输入"
                }
            }
        });
        console.log("结果:", JSON.parse(result4.content[0].text));
        console.log("");

        // 测试 5: 获取设置
        console.log("📖 测试 5: 获取用户设置");
        const result5 = await client.request({
            method: "tools/call",
            params: {
                name: "get_setting",
                arguments: {
                    key: "test_preference"
                }
            }
        });
        console.log("设置值:", JSON.parse(result5.content[0].text));
        console.log("");

        // 测试 6: 记忆恢复
        console.log("🧠 测试 6: 智能记忆恢复");
        const result6 = await client.request({
            method: "tools/call",
            params: {
                name: "recover_memory",
                arguments: {
                    query: "React 组件开发",
                    project: "test-react-app",
                    limit: 2
                }
            }
        });
        console.log("恢复的记忆:", JSON.parse(result6.content[0].text));
        console.log("");

        console.log("🎉 所有 MCP 测试完成！");

    } catch (error) {
        console.error("❌ MCP 测试失败:", error.message);
    } finally {
        // 清理资源
        try {
            await client.close();
        } catch (e) {
            // 忽略关闭错误
        }
        serverProcess.kill();
    }
}

async function checkDataFiles() {
    console.log("\n📁 检查测试后的数据文件:");
    
    const dataFiles = ['history.json', 'session.json', 'settings.json', 'context.json', 'tasks.json'];
    
    for (const file of dataFiles) {
        const filePath = `./data/${file}`;
        try {
            if (fs.existsSync(filePath)) {
                const content = fs.readFileSync(filePath, 'utf8');
                const data = JSON.parse(content);
                console.log(`\n📄 ${file}:`);
                console.log(JSON.stringify(data, null, 2));
            } else {
                console.log(`\n📄 ${file}: 文件不存在`);
            }
        } catch (error) {
            console.log(`\n📄 ${file}: 读取失败 - ${error.message}`);
        }
    }
}

// 主测试流程
async function main() {
    // 检查服务状态
    checkServiceRunning();
    
    // 运行 MCP 连接测试
    await testMcpConnection();
    
    // 检查数据文件
    await checkDataFiles();
    
    console.log("\n✨ 测试完成！");
}

main().catch(console.error);