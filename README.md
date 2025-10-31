# TRAE Memory

> 🧠 智能记忆系统，为 TRAE AI IDE 提供持久化对话记忆和上下文管理

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![MCP Compatible](https://img.shields.io/badge/MCP-Compatible-blue.svg)](https://modelcontextprotocol.io/)

TRAE Memory 是一个基于 Model Context Protocol (MCP) 的智能记忆管理系统，专为 TRAE AI IDE 设计。它能够自动记录、管理和恢复 AI 对话历史，确保开发过程中的上下文连续性，彻底解决 AI 助手的"失忆"问题。

## ✨ 核心功能

- 🤖 **自动输入记录** - 实时监听并记录 TRAE Builder 窗口的所有用户输入
- 🧠 **智能记忆恢复** - Context 重置后基于关键词和项目上下文自动恢复相关历史
- ⚡ **Context 生命周期管理** - 智能检测 Token 使用情况，预警并优化上下文
- 📋 **任务状态跟踪** - 自动识别和管理开发任务的完成状态
- 🔌 **深度集成** - 与 TRAE IDE 无缝集成，零配置启用
- 🔐 **隐私保护** - 完全本地化存储，无云服务依赖，保护代码隐私

## 🎯 解决的问题

| 问题 | 解决方案 |
|------|----------|
| ❌ AI 助手频繁"失忆" | ✅ 自动记录所有对话历史 |
| ❌ Context 重置后丢失上下文 | ✅ 智能恢复相关历史记录 |
| ❌ 手动管理对话历史繁琐 | ✅ 全自动化记录和管理 |
| ❌ Token 超限导致对话中断 | ✅ 主动监控和优化 Token 使用 |
| ❌ 项目上下文缺失 | ✅ 项目感知的智能记忆系统 |

## 🚀 快速开始

### 系统要求

- **Node.js** >= 18.0.0
- **npm** >= 8.0.0
- **TRAE AI IDE** (支持 MCP 协议)

### 安装

```bash
# 克隆项目
git clone https://github.com/your-username/trae-memory.git
cd trae-memory

# 安装依赖
npm install
```

### 启动服务

```bash
# 自动化版本（推荐）- 包含完整的输入记忆机制
npm run start:auto

# 增强版本 - 包含高级搜索和统计功能
npm run start:enhanced

# 基础版本 - 仅包含核心记忆功能
npm start
```

### 配置 TRAE IDE

#### 方法一：使用自动配置脚本（推荐）

```bash
# 运行自动配置脚本
./scripts/setup-trae-mcp.sh
```

#### 方法二：手动配置

在 TRAE IDE 的 MCP 设置中添加以下配置：

```json
{
  "mcpServers": {
    "trae-memory-auto": {
      "command": "node",
      "args": ["/absolute/path/to/trae-memory/src/servers/auto.js"],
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

> **重要提示**：配置完成后需要完全重启 TRAE IDE 以使配置生效。

## 📖 使用指南

### 基本使用

1. **启动服务**：运行 `npm run start:auto`
2. **配置 TRAE**：按照上述步骤配置 TRAE IDE
3. **重启 TRAE**：完全重启 TRAE IDE
4. **开始使用**：在 TRAE Builder 中正常输入，系统会自动记录

### 核心功能说明

#### 🤖 自动输入记录

系统会自动监听 TRAE Builder 窗口的用户输入，无需任何手动操作：

```javascript
// 自动触发记录
auto_log_input({
    input: "用户在 Builder 中的输入内容",
    source: "builder",
    project: "当前项目名称",
    files: ["相关文件列表"],
    estimatedTokens: 150
});
```

#### 🧠 智能记忆恢复

当 Context 重置或需要相关历史时，系统会智能检索：

```javascript
// 智能恢复相关记忆
recover_memory({
    query: "当前讨论的主题或问题",
    limit: 10,
    includeCompleted: false
});
```

#### ⚡ Context 管理

主动监控 Token 使用情况，防止上下文溢出：

```javascript
// Context 状态管理
manage_context({
    action: "check",
    tokenCount: 3500,
    maxTokens: 4000
});
```

### 环境变量配置

| 变量名 | 描述 | 默认值 |
|--------|------|--------|
| `AUTO_RECORD` | 启用自动记录 | `true` |
| `CONTEXT_THRESHOLD` | Context 预警阈值 | `0.8` |
| `TOKEN_ESTIMATION` | 启用 Token 估算 | `true` |
| `TIMEZONE` | 时区设置 | `Asia/Shanghai` |
| `DEBUG` | 调试模式 | `false` |

## 🏗️ 项目结构

```
trae-memory/
├── src/
│   ├── servers/           # MCP 服务器
│   │   ├── index.js       # 基础版本
│   │   ├── enhanced.js    # 增强版本
│   │   └── auto.js        # 自动化版本
│   ├── config/            # 配置文件
│   │   └── timezone.js    # 时区配置
│   └── utils/             # 工具函数
├── data/                  # 数据存储目录
│   ├── history.json       # 对话历史
│   ├── context.json       # 上下文信息
│   ├── session.json       # 会话数据
│   └── tasks.json         # 任务状态
├── config/                # 配置示例
│   ├── mcp-config-examples.json
│   ├── mcp_settings_complete.json
│   └── mcp_settings_enhanced.json
├── scripts/               # 工具脚本
│   ├── setup-trae-mcp.sh  # 自动配置脚本
│   ├── demo-integration.js # 功能演示
│   └── test-timezone.js   # 时区测试
├── package.json           # 项目配置
└── README.md             # 项目文档
```

## 🔧 可用工具

### 自动化版本工具

| 工具名称 | 描述 | 主要参数 |
|---------|------|----------|
| `auto_log_input` | 自动记录用户输入 | `input`, `source`, `project` |
| `recover_memory` | 智能恢复相关记忆 | `query`, `limit`, `includeCompleted` |
| `manage_context` | 管理 Context 状态 | `action`, `tokenCount`, `maxTokens` |
| `manage_tasks` | 管理开发任务 | `action`, `taskData`, `taskId` |
| `log_conversation` | 记录对话历史 | `user`, `assistant` |
| `get_history` | 获取历史记录 | `limit` |
| `save_setting` | 保存用户设置 | `key`, `value` |
| `get_setting` | 读取用户设置 | `key` |

### 增强版本额外工具

| 工具名称 | 描述 | 主要参数 |
|---------|------|----------|
| `search_history` | 搜索历史记录 | `query`, `project`, `tags` |
| `get_project_stats` | 获取项目统计 | `project`, `days` |
| `export_project_data` | 导出项目数据 | `project`, `format` |

## 💡 使用示例

### 记录对话

```javascript
// 基础对话记录
await mcpClient.callTool("log_conversation", {
  user: "如何优化这个函数的性能？",
  assistant: "可以通过以下几种方式优化..."
});

// 自动输入记录（自动触发）
await mcpClient.callTool("auto_log_input", {
  input: "帮我重构这个组件",
  source: "builder",
  project: "my-react-app",
  files: ["src/components/UserList.jsx"],
  estimatedTokens: 120
});
```

### 智能记忆恢复

```javascript
// 恢复相关历史
const memory = await mcpClient.callTool("recover_memory", {
  query: "React 组件优化",
  limit: 5,
  includeCompleted: false
});

console.log("恢复的相关记忆:", memory.content);
```

### Context 管理

```javascript
// 检查 Context 状态
const status = await mcpClient.callTool("manage_context", {
  action: "check",
  tokenCount: 3500,
  maxTokens: 4000
});

if (status.content.needsOptimization) {
  // 自动优化 Context
  await mcpClient.callTool("manage_context", {
    action: "optimize"
  });
}
```

## 🛠️ 开发

### 开发模式

```bash
# 开发模式（自动重启）
npm run dev:auto        # 自动化版本
npm run dev:enhanced    # 增强版本
npm run dev             # 基础版本
```

### 功能演示

```bash
# 运行集成演示
npm run demo:integration

# 测试时区配置
npm run test:timezone
```

### 调试

```bash
# 启用调试模式
DEBUG=trae-memory:* npm run start:auto

# 检查时区配置
npm run check:time
```

## 🔮 路线图

| 功能 | 描述 | 状态 |
|------|------|------|
| 🕐 自动限流 | 历史记录超过阈值时自动截断 | ✅ 已实现 |
| 🗃️ SQLite 存储 | 使用 SQLite 替代 JSON 文件存储 | 🔄 计划中 |
| 🔍 语义检索 | 基于 embedding 的智能搜索 | 🔄 计划中 |
| 🧑‍💻 Web UI | 提供 Web 界面管理历史记录 | 🔄 计划中 |
| ☁️ 云同步 | 可选的云端数据同步功能 | 🔄 计划中 |
| 🔌 插件系统 | 支持第三方插件扩展 | 🔄 计划中 |

## 🤝 贡献

我们欢迎所有形式的贡献！请查看 [贡献指南](./CONTRIBUTING.md) 了解详细信息。

### 贡献方式

- 🐛 报告 Bug
- 💡 提出新功能建议
- 📝 改进文档
- 🔧 提交代码修复
- ⭐ 给项目点星支持

## 📄 许可证

本项目采用 [MIT 许可证](./LICENSE)。

## 🙏 致谢

- [Model Context Protocol](https://modelcontextprotocol.io/) - 提供强大的协议支持
- [TRAE AI IDE](https://trae.ai/) - 优秀的 AI 开发环境
- 所有贡献者和用户的支持

---

<div align="center">

**🌟 如果这个项目对你有帮助，请给我们一个 Star！**

[⭐ Star this repo](https://github.com/your-username/trae-memory) | [🐛 Report Bug](https://github.com/your-username/trae-memory/issues) | [💡 Request Feature](https://github.com/your-username/trae-memory/issues)

</div>