#!/usr/bin/env node

/**
 * TRAE Memory MCP 连接诊断工具
 * 用于检查 MCP 服务器状态和连接问题
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 TRAE Memory MCP 诊断工具');
console.log('='.repeat(50));

// 1. 检查配置文件
function checkMCPConfig() {
    console.log('\n📋 1. 检查 MCP 配置文件');

    const configPath = path.join(process.env.HOME, '.config/trae/mcp_settings.json');

    if (fs.existsSync(configPath)) {
        console.log('✅ MCP 配置文件存在:', configPath);
        try {
            const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
            console.log('✅ 配置文件格式正确');
            console.log('📄 配置内容:');
            console.log(JSON.stringify(config, null, 2));

            // 检查服务器路径
            const serverPath = config.mcpServers?.['trae-memory-auto']?.args?.[0];
            if (serverPath && fs.existsSync(serverPath)) {
                console.log('✅ MCP 服务器文件存在:', serverPath);
            } else {
                console.log('❌ MCP 服务器文件不存在:', serverPath);
            }
        } catch (error) {
            console.log('❌ 配置文件格式错误:', error.message);
        }
    } else {
        console.log('❌ MCP 配置文件不存在:', configPath);
    }
}

// 2. 检查进程状态
function checkProcessStatus() {
    console.log('\n🔄 2. 检查 MCP 服务器进程');

    try {
        const processes = execSync('ps aux | grep "index.js" | grep -v grep', { encoding: 'utf8' });
        if (processes.trim()) {
            console.log('✅ MCP 服务器进程正在运行:');
            console.log(processes.trim());
        } else {
            console.log('❌ 没有找到 MCP 服务器进程');
        }
    } catch (error) {
        console.log('❌ 无法检查进程状态');
    }
}

// 3. 检查端口占用
function checkPortUsage() {
    console.log('\n🌐 3. 检查网络连接');

    try {
        // 检查是否有进程在监听标准输入输出（MCP 协议）
        const netstat = execSync('lsof -i -P | grep node || echo "No node processes found"', { encoding: 'utf8' });
        console.log('📡 Node.js 网络连接:');
        console.log(netstat);
    } catch (error) {
        console.log('❌ 无法检查网络状态');
    }
}

// 4. 测试 MCP 服务器响应
function testMCPServer() {
    console.log('\n🧪 4. 测试 MCP 服务器响应');

    const serverPath = path.join(__dirname, '../src/servers/index.js');

    if (fs.existsSync(serverPath)) {
        console.log('✅ 服务器文件存在:', serverPath);

        // 尝试启动服务器并检查输出
        try {
            console.log('🚀 尝试启动服务器进行测试...');
            const output = execSync(`timeout 3s node "${serverPath}" || echo "Server test completed"`, {
                encoding: 'utf8',
                stdio: 'pipe'
            });
            console.log('📤 服务器输出:', output);
        } catch (error) {
            console.log('⚠️ 服务器测试完成 (这是正常的)');
        }
    } else {
        console.log('❌ 服务器文件不存在:', serverPath);
    }
}

// 5. 检查数据文件
function checkDataFiles() {
    console.log('\n📁 5. 检查数据文件状态');

    const dataDir = path.join(__dirname, '../data');
    const files = ['history.json', 'session.json', 'context.json', 'tasks.json'];

    files.forEach(file => {
        const filePath = path.join(dataDir, file);
        if (fs.existsSync(filePath)) {
            const stats = fs.statSync(filePath);
            const content = fs.readFileSync(filePath, 'utf8');
            console.log(`✅ ${file}: ${stats.size} bytes, 修改时间: ${stats.mtime.toISOString()}`);

            if (file === 'history.json') {
                try {
                    const history = JSON.parse(content);
                    console.log(`   📊 历史记录数量: ${history.length}`);
                } catch (error) {
                    console.log(`   ❌ ${file} 格式错误`);
                }
            }
        } else {
            console.log(`❌ ${file}: 文件不存在`);
        }
    });
}

// 6. 提供解决建议
function provideSuggestions() {
    console.log('\n💡 6. 解决建议');
    console.log('='.repeat(30));

    console.log(`
🔧 如果 MCP 连接有问题，请尝试以下步骤:

1. **检查 TRAE IDE 设置**
   - 打开 TRAE IDE 设置
   - 查找 "MCP" 或 "Model Context Protocol" 相关选项
   - 确认 MCP 功能已启用

2. **重新配置 MCP**
   - 运行: npm run setup:mcp
   - 重启 TRAE IDE

3. **手动测试 MCP 工具**
   - 运行: npm run test:mcp
   - 查看是否能正常调用工具

4. **查看 TRAE 日志**
   - 检查 TRAE IDE 的日志文件
   - 查找 MCP 相关的错误信息

5. **联系支持**
   - 如果问题持续存在，可能需要联系 TRAE 技术支持
   - 提供此诊断报告的输出结果
`);
}

// 执行所有检查
async function runDiagnosis() {
    try {
        checkMCPConfig();
        checkProcessStatus();
        checkPortUsage();
        testMCPServer();
        checkDataFiles();
        provideSuggestions();

        console.log('\n✅ 诊断完成!');
        console.log('📋 请根据上述结果进行相应的修复操作。');

    } catch (error) {
        console.error('❌ 诊断过程中出现错误:', error.message);
    }
}

// 运行诊断
runDiagnosis();