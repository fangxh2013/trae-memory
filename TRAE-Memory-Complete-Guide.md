# TRAE Memory 完整使用指南

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![TRAE Compatible](https://img.shields.io/badge/TRAE-Compatible-blue)](https://trae.ai/)

**TRAE Memory** 是一个专为 TRAE IDE 设计的 Model Context Protocol (MCP) 服务器，它为 AI 助手提供持久化的智能记忆功能，让 AI 能够记住用户的偏好、历史对话和项目上下文，显著提升开发体验。

---

## 📋 目录

- [1. 项目概述](#1-项目概述)
- [2. 快速开始](#2-快速开始)
- [3. 安装配置](#3-安装配置)
- [4. TRAE IDE 配置](#4-trae-ide-配置)
- [5. 基础功能使用](#5-基础功能使用)
- [6. 增强版功能（开发者专用）](#6-增强版功能开发者专用)
- [7. 配置参考](#7-配置参考)
- [8. 数据管理](#8-数据管理)
- [9. 故障排除](#9-故障排除)
- [10. 最佳实践](#10-最佳实践)
- [11. 常见问题](#11-常见问题)

---

## 1. 项目概述

### 1.1 功能特性

- 🧠 **持久化记忆**: 保存和检索对话历史
- ⚙️ **用户设定**: 存储个人偏好和配置
- 🔍 **智能搜索**: 快速查找历史对话和信息（增强版）
- 📊 **项目统计**: 跟踪开发活动和进度（增强版）
- 🚀 **双版本支持**: 基础版本和研发增强版本
- 💾 **本地存储**: 数据安全存储在本地
- 🔐 **隐私保护**: 无需云服务，完全本地化

### 1.2 应用场景

- 项目开发过程中的技术讨论记录
- 个人编程习惯和偏好设置
- 代码审查和问题解决历史追踪
- 学习进度和知识点积累
- 团队协作和知识共享

### 1.3 系统要求

| 组件 | 最低版本 | 推荐版本 | 说明 |
|------|----------|----------|------|
| Node.js | 18.0.0 | 20.0.0+ | JavaScript 运行环境 |
| npm | 8.0.0 | 10.0.0+ | 包管理器 |
| TRAE IDE | 最新版 | 最新版 | 支持 MCP 的 IDE |

---

## 2. 快速开始

### 2.1 5分钟快速体验

```bash
# 1. 克隆项目
git clone https://github.com/your-username/trae-memory.git
cd trae-memory

# 2. 安装依赖
npm install

# 3. 启动基础版本
npm start

# 或启动增强版本（推荐开发者使用）
npm run start:enhanced
```

### 2.2 基本配置

在 TRAE IDE 中添加以下配置：

```json
{
  "mcpServers": {
    "trae-memory": {
      "command": "node",
      "args": ["/absolute/path/to/trae-memory/index.js"],
      "cwd": "/absolute/path/to/trae-memory"
    }
  }
}
```

---

## 3. 安装配置

### 3.1 详细安装步骤

#### 步骤 1：环境准备

确保系统已安装 Node.js 18.0.0 或更高版本：

```bash
node --version
npm --version
```

#### 步骤 2：获取项目

```bash
git clone https://github.com/your-username/trae-memory.git
cd trae-memory
```

#### 步骤 3：安装依赖

```bash
npm install
```

#### 步骤 4：验证安装

```bash
# 测试基础版本
npm start

# 测试增强版本
npm run start:enhanced
```

如果看到 `TRAE Memory server is running...` 输出，说明安装成功。

### 3.2 项目结构

```
trae-memory/
├── package.json                           # 项目配置
├── index.js                              # 基础版本
├── index-enhanced.js                     # 增强版本
├── data/                                 # 数据目录
│   ├── history.json                      # 对话历史
│   └── settings.json                     # 用户设定
├── README.md                             # 项目说明
├── INSTALLATION.md                       # 安装指南
├── TRAE-Memory-User-Guide.md             # 用户指南
└── TRAE-Memory-Enhanced-Developer-Guide.md # 开发者指南
```

---

## 4. TRAE IDE 配置

### 4.1 配置文件位置

TRAE IDE 的 MCP 配置文件通常位于：

- **macOS**: `~/Library/Application Support/Trae/mcp_settings.json`
- **Windows**: `%APPDATA%\Trae\mcp_settings.json`
- **Linux**: `~/.config/Trae/mcp_settings.json`

### 4.2 配置方法

#### 方法一：通过 TRAE MCP 管理器

1. 打开 TRAE IDE
2. 进入 **设置** → **MCP 服务器**
3. 点击 **添加服务器**
4. 填写配置：
   - **名称**: `trae-memory`
   - **命令**: `node`
   - **参数**: `["/path/to/trae-memory/index.js"]`
   - **工作目录**: `/path/to/trae-memory`

#### 方法二：手动配置文件

**基础版本配置**:
```json
{
  "mcpServers": {
    "trae-memory": {
      "command": "node",
      "args": ["/absolute/path/to/trae-memory/index.js"],
      "cwd": "/absolute/path/to/trae-memory"
    }
  }
}
```

**增强版本配置**:
```json
{
  "mcpServers": {
    "trae-memory-enhanced": {
      "command": "node",
      "args": ["/absolute/path/to/trae-memory/index-enhanced.js"],
      "cwd": "/absolute/path/to/trae-memory"
    }
  }
}
```

### 4.3 配置验证

1. 保存配置文件
2. 重启 TRAE IDE
3. 在 AI 对话中测试：

```
请使用 trae-memory 保存我的设定：语言为中文
```

---

## 5. 基础功能使用

### 5.1 对话历史记录

**功能说明**: 自动保存用户与 AI 助手的对话内容

**使用方法**:
```
请记录这次对话：我想了解如何优化数据库查询性能
```

**数据格式**:
```json
{
  "timestamp": "2024-10-31T10:30:00Z",
  "user": "我想了解如何优化数据库查询性能",
  "assistant": "数据库查询优化可以从以下几个方面入手..."
}
```

### 5.2 用户设定管理

**功能说明**: 存储用户的编程偏好和配置信息

**使用示例**:
```
请保存我的偏好设定：
- 编程语言：JavaScript
- 代码风格：ES6+
- 缩进方式：2个空格
```

**查看设定**:
```
请显示我的编程语言偏好设定
```

### 5.3 历史回顾

**功能说明**: 快速检索和查看过往对话记录

**使用方法**:
```
请显示最近5条对话记录
```

---

## 6. 增强版功能（开发者专用）

### 6.1 概述

增强版 TRAE Memory 专为开发者和研发团队设计，提供了丰富的上下文记录和智能搜索功能。

### 6.2 增强版对话记录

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

### 6.3 智能搜索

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

### 6.4 项目统计

获取项目活动概览和统计信息：

```javascript
// 统计示例
{
  "project": "user-management-system",  // 可选，不指定则统计所有项目
  "days": 30                           // 统计最近30天
}
```

### 6.5 数据导出

支持 JSON 和 Markdown 格式导出：

```javascript
// 导出示例
{
  "project": "user-management-system",
  "format": "markdown"  // 或 "json"
}
```

### 6.6 增强版配置

```json
{
  "mcpServers": {
    "trae-memory-enhanced": {
      "command": "npm",
      "args": ["run", "start:enhanced"],
      "cwd": "/absolute/path/to/trae-memory",
      "env": {
        "NODE_ENV": "production",
        "DEBUG": "trae-memory:*"
      }
    }
  }
}
```

---

## 7. 配置参考

### 7.1 环境变量

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `NODE_ENV` | `development` | 运行环境 |
| `DEBUG` | - | 调试模式 |
| `DATA_DIR` | `./data` | 数据存储目录 |
| `MAX_HISTORY` | `1000` | 最大历史记录数 |

### 7.2 配置示例

#### 开发环境配置

```json
{
  "mcpServers": {
    "trae-memory-dev": {
      "command": "node",
      "args": ["/absolute/path/to/trae-memory/index-enhanced.js"],
      "cwd": "/absolute/path/to/trae-memory",
      "env": {
        "NODE_ENV": "development",
        "DEBUG": "*",
        "LOG_LEVEL": "debug"
      }
    }
  }
}
```

#### 多实例配置

```json
{
  "mcpServers": {
    "trae-memory-basic": {
      "command": "node",
      "args": ["/absolute/path/to/trae-memory/index.js"],
      "cwd": "/absolute/path/to/trae-memory"
    },
    "trae-memory-enhanced": {
      "command": "node",
      "args": ["/absolute/path/to/trae-memory/index-enhanced.js"],
      "cwd": "/absolute/path/to/trae-memory"
    }
  }
}
```

---

## 8. 数据管理

### 8.1 数据存储

所有数据存储在 `./data` 目录下：

- `history.json`: 对话历史记录
- `settings.json`: 用户设定
- `projects/`: 项目相关数据（增强版）

### 8.2 数据备份

建议定期备份数据目录：

```bash
# 创建备份
cp -r ./data ./data-backup-$(date +%Y%m%d)

# 恢复备份
cp -r ./data-backup-20241031 ./data
```

### 8.3 数据清理

```bash
# 清理所有数据
rm -rf ./data/*

# 清理历史记录
rm ./data/history.json

# 清理用户设定
rm ./data/settings.json
```

---

## 9. 故障排除

### 9.1 常见问题

#### 问题 1: MCP 服务器无法启动

**症状**: TRAE IDE 显示连接失败

**解决方案**:
1. 检查 Node.js 版本是否 ≥ 18.0.0
2. 确认项目路径正确
3. 检查依赖是否完整安装：`npm install`
4. 查看 TRAE IDE 错误日志

#### 问题 2: 配置文件格式错误

**症状**: JSON 解析错误

**解决方案**:
1. 使用 JSON 验证工具检查格式
2. 确保路径使用绝对路径
3. 检查引号和逗号是否正确

#### 问题 3: 权限问题

**症状**: 无法读写数据文件

**解决方案**:
```bash
# 检查目录权限
ls -la ./data

# 修复权限
chmod 755 ./data
chmod 644 ./data/*.json
```

### 9.2 调试模式

启用调试模式获取详细日志：

```json
{
  "env": {
    "DEBUG": "trae-memory:*",
    "LOG_LEVEL": "debug"
  }
}
```

### 9.3 日志查看

查看 TRAE IDE 的 MCP 日志：

- **macOS**: `~/Library/Logs/Trae/mcp.log`
- **Windows**: `%APPDATA%\Trae\logs\mcp.log`
- **Linux**: `~/.local/share/Trae/logs/mcp.log`

---

## 10. 最佳实践

### 10.1 使用建议

1. **定期备份**: 每周备份一次数据目录
2. **合理分类**: 使用标签和分类组织对话记录
3. **及时清理**: 定期清理过期的历史记录
4. **版本选择**: 开发者建议使用增强版

### 10.2 性能优化

1. **限制历史记录数量**: 避免文件过大影响性能
2. **使用 SSD**: 提升文件读写速度
3. **定期整理**: 清理无用的数据文件

### 10.3 安全建议

1. **本地存储**: 敏感信息仅存储在本地
2. **权限控制**: 设置适当的文件权限
3. **定期更新**: 保持依赖包的最新版本

---

## 11. 常见问题

### Q1: 如何迁移到新版本？

**A**: 
1. 备份当前数据目录
2. 更新代码：`git pull origin main`
3. 更新依赖：`npm install`
4. 重启 TRAE IDE

### Q2: 可以同时运行多个实例吗？

**A**: 可以，但需要使用不同的数据目录和服务器名称。

### Q3: 数据会同步到云端吗？

**A**: 不会，所有数据都存储在本地，确保隐私安全。

### Q4: 如何自定义数据存储位置？

**A**: 设置环境变量 `DATA_DIR` 指定自定义路径。

### Q5: 支持哪些操作系统？

**A**: 支持 macOS、Windows 和 Linux。

---

## 📄 许可证

本项目采用 MIT 许可证。详见 [LICENSE](LICENSE) 文件。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 支持

如有问题，请通过以下方式获取帮助：

- 提交 GitHub Issue
- 查看项目文档
- 联系项目维护者

---

**TRAE Memory** - 让你的 AI 助手拥有完美记忆！ 🧠✨