#!/usr/bin/env node

/**
 * 简化的自动记录功能测试
 * 直接操作数据文件来模拟和验证自动记录功能
 */

import fs from 'fs';
import path from 'path';
import { getCurrentTime } from '../src/config/timezone.js';

const dataDir = './data';
const historyFile = path.join(dataDir, 'history.json');
const sessionFile = path.join(dataDir, 'session.json');
const settingsFile = path.join(dataDir, 'settings.json');

console.log("🧪 开始简化的自动记录功能测试...\n");

// 工具函数
const readJSON = (file, def = []) => {
    try {
        if (!fs.existsSync(file)) return def;
        const content = fs.readFileSync(file, 'utf8').trim();
        if (!content) return def;
        return JSON.parse(content);
    } catch (error) {
        console.log(`读取 ${file} 失败:`, error.message);
        return def;
    }
};

const writeJSON = (file, data) => {
    try {
        fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error(`写入 ${file} 失败:`, error.message);
        return false;
    }
};

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

function simulateAutoLogInput(input, source = 'builder', project = null, files = [], estimatedTokens = 0) {
    console.log(`📝 模拟自动记录输入: "${input}"`);

    // 读取现有历史记录
    const history = readJSON(historyFile, []);

    // 创建新记录
    const record = {
        id: generateId(),
        timestamp: getCurrentTime(),
        type: 'input',
        source: source,
        content: input,
        project: project,
        files: files,
        estimatedTokens: estimatedTokens,
        metadata: {
            wordCount: input.split(' ').length,
            charCount: input.length
        }
    };

    // 添加到历史记录
    history.push(record);

    // 保持最近100条记录
    if (history.length > 100) {
        history.splice(0, history.length - 100);
    }

    // 保存历史记录
    if (writeJSON(historyFile, history)) {
        console.log(`✅ 成功记录输入，历史记录总数: ${history.length}`);
        return record;
    } else {
        console.log(`❌ 记录输入失败`);
        return null;
    }
}

function simulateLogConversation(user, assistant) {
    console.log(`💬 模拟记录对话`);

    const history = readJSON(historyFile, []);

    const record = {
        id: generateId(),
        timestamp: getCurrentTime(),
        type: 'conversation',
        user: user,
        assistant: assistant,
        metadata: {
            userWordCount: user.split(' ').length,
            assistantWordCount: assistant.split(' ').length
        }
    };

    history.push(record);

    if (history.length > 100) {
        history.splice(0, history.length - 100);
    }

    if (writeJSON(historyFile, history)) {
        console.log(`✅ 成功记录对话，历史记录总数: ${history.length}`);
        return record;
    } else {
        console.log(`❌ 记录对话失败`);
        return null;
    }
}

function updateSession(interactions = 1, tokens = 0) {
    console.log(`📊 更新会话统计`);

    const session = readJSON(sessionFile, {
        id: generateId(),
        startTime: getCurrentTime(),
        tokenCount: 0,
        maxTokens: 128000,
        interactions: 0,
        lastActivity: getCurrentTime(),
        contextItems: []
    });

    session.interactions += interactions;
    session.tokenCount += tokens;
    session.lastActivity = getCurrentTime();

    if (writeJSON(sessionFile, session)) {
        console.log(`✅ 会话更新成功: ${session.interactions} 次交互, ${session.tokenCount} tokens`);
        return session;
    } else {
        console.log(`❌ 会话更新失败`);
        return null;
    }
}

function getHistory(limit = 5) {
    console.log(`📚 获取历史记录 (最近 ${limit} 条)`);

    const history = readJSON(historyFile, []);
    const recent = history.slice(-limit);

    console.log(`✅ 找到 ${recent.length} 条记录`);
    return recent;
}

async function runTests() {
    console.log("🚀 开始运行测试...\n");

    // 测试 1: 自动记录 Builder 输入
    console.log("=== 测试 1: 自动记录 Builder 输入 ===");
    const input1 = simulateAutoLogInput(
        "创建一个用户登录组件",
        "builder",
        "test-react-app",
        ["src/components/Login.jsx"],
        30
    );
    updateSession(1, 30);
    console.log("");

    // 测试 2: 记录对话
    console.log("=== 测试 2: 记录对话 ===");
    const conv1 = simulateLogConversation(
        "请帮我添加状态管理",
        "我来帮你添加 Redux 状态管理。首先创建 store..."
    );
    updateSession(1, 45);
    console.log("");

    // 测试 3: 再次记录输入
    console.log("=== 测试 3: 再次记录 Builder 输入 ===");
    const input2 = simulateAutoLogInput(
        "添加用户认证功能",
        "builder",
        "test-react-app",
        ["src/auth/AuthProvider.jsx", "src/hooks/useAuth.js"],
        45
    );
    updateSession(1, 45);
    console.log("");

    // 测试 4: 获取历史记录
    console.log("=== 测试 4: 获取历史记录 ===");
    const history = getHistory(5);
    history.forEach((record, index) => {
        console.log(`${index + 1}. [${record.type}] ${record.timestamp}`);
        if (record.type === 'input') {
            console.log(`   输入: ${record.content}`);
            console.log(`   项目: ${record.project || 'N/A'}`);
            console.log(`   文件: ${record.files?.join(', ') || 'N/A'}`);
        } else if (record.type === 'conversation') {
            console.log(`   用户: ${record.user}`);
            console.log(`   助手: ${record.assistant.substring(0, 50)}...`);
        }
    });
    console.log("");

    console.log("🎉 所有测试完成！");
}

async function checkDataFiles() {
    console.log("\n📁 检查测试后的数据文件:");

    const files = [
        { name: 'history.json', path: historyFile },
        { name: 'session.json', path: sessionFile },
        { name: 'settings.json', path: settingsFile }
    ];

    for (const file of files) {
        try {
            if (fs.existsSync(file.path)) {
                const content = fs.readFileSync(file.path, 'utf8').trim();
                if (content) {
                    const data = JSON.parse(content);
                    console.log(`\n📄 ${file.name}:`);
                    if (Array.isArray(data)) {
                        console.log(`  包含 ${data.length} 条记录`);
                        if (data.length > 0) {
                            console.log(`  最新记录类型: ${data[data.length - 1].type || 'unknown'}`);
                            console.log(`  最新时间: ${data[data.length - 1].timestamp || 'unknown'}`);
                        }
                    } else {
                        console.log(`  会话ID: ${data.id || 'unknown'}`);
                        console.log(`  交互次数: ${data.interactions || 0}`);
                        console.log(`  Token数量: ${data.tokenCount || 0}`);
                    }
                } else {
                    console.log(`\n📄 ${file.name}: 文件为空`);
                }
            } else {
                console.log(`\n📄 ${file.name}: 文件不存在`);
            }
        } catch (error) {
            console.log(`\n📄 ${file.name}: 读取失败 - ${error.message}`);
        }
    }
}

// 主测试流程
async function main() {
    await runTests();
    await checkDataFiles();
    console.log("\n✨ 自动记录功能测试完成！");
    console.log("\n💡 这个测试模拟了 Builder with MCP 的自动记录功能:");
    console.log("   - 自动记录用户在 Builder 中的输入");
    console.log("   - 记录对话历史");
    console.log("   - 更新会话统计信息");
    console.log("   - 提供历史记录查询功能");
}

main().catch(console.error);