# 变更日志

所有重要的项目变更都会记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [1.0.0] - 2025-10-31

### 新增
- 🤖 自动输入监听功能
- 🧠 智能记忆恢复机制
- ⚡ Context 生命周期管理
- 📋 任务状态跟踪系统
- 🔌 TRAE IDE 深度集成
- 📊 三个版本支持（基础版、增强版、自动化版）
- 🎭 功能演示脚本
- 📖 完整的文档体系

### 功能特性
- 自动记录 TRAE Builder 窗口输入
- Context 过期检测和预警
- 基于时间和相关性的智能恢复
- 项目上下文感知
- 文件变化监听
- 任务状态自动管理
- 环境变量配置支持

### MCP 工具
- `log_conversation` - 记录对话
- `get_history` - 获取历史
- `save_setting` / `get_setting` - 设置管理
- `auto_log_input` - 自动记录输入
- `recover_memory` - 恢复记忆
- `manage_context` - Context 管理
- `manage_tasks` - 任务管理

### 技术架构
- 基于 Model Context Protocol (MCP)
- 事件驱动的集成架构
- 模块化设计支持扩展
- 本地化数据存储
- 完整的错误处理和日志

### 文档
- 用户指南
- 开发者指南
- API 参考
- 贡献指南
- 功能演示

## [未来计划]

### 计划新增
- [ ] Web 界面管理
- [ ] 数据导入/导出功能
- [ ] 更多存储后端支持
- [ ] 插件系统
- [ ] 性能监控面板
- [ ] 多语言支持

### 计划改进
- [ ] 更智能的 Token 估算
- [ ] 更精确的相关性算法
- [ ] 更丰富的任务管理功能
- [ ] 更好的错误恢复机制