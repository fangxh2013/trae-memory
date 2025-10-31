# 用户指南

## 📖 目录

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
git clone https://github.com/your-username/trae-memory-pro.git
cd trae-memory-pro
npm install
```

### TRAE IDE 配置

1. 打开配置文件：`~/.config/trae/mcp_servers.json`
2. 添加服务配置：

```json
{
  "mcpServers": {
    "trae-memory-pro": {
      "command": "node",
      "args": ["index-auto.js"],
      "cwd": "/path/to/trae-memory-pro",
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