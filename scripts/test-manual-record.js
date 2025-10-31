#!/usr/bin/env node

/**
 * 手动测试输入记录功能
 * 模拟 TRAE Builder 的输入并记录到 history.json
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 导入记录功能
const dataDir = path.join(__dirname, '../data');
const historyFile = path.join(dataDir, 'history.json');

// 读取现有历史记录
function readHistory() {
    try {
        if (fs.existsSync(historyFile)) {
            const content = fs.readFileSync(historyFile, 'utf8');
            return JSON.parse(content);
        }
        return [];
    } catch (error) {
        console.error('读取历史记录失败:', error.message);
        return [];
    }
}

// 写入历史记录
function writeHistory(history) {
    try {
        fs.writeFileSync(historyFile, JSON.stringify(history, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error('写入历史记录失败:', error.message);
        return false;
    }
}

// 记录输入
function recordInput(input, source = 'manual_test') {
    const history = readHistory();
    
    const record = {
        id: `manual_${Date.now()}`,
        timestamp: new Date().toISOString(),
        source: source,
        type: 'user_input',
        content: input,
        metadata: {
            session_id: 'manual_test_session',
            user_id: 'test_user',
            context: 'manual_testing'
        }
    };
    
    history.push(record);
    
    if (writeHistory(history)) {
        console.log('✅ 输入记录成功!');
        console.log('📝 记录内容:', JSON.stringify(record, null, 2));
        return true;
    } else {
        console.log('❌ 输入记录失败!');
        return false;
    }
}

// 显示历史记录
function showHistory() {
    const history = readHistory();
    console.log(`\n📚 当前历史记录 (${history.length} 条):`);
    
    if (history.length === 0) {
        console.log('   (空)');
    } else {
        history.forEach((record, index) => {
            console.log(`\n${index + 1}. [${record.timestamp}] ${record.source}`);
            console.log(`   内容: "${record.content}"`);
            console.log(`   ID: ${record.id}`);
        });
    }
}

// 主函数
async function main() {
    console.log('🧪 手动测试输入记录功能');
    console.log('=' .repeat(40));
    
    // 显示当前历史记录
    showHistory();
    
    // 测试记录功能
    console.log('\n🔄 测试记录功能...');
    
    const testInputs = [
        'Hello 测试输入 1',
        'Hello 测试输入 2', 
        'Hello 测试输入 3'
    ];
    
    for (const input of testInputs) {
        console.log(`\n📝 记录输入: "${input}"`);
        const success = recordInput(input);
        
        if (!success) {
            console.log('❌ 测试失败，停止执行');
            break;
        }
        
        // 等待一秒
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    // 显示更新后的历史记录
    console.log('\n' + '=' .repeat(40));
    showHistory();
    
    console.log('\n✅ 手动测试完成!');
    console.log('💡 如果看到新的记录，说明记录功能正常工作');
    console.log('💡 如果 TRAE Builder 输入仍然不被记录，可能是 MCP 连接问题');
}

// 运行测试
main().catch(error => {
    console.error('❌ 测试过程中出现错误:', error.message);
    process.exit(1);
});