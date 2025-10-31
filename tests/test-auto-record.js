#!/usr/bin/env node

// 简单的测试脚本，模拟 Builder 输入并检查数据文件
import fs from 'fs';
import path from 'path';

const dataDir = './data';

console.log("🧪 测试 Builder with MCP 输入自动记录功能\n");

// 检查数据目录
console.log("📁 检查数据目录状态:");
try {
    const files = fs.readdirSync(dataDir);
    console.log(`数据目录包含 ${files.length} 个文件:`, files);

    // 检查每个文件的内容
    files.forEach(file => {
        if (file.endsWith('.json')) {
            const filePath = path.join(dataDir, file);
            const content = fs.readFileSync(filePath, 'utf8');
            console.log(`\n📄 ${file}:`);
            console.log(content);
        }
    });
} catch (error) {
    console.log("数据目录不存在或为空");
}

console.log("\n💡 要测试自动记录功能，请:");
console.log("1. 确保 TRAE Memory 自动化服务正在运行 (npm run start:auto)");
console.log("2. 在 TRAE IDE 中使用 Builder 功能");
console.log("3. 或者运行集成演示: npm run demo:integration");
console.log("4. 然后再次检查数据文件的变化");

// 检查服务是否运行
console.log("\n🔍 检查服务状态:");
console.log("如果看到 'Enhanced TRAE Memory Auto server is running...' 消息，说明服务正常运行");