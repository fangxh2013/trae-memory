#!/usr/bin/env node

import fs from 'fs';
import os from 'os';
import path from 'path';

console.log('🔧 TRAE Memory MCP 配置修复工具');
console.log('================================');

// 获取项目根目录
const projectRoot = path.resolve(process.cwd());
const serverPath = path.join(projectRoot, 'src/servers/index.js');

console.log(`📁 项目根目录: ${projectRoot}`);
console.log(`🚀 服务器文件: ${serverPath}`);

// 验证服务器文件存在
if (!fs.existsSync(serverPath)) {
    console.error(`❌ 服务器文件不存在: ${serverPath}`);
    process.exit(1);
}

console.log('✅ 服务器文件存在');

// 生成正确的MCP配置
const mcpConfig = {
    mcpServers: {
        "trae-memory": {
            command: "node",
            args: [serverPath],
            cwd: projectRoot,
            env: {
                NODE_ENV: "production",
                AUTO_RECORD: "true",
                CONTEXT_THRESHOLD: "0.8",
                TOKEN_ESTIMATION: "true"
            }
        }
    }
};

// 可能的TRAE配置文件位置
const possibleConfigPaths = [
    path.join(os.homedir(), '.trae', 'mcp-config.json'),
    path.join(os.homedir(), '.config', 'trae', 'mcp-config.json'),
    path.join(os.homedir(), 'Library', 'Application Support', 'Trae', 'mcp-config.json'),
    path.join(projectRoot, '.trae-config.json'),
    path.join(projectRoot, 'mcp-config.json')
];

console.log('\n🔍 检查可能的配置文件位置:');
possibleConfigPaths.forEach((configPath, index) => {
    const exists = fs.existsSync(configPath);
    console.log(`   ${index + 1}. ${configPath} ${exists ? '✅' : '❌'}`);
});

// 创建配置文件
const configOutputPath = path.join(projectRoot, 'trae-mcp-config.json');
fs.writeFileSync(configOutputPath, JSON.stringify(mcpConfig, null, 2));

console.log(`\n📝 已生成正确的MCP配置文件: ${configOutputPath}`);
console.log('\n📋 配置内容:');
console.log(JSON.stringify(mcpConfig, null, 2));

console.log('\n🔧 修复步骤:');
console.log('1. 复制上述配置内容');
console.log('2. 在TRAE IDE中打开设置');
console.log('3. 找到MCP配置部分');
console.log('4. 粘贴正确的配置');
console.log('5. 重启TRAE IDE');

console.log('\n💡 或者将配置文件复制到TRAE配置目录:');
console.log(`   cp ${configOutputPath} ~/.trae/mcp-config.json`);

console.log('\n✅ 配置修复完成!');