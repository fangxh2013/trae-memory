#!/usr/bin/env node

// 验证 MCP 配置和连接
console.log('🔧 验证 MCP 配置...');

const expectedConfig = {
    "mcpServers": {
        "trae-memory-auto": {
            "command": "node",
            "args": [
                "/Users/felix/gitroot/trae-memory/index-auto.js"
            ],
            "env": {
                "NODE_ENV": "production",
                "AUTO_RECORD": "true",
                "CONTEXT_THRESHOLD": "0.8",
                "TOKEN_ESTIMATION": "true"
            }
        }
    }
};

console.log('📋 期望的 MCP 配置:');
console.log(JSON.stringify(expectedConfig, null, 2));

console.log('\n🔍 检查环境变量:');
console.log('NODE_ENV:', process.env.NODE_ENV || '未设置');
console.log('AUTO_RECORD:', process.env.AUTO_RECORD || '未设置');
console.log('CONTEXT_THRESHOLD:', process.env.CONTEXT_THRESHOLD || '未设置');
console.log('TOKEN_ESTIMATION:', process.env.TOKEN_ESTIMATION || '未设置');

console.log('\n📝 MCP 工具列表:');
console.log('- auto_log_input: 自动记录TRAE Builder的输入');
console.log('- recover_memory: 智能恢复相关记忆');
console.log('- manage_context: 管理Context状态');
console.log('- manage_tasks: 管理开发任务');
console.log('- log_conversation: 记录对话');
console.log('- get_history: 读取历史记录');
console.log('- save_setting: 保存设置');
console.log('- get_setting: 读取设置');

console.log('\n💡 使用说明:');
console.log('1. 确保 MCP 配置已正确添加到 TRAE 设置中');
console.log('2. 重启 TRAE 以加载新的 MCP 配置');
console.log('3. 在 TRAE Builder 中输入内容时，应该自动调用 auto_log_input 工具');
console.log('4. 如果没有自动调用，可能需要手动触发或检查 TRAE 的 MCP 集成设置');

console.log('\n🚀 测试建议:');
console.log('1. 在 TRAE Builder 中输入一些内容');
console.log('2. 检查 history.json 是否有新的 "auto_input" 类型记录');
console.log('3. 如果没有，尝试手动调用 MCP 工具进行测试');