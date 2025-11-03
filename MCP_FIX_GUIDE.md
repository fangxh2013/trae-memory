# 🔧 TRAE Memory MCP 连接问题解决方案

## 📋 问题总结

**主要问题**: TRAE IDE 无法正确连接到 MCP 服务器
- **错误信息**: `Cannot find module '/Users/felix/src/servers/index.js'`
- **根本原因**: TRAE IDE 的 MCP 配置路径不正确
- **实际路径**: `/Users/felix/gitroot/trae-memory/src/servers/index.js`

## ✅ 已完成的修复步骤

### 1. 清理冲突进程
```bash
# 已执行：清理所有冲突的 MCP 服务器进程
pkill -f "node.*src/servers/index.js"
```

### 2. 创建正确的配置文件
```bash
# 已执行：生成并部署正确的 MCP 配置
node scripts/fix-mcp-config.js
mkdir -p ~/.trae
cp trae-mcp-config.json ~/.trae/mcp-config.json
```

### 3. 重启服务器
```bash
# 已执行：重启 MCP 服务器
./scripts/server.sh restart
# 服务器已启动 (PID: 57525)
```

## 🔍 当前状态

- ✅ MCP 服务器正在运行 (PID: 57525)
- ✅ 正确的配置文件已创建 (`~/.trae/mcp-config.json`)
- ✅ 服务器文件路径正确
- ❌ TRAE IDE 仍无法识别 MCP 工具

## 🚀 下一步解决方案

### 方案 1: 重启 TRAE IDE (推荐)
```bash
# 1. 完全退出 TRAE IDE
# 2. 重新启动 TRAE IDE
# 3. 检查 MCP 工具是否可用
```

### 方案 2: 手动配置 TRAE IDE
1. 打开 TRAE IDE 设置
2. 找到 "MCP Servers" 或 "Extensions" 部分
3. 添加或更新 MCP 服务器配置：
```json
{
  "mcpServers": {
    "trae-memory": {
      "command": "node",
      "args": ["/Users/felix/gitroot/trae-memory/src/servers/index.js"],
      "cwd": "/Users/felix/gitroot/trae-memory",
      "env": {
        "NODE_ENV": "production",
        "AUTO_RECORD": "true",
        "CONTEXT_THRESHOLD": "0.8",
        "TOKEN_ESTIMATION": "true"
      }
    }
  }
}
```

### 方案 3: 验证 MCP 连接
```bash
# 检查 MCP 服务器状态
./scripts/server.sh status

# 测试直接连接
node -e "
const { spawn } = require('child_process');
const server = spawn('node', ['src/servers/index.js']);
server.stdout.on('data', (data) => console.log('stdout:', data.toString()));
server.stderr.on('data', (data) => console.log('stderr:', data.toString()));
setTimeout(() => server.kill(), 3000);
"
```

### 方案 4: 检查 TRAE IDE 日志
查看 TRAE IDE 的日志文件，寻找 MCP 相关的错误信息：
- macOS: `~/Library/Logs/Trae/`
- 或在 TRAE IDE 中打开开发者工具查看控制台

## 🔧 故障排除命令

### 检查服务器状态
```bash
# 检查进程
ps aux | grep "node.*src/servers/index.js"

# 检查端口占用
lsof -i :3000

# 查看日志
tail -f logs/server.log
```

### 测试文件写入
```bash
# 直接测试文件操作
node -e "
const fs = require('fs');
const path = './data/history.json';
const data = JSON.parse(fs.readFileSync(path, 'utf8'));
console.log('当前记录数:', data.length);
"
```

### 重新安装依赖
```bash
# 如果需要，重新安装依赖
npm install
npm run build
```

## 📝 配置文件位置

- **项目配置**: `/Users/felix/gitroot/trae-memory/trae-mcp-config.json`
- **TRAE 配置**: `~/.trae/mcp-config.json`
- **服务器文件**: `/Users/felix/gitroot/trae-memory/src/servers/index.js`
- **数据目录**: `/Users/felix/gitroot/trae-memory/data/`

## 🎯 预期结果

修复完成后，您应该能够：
1. 在 TRAE IDE 中看到 `mcp_trae-memory_*` 工具
2. 成功调用 `log_input`, `log_chat`, `recall` 等功能
3. 数据正确保存到 `data/history.json` 文件

## 📞 如果问题仍然存在

1. **重启 TRAE IDE** - 这是最常见的解决方案
2. **检查 TRAE IDE 版本** - 确保支持 MCP 协议
3. **查看 TRAE IDE 文档** - 关于 MCP 服务器配置的最新说明
4. **联系技术支持** - 提供此文档和错误日志

---

**最后更新**: 2025-10-31 17:22
**状态**: MCP 服务器运行正常，等待 TRAE IDE 重启后测试连接