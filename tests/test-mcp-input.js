#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { getCurrentTime } from '../src/config/timezone.js';

// 模拟 auto_log_input 工具的逻辑
const dataDir = path.resolve("./data");
const historyFile = path.join(dataDir, "history.json");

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

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);

// 测试 auto_log_input 功能
async function testAutoLogInput() {
    console.log('🧪 测试 auto_log_input 功能...');

    const testInput = {
        input: '这是一个来自 TRAE Builder 的测试输入',
        source: 'builder',
        project: 'trae-memory-test',
        files: ['test-file.js'],
        estimatedTokens: 15
    };

    console.log('📝 测试输入数据:', JSON.stringify(testInput, null, 2));

    // 读取当前历史记录
    const history = readJSON(historyFile, []);
    console.log(`📚 当前历史记录数量: ${history.length}`);

    // 创建新记录
    const record = {
        id: generateId(),
        timestamp: getCurrentTime(),
        type: 'auto_input',
        user: testInput.input,
        source: testInput.source,
        project: testInput.project,
        files: testInput.files,
        sessionId: 'test-session-' + Date.now(),
        tokenCount: testInput.estimatedTokens
    };

    console.log('📋 新记录:', JSON.stringify(record, null, 2));

    // 添加到历史记录
    history.push(record);
    writeJSON(historyFile, history);

    console.log(`✅ 记录已添加到 history.json，新的记录数量: ${history.length}`);

    // 验证记录是否成功写入
    const updatedHistory = readJSON(historyFile, []);
    const lastRecord = updatedHistory[updatedHistory.length - 1];

    if (lastRecord && lastRecord.type === 'auto_input') {
        console.log('🎉 测试成功！记录已正确写入 history.json');
        console.log('📄 最新记录:', JSON.stringify(lastRecord, null, 2));
    } else {
        console.log('❌ 测试失败！记录未正确写入');
    }
}

testAutoLogInput().catch(console.error);