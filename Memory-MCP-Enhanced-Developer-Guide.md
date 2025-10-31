# Memory MCP 研发增强版使用指南

## 🚀 概述

增强版 Memory MCP 专为研发场景设计，提供了丰富的上下文记录和智能搜索功能，帮助开发者更好地管理和回顾技术讨论、代码片段和项目进展。

## ✨ 新增功能

### 1. 🔥 增强版对话记录 (`log_dev_conversation`)

支持记录丰富的研发上下文信息：

```javascript
// 示例调用
{
  "user": "如何优化这个查询性能？",
  "assistant": "可以通过添加索引和优化查询条件来提升性能...",
  "context": {
    "project": "user-management-system",
    "files": ["src/models/User.js", "src/controllers/UserController.js"],
    "codeSnippets": [
      {
        "language": "javascript",
        "code": "const users = await User.find({ status: 'active' }).populate('profile');",
        "description": "原始查询代码"
      }
    ],
    "tags": ["performance", "database", "optimization"],
    "category": "optimization",
    "priority": "high",
    "workingDirectory": "/Users/felix/projects/user-system",
    "gitBranch": "feature/performance-optimization",
    "relatedIssues": ["ISSUE-123", "ISSUE-456"]
  }
}
```

### 2. 🔍 智能搜索 (`search_history`)

支持多维度搜索和过滤：

```javascript
// 搜索示例
{
  "query": "性能优化",           // 关键词搜索
  "project": "user-management-system",  // 项目过滤
  "tags": ["performance", "database"],  // 标签过滤
  "category": "optimization",           // 分类过滤
  "priority": "high",                   // 优先级过滤
  "dateFrom": "2024-10-01T00:00:00Z",  // 时间范围
  "dateTo": "2024-10-31T23:59:59Z",
  "limit": 10                          // 结果数量
}
```

### 3. 📊 项目统计 (`get_project_stats`)

获取项目活动概览和统计信息：

```javascript
// 统计示例
{
  "project": "user-management-system",  // 可选，不指定则统计所有项目
  "days": 30                           // 统计最近30天
}
```

### 4. 💾 数据导出 (`export_project_data`)

支持 JSON 和 Markdown 格式导出：

```javascript
// 导出示例
{
  "project": "user-management-system",
  "format": "markdown"  // 或 "json"
}
```

## 🛠️ 配置和启动

### 1. 配置 TRAE IDE

将以下配置添加到 TRAE 的 MCP 配置文件中：

```json
{
  "mcpServers": {
    "memory-mcp-enhanced": {
      "command": "npm",
      "args": ["run", "start:enhanced"],
      "cwd": "/Users/felix/gitroot/memory-mcp",
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

### 2. 启动服务

```bash
# 启动增强版服务
npm run start:enhanced

# 开发模式（自动重启）
npm run dev:enhanced
```

## 📝 实际使用场景

### 场景1：记录技术讨论

当你在 Builder with MCP 中讨论技术问题时：

```
用户: "这个 React 组件的性能有问题，渲染太慢了"
AI: 会自动调用 log_dev_conversation，记录：
- 对话内容
- 相关的 React 组件文件
- 性能优化相关的代码片段
- 标签：["react", "performance", "optimization"]
- 分类：optimization
- 当前工作目录和 Git 分支
```

### 场景2：搜索历史解决方案

```
用户: "之前我们是怎么解决数据库连接池问题的？"
AI: 调用 search_history，搜索：
- 关键词："数据库连接池"
- 标签：["database", "connection-pool"]
- 返回相关的历史讨论和解决方案
```

### 场景3：项目进展回顾

```
用户: "这个月我们在用户系统项目上做了什么？"
AI: 调用 get_project_stats，返回：
- 总记录数
- 按分类统计（bug修复、新功能、优化等）
- 每日活动趋势
- 最常用的标签
```

### 场景4：知识导出

```
用户: "把用户系统项目的所有技术讨论导出成文档"
AI: 调用 export_project_data，生成：
- Markdown 格式的完整文档
- 包含所有对话、代码片段、解决方案
- 按时间顺序组织，便于回顾
```

## 📊 数据结构

### 增强版记录格式

```json
{
  "id": "unique_id",
  "timestamp": "2024-10-31T10:30:00.000Z",
  "user": "用户输入",
  "assistant": "AI回复",
  "context": {
    "project": "项目名称",
    "files": ["相关文件路径"],
    "codeSnippets": [
      {
        "language": "javascript",
        "code": "代码内容",
        "description": "代码说明"
      }
    ],
    "tags": ["标签1", "标签2"],
    "category": "bug|feature|optimization|discussion",
    "priority": "low|medium|high",
    "workingDirectory": "工作目录",
    "gitBranch": "Git分支",
    "relatedIssues": ["相关问题ID"]
  }
}
```

## 🎯 最佳实践

### 1. 标签使用建议

- **技术栈**: `react`, `nodejs`, `database`, `api`
- **问题类型**: `bug`, `feature`, `optimization`, `refactor`
- **优先级**: `urgent`, `important`, `nice-to-have`
- **状态**: `todo`, `in-progress`, `done`, `blocked`

### 2. 分类建议

- `bug`: 问题修复
- `feature`: 新功能开发
- `optimization`: 性能优化
- `discussion`: 技术讨论
- `review`: 代码审查
- `deployment`: 部署相关

### 3. 项目命名规范

使用清晰的项目名称，如：
- `user-management-system`
- `payment-gateway`
- `mobile-app-backend`

## 🔧 性能优化

增强版包含以下性能优化：

1. **内存管理**: 大文件分块处理
2. **搜索优化**: 索引和缓存机制
3. **并发安全**: 文件锁定机制
4. **数据压缩**: 自动压缩历史数据

## 🆚 版本对比

| 功能 | 基础版 | 增强版 |
|------|--------|--------|
| 基础对话记录 | ✅ | ✅ |
| 用户设定管理 | ✅ | ✅ |
| 上下文信息 | ❌ | ✅ |
| 智能搜索 | ❌ | ✅ |
| 项目统计 | ❌ | ✅ |
| 数据导出 | ❌ | ✅ |
| 性能优化 | ❌ | ✅ |

## 🚀 开始使用

1. 确保已安装依赖：`npm install`
2. 启动增强版服务：`npm run start:enhanced`
3. 在 TRAE IDE 中配置 MCP 服务器
4. 开始在 Builder with MCP 中使用增强功能

现在你就可以享受更强大的研发上下文记录和管理功能了！🎉