# TRAE Memory 安装配置指南

## 📋 系统要求

- **Node.js**: ≥ 18.0.0
- **TRAE IDE**: 最新版本
- **操作系统**: macOS, Windows, Linux

## 🚀 快速安装

### 1. 克隆项目

```bash
git clone https://github.com/your-username/trae-memory.git
cd trae-memory
```

### 2. 安装依赖

```bash
npm install
```

### 3. 测试运行

```bash
# 基础版本
npm start

# 增强版本（推荐研发使用）
npm run start:enhanced
```

## ⚙️ TRAE 配置

### 方法一：通过 TRAE MCP 管理器

1. 打开 TRAE IDE
2. 进入 **设置** → **MCP 服务器**
3. 点击 **添加服务器**
4. 填写配置：
   - **名称**: `trae-memory`
   - **命令**: `node`
   - **参数**: `["/path/to/trae-memory/index.js"]`
   - **工作目录**: `/path/to/trae-memory`

### 方法二：手动配置文件

创建或编辑 TRAE 配置文件：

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

## 🔧 配置验证

### 1. 检查服务器状态

在 TRAE 中运行以下命令验证：

```
请使用 trae-memory 保存我的设定：语言为中文
```

### 2. 测试基本功能

```
帮我记录这次对话，并查看最近3条历史记录
```

### 3. 验证数据持久化

检查项目目录下的 `data/` 文件夹：
- `history.json` - 对话历史
- `settings.json` - 用户设定

## 📁 目录结构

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

## 🛠️ 故障排除

### 常见问题

**Q: 服务器启动失败**
```bash
# 检查 Node.js 版本
node --version

# 重新安装依赖
rm -rf node_modules package-lock.json
npm install
```

**Q: TRAE 无法连接到 MCP**
- 确认路径使用绝对路径
- 检查文件权限
- 查看 TRAE 错误日志

**Q: 数据无法保存**
- 确认 `data/` 目录权限
- 检查磁盘空间
- 验证 JSON 文件格式

### 日志调试

启用详细日志：
```bash
DEBUG=* npm start
```

## 🔄 更新升级

```bash
# 拉取最新代码
git pull origin main

# 更新依赖
npm update

# 重启服务
npm restart
```

## 🆘 获取帮助

- **GitHub Issues**: [项目问题反馈](https://github.com/your-username/memory-mcp/issues)
- **文档**: 查看项目 README 和用户指南
- **社区**: TRAE 用户社区讨论

## 📝 许可证

本项目采用 MIT 许可证，详见 [LICENSE](LICENSE) 文件。