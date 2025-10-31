# API 参考

TRAE Memory 提供了完整的 MCP (Model Context Protocol) 工具接口，支持基础对话记录、增强版上下文管理和自动化输入记忆机制。

## 🧠 输入记忆机制 API

输入记忆机制是 TRAE Memory 的核心功能，提供以下关键 API：

- **`auto_log_input`**: 自动记录用户输入和上下文
- **`recover_memory`**: 智能恢复相关历史记忆
- **`manage_context`**: 动态管理上下文状态
- **`manage_tasks`**: 跟踪和管理开发任务

详细技术说明请参考：[输入记忆机制详解](./input-memory-mechanism.md)

## MCP 工具接口

### 基础工具

#### log_conversation
记录用户与 AI 的对话

**参数:**
- `user` (string): 用户输入
- `assistant` (string): AI 回复

**示例:**
```javascript
await mcp.call('log_conversation', {
  user: '创建一个 React 组件',
  assistant: '我来帮你创建一个 React 组件...'
});
```

#### get_history
获取历史对话记录

**参数:**
- `limit` (number, 可选): 返回记录数量，默认 5

**返回:**
- `conversations` (array): 对话记录数组

**示例:**
```javascript
const result = await mcp.call('get_history', { limit: 10 });
console.log(result.conversations);
```

#### save_setting
保存用户设置

**参数:**
- `key` (string): 设置键名
- `value` (string): 设置值

**示例:**
```javascript
await mcp.call('save_setting', { 
  key: 'theme', 
  value: 'dark' 
});
```

#### get_setting
获取用户设置

**参数:**
- `key` (string): 设置键名

**返回:**
- `value` (string): 设置值

**示例:**
```javascript
const result = await mcp.call('get_setting', { key: 'theme' });
console.log(result.value); // 'dark'
```

### 自动化工具（自动化版本）

#### auto_log_input
自动记录输入

**参数:**
- `input` (string): 用户输入
- `context` (object, 可选): 上下文信息
  - `project` (string): 项目名称
  - `files` (array): 相关文件列表
  - `branch` (string): Git 分支
  - `tags` (array): 标签

**示例:**
```javascript
await mcp.call('auto_log_input', {
  input: '实现用户认证功能',
  context: {
    project: 'my-app',
    files: ['src/auth.js', 'src/login.js'],
    branch: 'feature/auth',
    tags: ['authentication', 'security']
  }
});
```

#### recover_memory
恢复记忆

**参数:**
- `context` (string): 恢复上下文类型
  - `recent`: 最近的对话
  - `project`: 项目相关
  - `task`: 任务相关
- `limit` (number, 可选): 恢复记录数量，默认 5

**返回:**
- `recovered` (array): 恢复的记录
- `summary` (string): 恢复摘要

**示例:**
```javascript
const result = await mcp.call('recover_memory', {
  context: 'recent',
  limit: 5
});
console.log(result.summary);
```

#### manage_context
管理 Context

**参数:**
- `action` (string): 操作类型
  - `check_status`: 检查状态
  - `reset`: 重置
  - `optimize`: 优化

**返回:**
- `status` (object): Context 状态信息
  - `usage` (number): 使用率 (0-1)
  - `threshold` (number): 阈值
  - `recommendation` (string): 建议

**示例:**
```javascript
const result = await mcp.call('manage_context', {
  action: 'check_status'
});
console.log(`使用率: ${result.status.usage * 100}%`);
```

#### manage_tasks
管理任务

**参数:**
- `action` (string): 操作类型
  - `create`: 创建任务
  - `update`: 更新任务
  - `complete`: 完成任务
  - `list`: 列出任务
- `task` (object, 可选): 任务信息
  - `id` (string): 任务 ID
  - `content` (string): 任务内容
  - `status` (string): 状态 (pending/in_progress/completed)
  - `priority` (string): 优先级 (low/medium/high)

**示例:**
```javascript
// 创建任务
await mcp.call('manage_tasks', {
  action: 'create',
  task: {
    content: '实现用户认证',
    priority: 'high'
  }
});

// 更新任务
await mcp.call('manage_tasks', {
  action: 'update',
  task: {
    id: 'task-1',
    status: 'completed'
  }
});

// 列出任务
const result = await mcp.call('manage_tasks', {
  action: 'list'
});
```

## 环境变量

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `AUTO_RECORD` | `false` | 启用自动记录功能 |
| `CONTEXT_THRESHOLD` | `0.8` | Context 警告阈值 (0-1) |
| `TOKEN_ESTIMATION` | `false` | 启用 Token 估算 |
| `MAX_HISTORY` | `1000` | 最大历史记录数 |
| `WATCH_DEBOUNCE` | `500` | 文件监听防抖时间(ms) |

## 错误代码

| 代码 | 说明 |
|------|------|
| `INVALID_INPUT` | 输入参数无效 |
| `STORAGE_ERROR` | 存储操作失败 |
| `CONTEXT_OVERFLOW` | Context 使用率过高 |
| `TASK_NOT_FOUND` | 任务不存在 |
| `PERMISSION_DENIED` | 权限不足 |

## 事件

### TraeIntegration 事件

- `builderInput`: Builder 输入事件
- `fileChanged`: 文件变化事件
- `contextWarning`: Context 警告事件
- `contextCritical`: Context 临界事件
- `contextReset`: Context 重置事件
- `taskUpdate`: 任务更新事件