# TRAE Memory Pro

> 🧠 智能记忆系统，解决 AI 对话中的"失忆"问题

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)](https://nodejs.org/)
[![MCP Compatible](https://img.shields.io/badge/MCP-Compatible-blue.svg)](https://modelcontextprotocol.io/)

## ✨ 核心功能

- 🤖 **自动输入监听** - 自动记录 TRAE Builder 窗口输入
- 🧠 **智能记忆恢复** - Context 重置后自动恢复历史对话
- ⚡ **Context 管理** - 智能检测和预警 Token 使用情况
- 📋 **任务状态跟踪** - 自动管理开发任务的完成状态
- 🔌 **深度集成** - 与 TRAE IDE 无缝集成

## 🚀 快速开始

### 安装
```bash
git clone https://github.com/your-username/trae-memory-pro.git
cd trae-memory-pro
npm install
```

### 启动
```bash
# 自动化版本（推荐）
npm run start:auto

# 基础版本
npm run start

# 增强版本
npm run start:enhanced
```

### 配置 TRAE IDE
```json
{
  "mcpServers": {
    "trae-memory-pro": {
      "command": "node",
      "args": ["index-auto.js"],
      "cwd": "/path/to/trae-memory-pro",
      "env": {
        "AUTO_RECORD": "true",
        "CONTEXT_THRESHOLD": "0.8"
      }
    }
  }
}
```

## 📖 文档

- [📋 用户指南](./user-guide.md) - 详细使用说明
- [🔧 开发者指南](./developer-guide.md) - 开发和扩展
- [📚 API 参考](./api-reference.md) - 完整的 API 文档
- [🤝 贡献指南](../CONTRIBUTING.md) - 如何参与贡献
- [📝 变更日志](../CHANGELOG.md) - 版本历史

## 🤝 贡献

欢迎贡献代码！请查看 [贡献指南](./CONTRIBUTING.md)。

## 📄 许可证

[MIT License](../LICENSE)

## 🙏 致谢

感谢 TRAE AI 团队提供的优秀 IDE 平台。