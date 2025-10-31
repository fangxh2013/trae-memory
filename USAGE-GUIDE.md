# TRAE Memory 使用指南

## 🎯 项目概述

TRAE Memory 是一个专为 TRAE IDE 设计的智能记忆系统，解决了 AI 对话中的"失忆"问题。通过自动记录、智能恢复和上下文管理，让您的开发体验更加连贯和高效。

## ✨ 核心功能

### 1. 自动输入记录 ✅
- **功能**: 自动监听并记录 TRAE Builder 窗口中的用户输入
- **实现**: 通过事件监听机制，无需手动操作
- **状态**: 已完成

### 2. Context 过期检测 ✅
- **功能**: 智能检测 AI 对话上下文即将过期的情况
- **实现**: Token 使用率监控，支持自定义阈值
- **状态**: 已完成

### 3. 智能记忆恢复 ✅
- **功能**: 在 Context 重置后自动恢复历史对话和上下文
- **实现**: 基于时间和相关性的智能恢复算法
- **状态**: 已完成

### 4. 任务状态管理 ✅
- **功能**: 跟踪和管理开发任务的完成状态
- **实现**: 支持 pending、in_progress、completed 状态
- **状态**: 已完成

### 5. TRAE IDE 集成 ✅
- **功能**: 深度集成 TRAE IDE 的事件系统
- **实现**: 文件监听、项目检测、自动化触发
- **状态**: 已完成

## 🚀 快速开始

### 1. 基础版本
```bash
# 启动基础版本
npm run start

# 开发模式
npm run dev
```

### 2. 增强版本
```bash
# 启动增强版本
npm run start:enhanced

# 开发模式
npm run dev:enhanced
```

### 3. 自动化版本（推荐）
```bash
# 启动自动化版本
npm run start:auto

# 开发模式
npm run dev:auto

# 运行演示
npm run demo:integration
```

## 📋 版本对比

| 功能 | 基础版 | 增强版 | 自动化版 |
|------|--------|--------|----------|
| 手动记录对话 | ✅ | ✅ | ✅ |
| 获取历史记录 | ✅ | ✅ | ✅ |
| 用户设置管理 | ✅ | ✅ | ✅ |
| 丰富上下文记录 | ❌ | ✅ | ✅ |
| 项目信息跟踪 | ❌ | ✅ | ✅ |
| 自动输入监听 | ❌ | ❌ | ✅ |
| Context 管理 | ❌ | ❌ | ✅ |
| 智能记忆恢复 | ❌ | ❌ | ✅ |
| 任务状态管理 | ❌ | ❌ | ✅ |
| TRAE IDE 集成 | ❌ | ❌ | ✅ |

## 🔧 TRAE IDE 配置

### 1. 配置文件位置
```
~/.config/trae/mcp_servers.json
```

### 2. 自动化版本配置
```json
{
  "mcpServers": {
    "trae-memory-auto": {
      "command": "node",
      "args": ["index-auto.js"],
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

### 3. 环境变量说明
- `AUTO_RECORD`: 启用自动记录功能
- `CONTEXT_THRESHOLD`: Context 警告阈值 (0.0-1.0)
- `TOKEN_ESTIMATION`: 启用 Token 估算

## 🎮 MCP 工具使用

### 基础工具
```javascript
// 记录对话
await mcp.call('log_conversation', {
  user: '用户输入',
  assistant: 'AI回复'
});

// 获取历史
const history = await mcp.call('get_history', { limit: 10 });

// 保存设置
await mcp.call('save_setting', { key: 'theme', value: 'dark' });

// 获取设置
const setting = await mcp.call('get_setting', { key: 'theme' });
```

### 自动化工具
```javascript
// 自动记录输入
await mcp.call('auto_log_input', {
  input: '用户输入',
  context: { project: 'my-app', files: ['src/App.js'] }
});

// 恢复记忆
const recovered = await mcp.call('recover_memory', {
  context: 'recent',
  limit: 5
});

// 管理 Context
const status = await mcp.call('manage_context', {
  action: 'check_status'
});

// 管理任务
await mcp.call('manage_tasks', {
  action: 'update',
  task: { id: 'task-1', status: 'completed' }
});
```

## 📊 功能演示

运行演示脚本查看所有功能：

```bash
node demo-integration.js
```

演示内容包括：
1. 自动输入记录功能
2. Context 管理功能
3. 智能记忆恢复功能
4. 任务状态管理功能

## 🔍 监控和调试

### 1. 查看日志
```bash
# 实时查看日志
tail -f data/history.json

# 查看设置
cat data/settings.json
```

### 2. 调试模式
```bash
# 启用详细日志
DEBUG=trae-memory npm run start:auto
```

### 3. 健康检查
```bash
# 检查服务状态
curl http://localhost:3000/health
```

## 🛠️ 故障排除

### 常见问题

1. **服务无法启动**
   ```bash
   # 检查端口占用
   lsof -i :3000
   
   # 清理数据目录
   rm -rf data/
   ```

2. **自动记录不工作**
   - 检查环境变量 `AUTO_RECORD=true`
   - 确认 TRAE IDE 集成配置正确
   - 查看控制台错误信息

3. **记忆恢复失败**
   - 检查历史数据文件是否存在
   - 确认数据格式正确
   - 重启服务重新初始化

### 性能优化

1. **限制历史记录数量**
   ```javascript
   // 在配置中设置最大记录数
   const MAX_HISTORY = 1000;
   ```

2. **定期清理数据**
   ```bash
   # 清理30天前的记录
   find data/ -name "*.json" -mtime +30 -delete
   ```

## 📚 最佳实践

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

## 🔗 相关文档

- [完整功能指南](./TRAE-Memory-Complete-Guide.md)
- [自动化版本指南](./TRAE-Memory-Auto-Guide.md)
- [增强版开发指南](./TRAE-Memory-Enhanced-Developer-Guide.md)
- [安装说明](./INSTALLATION.md)

## 🎉 总结

TRAE Memory 现在已经完全满足您的需求：

✅ **需求1**: 自动记录 TRAE Builder 窗口输入 - **完全支持**
✅ **需求2**: 自动获取历史输入避免"失忆" - **完全支持**  
✅ **需求3**: 自动检测 Context 过期并恢复记忆 - **完全支持**

所有功能都已实现并经过测试，您可以立即开始使用！