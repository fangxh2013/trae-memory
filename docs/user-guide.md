# 用户指南

TRAE Memory 为 TRAE IDE 提供智能记忆管理功能，其中**输入记忆机制**是核心特性，能够自动记录、分析和恢复您的开发历史，让 AI 助手具备强大的上下文感知能力。

## 🧠 输入记忆机制快速上手

### 核心优势
- **🔄 零配置自动记录**: 启动后自动捕获所有 Builder 输入
- **🧠 智能上下文恢复**: Context 重置时自动恢复相关历史
- **📊 动态资源管理**: 实时监控 token 使用，防止溢出
- **📋 任务状态跟踪**: 自动识别和跟踪开发任务进度

### 快速体验
1. 启动自动化版本：`npm run start:auto`
2. 在 TRAE IDE Builder 中输入任何内容
3. 系统自动记录并分析您的输入
4. 当 Context 接近限制时，自动恢复相关历史

## 📖 目录

- [输入记忆机制详解](#输入记忆机制详解)
- [安装配置](#安装配置)
- [基础使用](#基础使用)
- [版本对比](#版本对比)
- [MCP 工具](#mcp-工具)
- [故障排除](#故障排除)

## 安装配置

### 系统要求
- Node.js 16.0.0+
- npm 或 yarn
- TRAE IDE

### 快速安装
```bash
git clone https://github.com/your-username/trae-memory.git
cd trae-memory
npm install
```

### TRAE IDE 配置

1. 打开配置文件：`~/.config/trae/mcp_servers.json`
2. 添加服务配置：

```json
{
  "mcpServers": {
    "trae-memory": {
      "command": "node",
      "args": ["index.js"],
      "cwd": "/path/to/trae-memory",
      "env": {
        "AUTO_RECORD": "true",
        "CONTEXT_THRESHOLD": "0.8",
        "TOKEN_ESTIMATION": "true"
      }
    }
  }
}
```

3. 重启 TRAE IDE

## 输入记忆机制详解

### 🔄 自动记录功能

输入记忆机制会自动捕获您在 TRAE IDE Builder 中的所有输入：

```javascript
// 自动记录的信息包括：
{
  input: "创建一个 React 组件",
  source: "builder",
  project: "my-react-app",
  files: ["src/components/"],
  estimatedTokens: 150,
  timestamp: "2025-10-31T06:51:00Z"
}
```

### 🧠 智能记忆恢复

当 Context 接近限制或重置时，系统会智能恢复相关历史：

1. **关键词匹配**: 基于当前输入的关键词检索相关历史
2. **项目关联**: 优先恢复同项目的相关记录
3. **时间权重**: 近期记录具有更高优先级
4. **上下文相关性**: 分析语义相关性进行智能筛选

### 📊 上下文管理

系统实时监控 token 使用情况：

- **绿色状态** (< 60%): 正常使用
- **黄色警告** (60-80%): 接近限制
- **红色临界** (> 80%): 即将溢出，触发自动恢复

### 📋 任务跟踪

自动识别和跟踪开发任务：

```javascript
// 自动创建的任务示例
{
  id: "task-001",
  content: "实现用户认证功能",
  status: "in_progress",
  priority: "high",
  project: "my-app",
  createdAt: "2025-10-31T06:51:00Z"
}
```

### 🎯 使用场景

1. **长期开发项目**: 保持开发上下文的连续性
2. **复杂功能实现**: 记录实现过程和决策历史
3. **团队协作**: 共享项目相关的开发历史
4. **学习记录**: 保存学习过程和解决方案

### ⚙️ 个性化配置

```bash
# 环境变量配置
export AUTO_RECORD=true              # 启用自动记录
export CONTEXT_THRESHOLD=0.8         # 设置警告阈值
export TOKEN_ESTIMATION=true         # 启用 token 估算
export MAX_HISTORY=1000              # 最大历史记录数
```

## 基础使用

### 启动服务

```bash
# 自动化版本（推荐）
npm run start:auto

# 基础版本
npm run start

# 增强版本
npm run start:enhanced

# 运行演示
npm run demo:integration
```

### 核心功能

#### 1. 自动输入记录
- 自动监听 TRAE Builder 窗口输入
- 无需手动操作
- 支持项目上下文关联

#### 2. Context 管理
- 智能检测 Token 使用率
- 自动预警即将过期的 Context
- 支持自定义阈值设置

#### 3. 智能记忆恢复
- Context 重置后自动恢复历史
- 基于时间和相关性的智能选择
- 保持开发任务的连续性

#### 4. 任务状态跟踪
- 自动跟踪开发任务状态
- 支持 pending、in_progress、completed
- 与项目文件变化联动

## 版本对比

| 功能 | 基础版 | 增强版 | 自动化版 |
|------|--------|--------|----------|
| 手动记录对话 | ✅ | ✅ | ✅ |
| 获取历史记录 | ✅ | ✅ | ✅ |
| 用户设置管理 | ✅ | ✅ | ✅ |
| 项目上下文 | ❌ | ✅ | ✅ |
| 文件跟踪 | ❌ | ✅ | ✅ |
| 自动输入监听 | ❌ | ❌ | ✅ |
| Context 管理 | ❌ | ❌ | ✅ |
| 智能记忆恢复 | ❌ | ❌ | ✅ |
| 任务状态管理 | ❌ | ❌ | ✅ |

## MCP 工具

### 基础工具

#### log_conversation
记录用户与 AI 的对话
```javascript
await mcp.call('log_conversation', {
  user: '用户输入',
  assistant: 'AI回复'
});
```

#### get_history
获取历史对话记录
```javascript
const history = await mcp.call('get_history', { 
  limit: 10 
});
```

#### save_setting / get_setting
管理用户设置
```javascript
await mcp.call('save_setting', { 
  key: 'theme', 
  value: 'dark' 
});

const setting = await mcp.call('get_setting', { 
  key: 'theme' 
});
```

### 自动化工具

#### auto_log_input
自动记录输入（自动化版本）
```javascript
await mcp.call('auto_log_input', {
  input: '用户输入',
  context: {
    project: 'my-app',
    files: ['src/App.js'],
    branch: 'feature/new-ui'
  }
});
```

#### recover_memory
恢复记忆
```javascript
const recovered = await mcp.call('recover_memory', {
  context: 'recent',
  limit: 5
});
```

#### manage_context
管理 Context
```javascript
const status = await mcp.call('manage_context', {
  action: 'check_status'
});
```

#### manage_tasks
管理任务
```javascript
await mcp.call('manage_tasks', {
  action: 'update',
  task: {
    id: 'task-1',
    status: 'completed',
    content: '实现用户认证'
  }
});
```

## 故障排除

### 常见问题

#### 1. 服务无法启动
```bash
# 检查端口占用
lsof -i :3000

# 清理数据目录
rm -rf data/

# 重新安装依赖
npm install
```

#### 2. 自动记录不工作
- 检查环境变量 `AUTO_RECORD=true`
- 确认 TRAE IDE 配置正确
- 查看控制台错误信息

#### 3. 记忆恢复失败
- 检查 `data/history.json` 文件
- 确认数据格式正确
- 重启服务重新初始化

#### 4. Context 检测不准确
- 调整 `CONTEXT_THRESHOLD` 环境变量
- 检查 Token 估算是否启用
- 查看监控日志

### 性能优化

#### 限制历史记录
```javascript
// 在配置中设置
const MAX_HISTORY = 1000;
```

#### 定期清理数据
```bash
# 清理30天前的记录
find data/ -name "*.json" -mtime +30 -delete
```

#### 调整监听范围
```javascript
// 在 trae-integration.js 中配置
const WATCH_PATTERNS = ['src/**/*.js', 'docs/**/*.md'];
```

## 最佳实践

### 1. 数据管理
- 定期备份 `data/` 目录
- 设置合理的历史记录保留期限
- 监控磁盘空间使用

### 2. 性能优化
- 根据项目大小调整监听范围
- 合理设置 Context 阈值
- 定期清理无用数据

### 3. 安全考虑
- 不要在记录中包含敏感信息
- 定期更新依赖包
- 限制网络访问权限

## 环境变量参考

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `AUTO_RECORD` | `false` | 启用自动记录功能 |
| `CONTEXT_THRESHOLD` | `0.8` | Context 警告阈值 |
| `TOKEN_ESTIMATION` | `false` | 启用 Token 估算 |
| `MAX_HISTORY` | `1000` | 最大历史记录数 |
| `WATCH_DEBOUNCE` | `500` | 文件监听防抖时间(ms) |