# TRAE Memory

> 🧠 智能记忆系统，解决 AI 对话中的"失忆"问题

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![MCP Compatible](https://img.shields.io/badge/MCP-Compatible-blue.svg)](https://modelcontextprotocol.io/)

TRAE Memory 是一个基于 Model Context Protocol (MCP) 的智能记忆管理系统，专为 TRAE AI IDE 设计。它能够自动记录、管理和恢复 AI 对话历史，确保开发过程中的上下文连续性。

## ✨ 核心功能

- 🤖 **自动输入监听** - 自动记录 TRAE Builder 窗口输入
- 🧠 **智能记忆恢复** - Context 重置后自动恢复历史对话  
- ⚡ **Context 管理** - 智能检测和预警 Token 使用情况
- 📋 **任务状态跟踪** - 自动管理开发任务的完成状态
- 🔌 **深度集成** - 与 TRAE IDE 无缝集成
- 🔐 **隐私保护** - 完全本地化存储，无云服务依赖

## 🎯 解决的问题

✅ **自动记录 TRAE Builder 窗口输入** - 无需手动操作  
✅ **自动获取历史输入避免"失忆"** - 智能恢复机制  
✅ **自动检测 Context 过期并恢复记忆** - 主动管理上下文生命周期

## 🧠 输入记忆机制

TRAE Memory 的核心创新是**输入记忆机制**，它能够智能地记录、分析和恢复用户在 TRAE IDE 中的所有交互历史，为 AI 助手提供强大的上下文感知能力。

### 🎯 核心特性

- **🔄 自动记录**: 实时捕获用户在 Builder 中的所有输入和操作
- **🧠 智能恢复**: 基于关键词和项目上下文智能检索相关历史
- **📊 上下文管理**: 动态监控和优化 token 使用，防止上下文溢出
- **📋 任务跟踪**: 自动识别和跟踪开发任务的进度状态
- **🔒 隐私保护**: 所有数据本地存储，完全保护用户隐私

### 🏗️ 系统架构

```
用户输入 → 自动记录 → 智能分析 → 上下文恢复 → AI 响应
    ↓           ↓           ↓           ↓
  Builder    Session    Memory      Context
  Events     Tracking   Recovery    Management
```

### 📈 工作流程

1. **输入捕获**: 监听 TRAE IDE Builder 的用户输入事件
2. **数据处理**: 提取关键信息（项目、文件、意图等）
3. **智能存储**: 结构化存储到本地 JSON 数据库
4. **上下文恢复**: 根据当前查询智能检索相关历史
5. **动态优化**: 实时监控 token 使用，自动优化上下文

详细技术文档请参考：[📖 输入记忆机制详解](./docs/input-memory-mechanism.md)

## 🚀 快速开始

### 安装

```bash
git clone https://github.com/your-username/trae-memory.git
cd trae-memory
npm install
```

### 启动服务

```bash
# 基础版本
npm start

# 增强版本
npm run start:enhanced

# 自动化版本（推荐，包含输入记忆机制）
npm run start:auto

# 运行功能演示
npm run demo:integration
``````

## ⚙️ 配置 TRAE IDE

### 基础配置

在 TRAE IDE 的 MCP 设置中添加以下配置：

```json
{
  "mcpServers": {
    "trae-memory": {
      "command": "node",
      "args": ["/absolute/path/to/trae-memory/index.js"],
      "cwd": "/absolute/path/to/trae-memory",
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

### 增强版配置

```json
{
  "mcpServers": {
    "trae-memory-enhanced": {
      "command": "node",
      "args": ["/absolute/path/to/trae-memory/index-enhanced.js"],
      "cwd": "/absolute/path/to/trae-memory",
      "env": {
        "NODE_ENV": "production",
        "DEBUG": "trae-memory:*"
      }
    }
  }
}
```

### 自动化版配置

```json
{
  "mcpServers": {
    "trae-memory-auto": {
      "command": "node",
      "args": ["/absolute/path/to/trae-memory/index-auto.js"],
      "cwd": "/absolute/path/to/trae-memory",
      "env": {
        "NODE_ENV": "production",
        "AUTO_RECORD": "true",
        "CONTEXT_THRESHOLD": "0.8",
        "TOKEN_ESTIMATION": "true",
        "TIMEZONE": "Asia/Shanghai"
      }
    }
  }
}
```

### 时区配置

TRAE Memory 支持自定义时区设置，默认使用北京时间（Asia/Shanghai）：

```bash
# 检查当前时区配置
npm run check:time

# 设置环境变量（可选）
export TIMEZONE=Asia/Shanghai

# 或在 TRAE IDE 配置中设置
"env": {
  "TIMEZONE": "Asia/Shanghai"
}
```

**支持的时区格式：**
- `Asia/Shanghai` - 北京时间
- `America/New_York` - 纽约时间  
- `Europe/London` - 伦敦时间
- `UTC` - 协调世界时

详细配置说明请参考：[时区配置文档](docs/timezone-config.md)

## 🏗️ 项目结构

```
trae-memory/
├── index.js              # 基础版本
├── index-enhanced.js     # 增强版本
├── index-auto.js         # 自动化版本
├── package.json          # 项目配置
├── data/                 # 数据存储目录
│   ├── history.json      # 对话历史
│   ├── settings.json     # 用户设置
│   └── context.json      # 上下文信息
├── docs/                 # 文档目录
│   ├── input-memory-mechanism.md # 输入记忆机制详解
│   ├── user-guide.md     # 用户指南
│   ├── developer-guide.md # 开发者指南
│   └── api-reference.md  # API 参考
└── mcp_settings_complete.json # 完整配置示例
```

## 🔧 可用工具

### 基础工具

| 工具名称 | 描述 | 参数 |
|---------|------|------|
| `log_conversation` | 记录对话历史 | `user`, `assistant` |
| `get_history` | 获取历史记录 | `limit` (可选) |
| `save_setting` | 保存用户设置 | `key`, `value` |
| `get_setting` | 读取用户设置 | `key` |

### 增强版工具

| 工具名称 | 描述 | 参数 |
|---------|------|------|
| `log_dev_conversation` | 记录开发对话（含上下文） | `user`, `assistant`, `context` |
| `search_history` | 搜索历史记录 | `query`, `project`, `tags` 等 |
| `get_project_stats` | 获取项目统计 | `project`, `days` |
| `export_project_data` | 导出项目数据 | `project`, `format` |

### 自动化工具

| 工具名称 | 描述 | 参数 |
|---------|------|------|
| `auto_log_input` | 自动记录输入 | `input`, `source`, `project` |
| `recover_memory` | 智能恢复记忆 | `query`, `limit` |
| `manage_context` | 管理上下文状态 | `action`, `tokenCount` |
| `manage_tasks` | 管理开发任务 | `action`, `taskData` |

## 💡 使用示例

### 记录对话

```javascript
// 基础版本
await mcpClient.callTool("log_conversation", {
  user: "如何优化这个函数？",
  assistant: "可以通过以下方式优化..."
});

// 增强版本（含上下文）
await mcpClient.callTool("log_dev_conversation", {
  user: "如何优化这个函数？",
  assistant: "可以通过以下方式优化...",
  context: {
    project: "my-project",
    files: ["src/utils.js"],
    category: "optimization"
  }
});
```

### 获取历史记录

```javascript
// 获取最近 5 条记录
const history = await mcpClient.callTool("get_history", {
  limit: 5
});

// 搜索特定项目的记录
const projectHistory = await mcpClient.callTool("search_history", {
  project: "my-project",
  category: "bug",
  limit: 10
});
```

### 管理用户设置

```javascript
// 保存设置
await mcpClient.callTool("save_setting", {
  key: "language",
  value: "zh-CN"
});

// 读取设置
const setting = await mcpClient.callTool("get_setting", {
  key: "language"
});
```

## 📖 文档

- [🧠 输入记忆机制](./docs/input-memory-mechanism.md) - 核心技术详解
- [📋 用户指南](./docs/user-guide.md) - 详细使用说明
- [🔧 开发者指南](./docs/developer-guide.md) - 开发和扩展
- [📚 API 参考](./docs/api-reference.md) - 完整的 API 文档
- [🤝 贡献指南](./CONTRIBUTING.md) - 如何参与贡献
- [📝 变更日志](./CHANGELOG.md) - 版本历史

## 🔮 扩展功能

| 功能 | 描述 | 状态 |
|------|------|------|
| 🕐 自动限流 | 历史记录超过 N 条时自动截断 | ✅ 已实现 |
| 🗃️ SQLite 存储 | 使用 SQLite 替代 JSON 文件 | 🔄 计划中 |
| 🔍 语义检索 | 基于 embedding 的智能搜索 | 🔄 计划中 |
| 🧑‍💻 Web UI | 提供 web 界面管理历史 | 🔄 计划中 |
| ☁️ 云同步 | 数据云端同步功能 | 🔄 计划中 |

## 🛠️ 开发

### 环境要求

- Node.js >= 18.0.0
- npm >= 8.0.0

### 开发模式

```bash
# 开发模式（自动重启）
npm run dev              # 基础版本
npm run dev:enhanced     # 增强版本
npm run dev:auto         # 自动化版本
```

### 测试

```bash
# 运行测试
npm test

# 运行集成测试
npm run test:integration
```

## 🤝 贡献

欢迎贡献代码！请查看 [贡献指南](./CONTRIBUTING.md)。

## 📄 许可证

[MIT License](./LICENSE)

---

## ✅ 总结

| 特点 | 说明 |
|------|------|
| 🧠 为 TRAE 提供"记忆"能力 | 模型可访问历史上下文与用户偏好 |
| 🧩 纯 MCP 实现 | 无需部署模型，无 API key |
| 💾 本地存储 | 历史与设定均在本机保存 |
| 🔐 隐私保护 | 完全本地化，无云服务依赖 |
| ⚡ 高性能 | 轻量级设计，响应迅速 |