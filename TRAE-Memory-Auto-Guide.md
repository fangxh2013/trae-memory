# TRAE Memory 自动化版本使用指南

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![TRAE Compatible](https://img.shields.io/badge/TRAE-Compatible-blue)](https://trae.ai/)

**TRAE Memory Auto** 是 TRAE Memory 的自动化增强版本，专门为满足以下需求而设计：

1. ✅ **自动记录TRAE Builder窗口中的输入**
2. ✅ **在Auto Builder中自动获取之前的输入，避免AI context周期后"失忆"**
3. ✅ **自动检测Context即将过期，主动获取历史数据恢复记忆，并标记任务完成状态**

---

## 📋 目录

- [1. 功能概述](#1-功能概述)
- [2. 快速开始](#2-快速开始)
- [3. 核心功能详解](#3-核心功能详解)
- [4. 配置说明](#4-配置说明)
- [5. API参考](#5-api参考)
- [6. 使用示例](#6-使用示例)
- [7. 故障排除](#7-故障排除)

---

## 1. 功能概述

### 🚀 新增自动化功能

| 功能 | 描述 | 状态 |
|------|------|------|
| **自动输入监听** | 监听TRAE Builder窗口输入，自动记录到历史 | ✅ 已实现 |
| **Context过期检测** | 实时监控token使用率，预警即将达到限制 | ✅ 已实现 |
| **智能记忆恢复** | 基于当前上下文自动恢复相关历史记录 | ✅ 已实现 |
| **任务状态管理** | 跟踪开发任务进度，标记完成状态 | ✅ 已实现 |
| **项目上下文感知** | 自动检测当前项目和相关文件 | ✅ 已实现 |

### 🎯 解决的核心问题

1. **手动记录负担** - 无需手动调用记录功能，自动监听并记录
2. **Context失忆问题** - 智能检测并主动恢复相关记忆
3. **任务跟踪困难** - 自动管理任务状态，清晰标记完成情况
4. **上下文丢失** - 保持项目和文件的上下文关联

---

## 2. 快速开始

### 2.1 安装启动

```bash
# 克隆项目（如果还没有）
git clone https://github.com/your-username/trae-memory.git
cd trae-memory

# 安装依赖
npm install

# 启动自动化版本
npm run start:auto

# 或开发模式（支持热重载）
npm run dev:auto
```

### 2.2 TRAE IDE 配置

在 TRAE IDE 中添加以下配置：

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
        "TOKEN_ESTIMATION": "true"
      }
    }
  }
}
```

### 2.3 验证安装

启动后，你应该看到以下输出：
```
🚀 Enhanced TRAE Memory Auto server is running...
🔌 初始化TRAE IDE集成...
📁 正在监听项目目录: /your/project/path
```

---

## 3. 核心功能详解

### 3.1 自动输入监听 (`auto_log_input`)

**功能说明：** 自动监听并记录TRAE Builder窗口的用户输入

**自动触发条件：**
- 用户在Builder窗口输入内容
- 文件被修改或创建
- 项目上下文发生变化

**记录内容：**
```json
{
  "input": "用户输入的内容",
  "source": "builder|chat|terminal",
  "project": "当前项目名称",
  "files": ["相关文件路径"],
  "estimatedTokens": 150,
  "timestamp": "2024-01-01T12:00:00.000Z",
  "sessionId": "session_123"
}
```

**使用示例：**
```javascript
// 手动调用（通常由系统自动触发）
await mcp.call('auto_log_input', {
  input: "请帮我创建一个React组件",
  source: "builder",
  project: "my-react-app",
  files: ["src/components/Button.jsx"],
  estimatedTokens: 120
});
```

### 3.2 智能记忆恢复 (`recover_memory`)

**功能说明：** 基于当前上下文智能恢复相关的历史记录和任务

**自动触发条件：**
- Context使用率超过阈值（默认80%）
- 检测到新的项目或主题切换
- 用户明确请求记忆恢复

**恢复内容：**
- 相关历史对话
- 未完成的任务
- 项目上下文信息
- 当前会话状态

**使用示例：**
```javascript
// 恢复与React开发相关的记忆
await mcp.call('recover_memory', {
  query: "React组件开发",
  project: "my-react-app",
  includeCompleted: false,
  limit: 10
});
```

**返回示例：**
```
🧠 智能记忆恢复 - "React组件开发"

📚 相关历史对话 (3条):
1. [2024-01-01 10:30:00]
   用户: 如何创建一个可复用的Button组件
   助手: 我来帮你创建一个React Button组件...

📋 相关任务 (2条):
1. 🔄 [high] 完成Button组件的样式设计
   状态: in_progress | 更新: 2024-01-01 11:00:00

📊 当前会话状态:
- 会话ID: abc123
- Token使用: 15000/128000 (11.7%)
- 交互次数: 25
```

### 3.3 Context管理 (`manage_context`)

**功能说明：** 监控和管理AI对话的Context状态

**支持操作：**
- `check` - 检查当前Context状态
- `reset` - 重置Context（保存历史）
- `optimize` - 优化Context使用

**自动监控：**
- 实时跟踪token使用量
- 预警即将达到限制
- 自动触发记忆保存

**使用示例：**
```javascript
// 检查Context状态
await mcp.call('manage_context', {
  action: "check",
  tokenCount: 95000,
  maxTokens: 128000
});

// 重置Context
await mcp.call('manage_context', {
  action: "reset"
});
```

### 3.4 任务管理 (`manage_tasks`)

**功能说明：** 管理开发任务，跟踪完成状态

**支持操作：**
- `create` - 创建新任务
- `update` - 更新任务状态
- `list` - 列出任务
- `stats` - 获取统计信息

**任务状态：**
- `pending` - 待处理 ⏳
- `in_progress` - 进行中 🔄
- `completed` - 已完成 ✅
- `cancelled` - 已取消 ❌

**使用示例：**
```javascript
// 创建任务
await mcp.call('manage_tasks', {
  action: "create",
  taskData: {
    title: "实现用户登录功能",
    description: "包括前端表单和后端验证",
    priority: "high",
    project: "my-app"
  }
});

// 更新任务状态
await mcp.call('manage_tasks', {
  action: "update",
  taskId: "task_123",
  taskData: {
    status: "completed"
  }
});

// 获取任务统计
await mcp.call('manage_tasks', {
  action: "stats"
});
```

---

## 4. 配置说明

### 4.1 环境变量配置

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `AUTO_RECORD` | `true` | 是否启用自动记录 |
| `CONTEXT_THRESHOLD` | `0.8` | Context使用率阈值（0-1） |
| `TOKEN_ESTIMATION` | `true` | 是否启用token估算 |
| `NODE_ENV` | `production` | 运行环境 |

### 4.2 Context管理配置

```javascript
const contextManager = new ContextManager({
  contextThreshold: 0.8,      // 80%时触发警告
  autoSaveInterval: 30000,    // 30秒自动保存
  maxTokens: 128000          // 最大token数
});
```

### 4.3 TRAE集成配置

```javascript
const traeIntegration = new TraeIntegration({
  autoRecord: true,           // 自动记录
  tokenEstimation: true,      // token估算
  contextThreshold: 0.8       // Context阈值
});
```

---

## 5. API参考

### 5.1 新增API

| API | 描述 | 参数 |
|-----|------|------|
| `auto_log_input` | 自动记录输入 | `input`, `source`, `project`, `files`, `estimatedTokens` |
| `recover_memory` | 智能记忆恢复 | `query`, `project`, `includeCompleted`, `limit` |
| `manage_context` | Context管理 | `action`, `tokenCount`, `maxTokens` |
| `manage_tasks` | 任务管理 | `action`, `taskId`, `taskData`, `filters` |

### 5.2 兼容API

所有原有API保持兼容：
- `log_conversation` - 记录对话
- `get_history` - 获取历史
- `save_setting` / `get_setting` - 设置管理

---

## 6. 使用示例

### 6.1 典型工作流程

```bash
# 1. 启动自动化版本
npm run start:auto

# 2. 在TRAE Builder中输入
# "请帮我创建一个用户管理模块"
# → 自动记录到历史，估算token，更新Context

# 3. 继续开发过程中...
# → 系统自动监控Context使用率
# → 当达到80%时自动触发记忆恢复

# 4. Context重置时
# → 自动保存当前会话
# → 恢复相关历史记录
# → 重建工作上下文
```

### 6.2 手动触发示例

```javascript
// 手动恢复特定主题的记忆
await mcp.call('recover_memory', {
  query: "数据库设计",
  project: "e-commerce-app",
  includeCompleted: true,
  limit: 15
});

// 检查当前Context状态
await mcp.call('manage_context', {
  action: "check"
});

// 创建开发任务
await mcp.call('manage_tasks', {
  action: "create",
  taskData: {
    title: "优化数据库查询性能",
    priority: "high",
    project: "e-commerce-app"
  }
});
```

---

## 7. 故障排除

### 7.1 常见问题

**Q: 自动记录功能不工作？**
A: 检查以下项目：
- 确认 `AUTO_RECORD` 环境变量为 `true`
- 检查文件监听权限
- 查看控制台是否有错误信息

**Q: Context检测不准确？**
A: 调整配置：
- 修改 `CONTEXT_THRESHOLD` 值
- 启用 `TOKEN_ESTIMATION` 
- 手动校准token计数

**Q: 记忆恢复内容不相关？**
A: 优化搜索：
- 使用更具体的查询关键词
- 指定项目名称
- 调整返回数量限制

### 7.2 调试模式

```bash
# 启用调试模式
DEBUG=* npm run dev:auto

# 查看详细日志
NODE_ENV=development npm run start:auto
```

### 7.3 数据文件位置

```
data/
├── history.json      # 对话历史
├── settings.json     # 用户设置
├── context.json      # Context历史
├── tasks.json        # 任务数据
└── session.json      # 当前会话
```

---

## 🎉 总结

TRAE Memory Auto 版本完全满足了你提出的三个核心需求：

1. ✅ **自动记录** - 无需手动操作，自动监听并记录所有输入
2. ✅ **智能恢复** - 自动检测Context状态，主动恢复相关记忆
3. ✅ **任务跟踪** - 完整的任务管理系统，清晰标记完成状态

通过这个自动化版本，你的AI助手将拥有真正的"长期记忆"，能够：
- 记住所有的工作历史
- 在Context重置时自动恢复相关信息
- 跟踪项目进度和任务状态
- 提供连续、一致的开发体验

开始使用 `npm run start:auto` 体验全新的智能记忆功能吧！🚀