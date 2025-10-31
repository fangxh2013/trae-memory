# TRAE Memory 在 TRAE IDE 中的使用操作手册

## 版本历史

| 版本号 | 修改日期 | 修改内容 | 修改人 |
|--------|----------|----------|--------|
| v1.0 | 2024-10-31 | 初始版本，包含完整的安装配置和使用指南 | Felix |
| v1.1 | 2024-10-31 | 按照标准 mcpServers 格式完善配置部分，添加详细的配置示例和故障排除指南 | Felix |

---

## 📋 目录

- [1. 概述](#1-概述)
- [2. 系统要求](#2-系统要求)
- [3. 安装配置](#3-安装配置)
- [4. TRAE IDE 配置](#4-trae-ide-配置)
- [5. 功能使用指南](#5-功能使用指南)
- [6. 数据管理](#6-数据管理)
- [7. 故障排除](#7-故障排除)
- [8. 常见问题](#8-常见问题)
- [9. 最佳实践](#9-最佳实践)

---

## 1. 概述

### 1.1 功能简介

Memory MCP 是一个为 TRAE IDE 设计的个人记忆增强型 MCP（Model Context Protocol）插件，主要功能包括：

- 🧠 **对话历史记录**：自动保存用户与AI助手的对话内容
- ⚙️ **个人设定管理**：存储用户的编程偏好和配置信息
- 📂 **历史回顾**：快速检索和查看过往对话记录
- 💾 **本地持久化**：所有数据安全存储在本地文件系统

### 1.2 应用场景

- 项目开发过程中的技术讨论记录
- 个人编程习惯和偏好设置
- 代码审查和问题解决历史追踪
- 学习进度和知识点积累

---

## 2. 系统要求

### 2.1 基础环境

| 组件 | 最低版本 | 推荐版本 | 说明 |
|------|----------|----------|------|
| Node.js | 18.0.0 | 20.0.0+ | JavaScript 运行环境 |
| npm | 8.0.0 | 10.0.0+ | 包管理器 |
| TRAE IDE | 最新版 | 最新版 | 支持 MCP 的 IDE |

### 2.2 依赖包

```json
{
  "@modelcontextprotocol/sdk": "^1.20.2",
  "zod": "^3.25.76"
}
```

---

## 3. 安装配置

### 3.1 项目初始化

#### 步骤 1：创建项目目录

```bash
mkdir memory-mcp
cd memory-mcp
```

#### 步骤 2：初始化 npm 项目

```bash
npm init -y
```

#### 步骤 3：安装依赖包

```bash
npm install @modelcontextprotocol/sdk zod
```

#### 步骤 4：配置 package.json

确保 `package.json` 包含以下配置：

```json
{
  "name": "memory-mcp",
  "version": "1.0.0",
  "type": "module",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "dev": "node --inspect index.js"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.20.2",
    "zod": "^3.25.76"
  }
}
```

### 3.2 创建核心文件

#### 步骤 1：创建主程序文件 `index.js`

```javascript
import fs from "fs";
import path from "path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const dataDir = path.resolve("./data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const historyFile = path.join(dataDir, "history.json");
const settingsFile = path.join(dataDir, "settings.json");

const readJSON = (file, def = []) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return def;
  }
};

const writeJSON = (file, data) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
};

// 创建 MCP 服务器
const mcpServer = new McpServer({
  name: "memory-mcp",
  version: "1.0.0",
  description: "记录对话历史与用户设定的 MCP",
});

// 注册工具函数
mcpServer.registerTool("log_conversation", {
  description: "记录一次对话（用户消息与模型回复）",
  inputSchema: {
    user: z.string().describe("用户输入"),
    assistant: z.string().describe("模型回复"),
  },
}, async ({ user, assistant }) => {
  const history = readJSON(historyFile, []);
  history.push({
    timestamp: new Date().toISOString(),
    user,
    assistant,
  });
  writeJSON(historyFile, history);
  return {
    content: [
      {
        type: "text",
        text: `已记录对话，总计 ${history.length} 条记录`,
      },
    ],
  };
});

mcpServer.registerTool("get_history", {
  description: "读取最近的对话记录",
  inputSchema: {
    limit: z.number().optional().describe("读取条数，默认为5"),
  },
}, async ({ limit = 5 }) => {
  const history = readJSON(historyFile, []);
  const slice = history.slice(-limit);
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify({ count: slice.length, data: slice }, null, 2),
      },
    ],
  };
});

mcpServer.registerTool("save_setting", {
  description: "保存用户设定（如语言、风格）",
  inputSchema: {
    key: z.string().describe("设定键名"),
    value: z.string().describe("设定值"),
  },
}, async ({ key, value }) => {
  const settings = readJSON(settingsFile, {});
  settings[key] = value;
  writeJSON(settingsFile, settings);
  return {
    content: [
      {
        type: "text",
        text: `已保存设定 ${key}=${value}`,
      },
    ],
  };
});

mcpServer.registerTool("get_setting", {
  description: "读取指定用户设定",
  inputSchema: {
    key: z.string().describe("设定键名"),
  },
}, async ({ key }) => {
  const settings = readJSON(settingsFile, {});
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify({ key, value: settings[key] ?? null }, null, 2),
      },
    ],
  };
});

// 启动服务器
async function main() {
  const transport = new StdioServerTransport();
  await mcpServer.connect(transport);
  console.log("Memory MCP server is running...");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
```

#### 步骤 2：创建 `.gitignore` 文件

```gitignore
node_modules
data/*.json
*.log
.DS_Store
```

### 3.3 验证安装

运行以下命令验证安装是否成功：

```bash
npm start
```

如果看到 `Memory MCP server is running...` 输出，说明安装成功。

---

## 4. TRAE IDE 配置

### 4.1 配置文件位置

TRAE IDE 的 MCP 配置文件通常位于以下位置：

- **macOS**: `~/Library/Application Support/Trae/mcp_settings.json`
- **Windows**: `%APPDATA%\Trae\mcp_settings.json`
- **Linux**: `~/.config/Trae/mcp_settings.json`

### 4.2 标准 MCP 配置格式

#### 方式一：直接运行 Node.js 脚本

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "node",
      "args": [
        "/Users/felix/gitroot/memory-mcp/index.js"
      ],
      "cwd": "/Users/felix/gitroot/memory-mcp"
    }
  }
}
```

#### 方式二：使用 npm 脚本（推荐）

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npm",
      "args": [
        "start"
      ],
      "cwd": "/Users/felix/gitroot/memory-mcp"
    }
  }
}
```

#### 方式三：使用 npx 运行（适用于全局安装）

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npx",
      "args": [
        "-y",
        "memory-mcp"
      ]
    }
  }
}
```

### 4.3 配置步骤

#### 步骤 1：打开配置文件

1. 启动 TRAE IDE
2. 打开 **设置** → **MCP Settings** 或直接编辑配置文件
3. 如果文件不存在，创建新的 `mcp_settings.json` 文件

#### 步骤 2：添加 Memory MCP 配置

将以下配置添加到 `mcpServers` 对象中：

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npm",
      "args": ["start"],
      "cwd": "/Users/felix/gitroot/memory-mcp",
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

#### 步骤 3：完整配置示例

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npm",
      "args": ["start"],
      "cwd": "/Users/felix/gitroot/memory-mcp",
      "env": {
        "NODE_ENV": "production"
      }
    },
    "other-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "other-mcp-package"
      ]
    }
  }
}
```

### 4.4 启用和验证 MCP

#### 步骤 1：保存配置文件

1. 保存 `mcp_settings.json` 配置文件
2. 确保 JSON 格式正确（可使用 JSON 验证工具检查）

#### 步骤 2：重启 TRAE IDE

1. 完全关闭 TRAE IDE
2. 重新启动 TRAE IDE
3. 等待 MCP 服务器自动加载

#### 步骤 3：验证连接状态

1. 打开 **设置** → **MCP Settings** 或 **MCP 管理器**
2. 确认 `memory-mcp` 状态显示为 **已连接** 或 **Running**
3. 查看连接日志，确保没有错误信息

#### 步骤 4：测试功能

在 TRAE 的 AI 对话中输入测试命令：

```
请帮我测试 memory-mcp 是否正常工作，保存一条测试记录。
```

如果 AI 助手能够成功调用 Memory MCP 的工具，说明配置成功。

### 4.5 配置验证清单

在配置完成后，请检查以下项目：

- [ ] **路径正确性**：确保 `cwd` 路径指向正确的项目目录
- [ ] **文件权限**：确保 TRAE 有读写项目目录的权限
- [ ] **依赖安装**：确认 `node_modules` 目录存在且完整
- [ ] **Node.js 版本**：确认 Node.js 版本符合要求（≥18.0.0）
- [ ] **JSON 格式**：确认配置文件 JSON 格式正确
- [ ] **服务状态**：确认 MCP 服务器状态为已连接

### 4.6 常见配置问题

#### 问题 1：路径错误

**症状**：MCP 无法启动，显示"文件未找到"错误

**解决方案**：
```json
// 错误示例
"cwd": "~/gitroot/memory-mcp"

// 正确示例
"cwd": "/Users/felix/gitroot/memory-mcp"
```

#### 问题 2：权限不足

**症状**：MCP 启动失败，显示权限错误

**解决方案**：
```bash
# 检查并修复权限
chmod 755 /Users/felix/gitroot/memory-mcp
chmod +x /Users/felix/gitroot/memory-mcp/index.js
```

#### 问题 3：端口冲突

**症状**：MCP 启动失败，显示端口被占用

**解决方案**：
```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npm",
      "args": ["start"],
      "cwd": "/Users/felix/gitroot/memory-mcp",
      "env": {
        "PORT": "3001"
      }
    }
  }
}
```

> ⚠️ **重要提醒**
> - 始终使用绝对路径，避免相对路径导致的问题
> - 配置修改后必须重启 TRAE IDE 才能生效
> - 如遇到问题，查看 TRAE 的错误日志获取详细信息
> - 建议先在命令行测试 MCP 服务器能否正常启动

---

## 5. 功能使用指南

### 5.1 记录对话历史

#### 使用方法

在 TRAE 的 AI 对话中输入：

```
"请使用 memory-mcp 保存这次对话：我询问了关于 React 性能优化的问题，你回答了使用 memo 和 useMemo 的建议。"
```

#### 自动记录

AI 助手会自动调用 `log_conversation` 工具，保存对话内容到 `data/history.json`。

#### 数据格式

```json
[
  {
    "timestamp": "2024-10-31T10:30:00.000Z",
    "user": "如何优化 React 组件性能？",
    "assistant": "可以使用 React.memo、useMemo 和 useCallback 等方法..."
  }
]
```

### 5.2 获取历史记录

#### 基本查询

```
"帮我查看最近 5 条对话记录。"
```

#### 指定数量查询

```
"显示最近 10 条对话历史。"
```

#### 返回格式

AI 会返回格式化的历史记录，包含时间戳、用户输入和助手回复。

### 5.3 保存个人设定

#### 编程偏好设定

```
"使用 memory-mcp 保存我的偏好：编程语言偏好为 TypeScript，代码风格为函数式编程。"
```

#### 项目配置设定

```
"保存项目设定：使用 ESLint 进行代码检查，Prettier 进行格式化。"
```

#### 设定示例

| 设定类型 | 键名 | 值示例 |
|----------|------|--------|
| 编程语言 | `language_preference` | `TypeScript` |
| 代码风格 | `coding_style` | `functional` |
| 框架偏好 | `framework_preference` | `React` |
| 工具配置 | `linter` | `ESLint` |

### 5.4 读取个人设定

#### 查询特定设定

```
"查看我的编程语言偏好设定。"
```

#### 查询所有设定

```
"显示我保存的所有个人设定。"
```

---

## 6. 数据管理

### 6.1 数据存储结构

```
memory-mcp/
├── data/
│   ├── history.json      # 对话历史记录
│   └── settings.json     # 用户设定
├── index.js              # 主程序
└── package.json          # 项目配置
```

### 6.2 数据备份

#### 手动备份

```bash
# 备份整个 data 目录
cp -r data data_backup_$(date +%Y%m%d)

# 备份到云存储
rsync -av data/ ~/Dropbox/memory-mcp-backup/
```

#### 自动备份脚本

创建 `backup.sh`：

```bash
#!/bin/bash
BACKUP_DIR="$HOME/memory-mcp-backups"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p "$BACKUP_DIR"
cp -r data "$BACKUP_DIR/data_$DATE"

# 保留最近 10 个备份
ls -t "$BACKUP_DIR" | tail -n +11 | xargs -I {} rm -rf "$BACKUP_DIR/{}"
```

### 6.3 数据清理

#### 清理历史记录

```javascript
// 保留最近 100 条记录
const history = readJSON(historyFile, []);
const recentHistory = history.slice(-100);
writeJSON(historyFile, recentHistory);
```

#### 重置所有数据

```bash
rm -rf data/
mkdir data
```

---

## 7. 故障排除

### 7.1 常见错误及解决方案

#### 错误 1：MCP 无法启动

**症状**：TRAE 显示 MCP 连接失败

**解决方案**：
1. 检查 Node.js 版本：`node --version`
2. 验证依赖安装：`npm list`
3. 手动测试启动：`npm start`

#### 错误 2：权限问题

**症状**：无法创建或写入 data 目录

**解决方案**：
```bash
# 检查目录权限
ls -la

# 修改权限
chmod 755 .
chmod -R 644 data/
```

#### 错误 3：模块导入失败

**症状**：`ERR_MODULE_NOT_FOUND` 错误

**解决方案**：
1. 确认 `package.json` 中 `"type": "module"`
2. 检查导入路径是否正确
3. 重新安装依赖：`npm install`

### 7.2 调试方法

#### 启用调试模式

```bash
npm run dev
```

#### 查看详细日志

```javascript
// 在 index.js 中添加日志
console.log('MCP Server starting...');
console.log('Data directory:', dataDir);
```

#### 验证数据文件

```bash
# 检查数据文件格式
cat data/history.json | jq .
cat data/settings.json | jq .
```

---

## 8. 常见问题

### 8.1 功能相关

**Q: 如何删除特定的历史记录？**

A: 目前需要手动编辑 `data/history.json` 文件，或者实现自定义的删除功能。

**Q: 可以导出历史记录吗？**

A: 可以直接复制 `data/history.json` 文件，或者使用 `get_history` 工具获取格式化的记录。

**Q: 设定信息会自动同步到其他设备吗？**

A: 不会，数据仅存储在本地。如需同步，可以将 `data` 目录放在云同步文件夹中。

### 8.2 技术相关

**Q: 支持哪些 Node.js 版本？**

A: 最低支持 Node.js 18，推荐使用 20 或更高版本。

**Q: 可以自定义数据存储位置吗？**

A: 可以修改 `index.js` 中的 `dataDir` 变量来指定自定义路径。

**Q: 如何扩展新的功能？**

A: 可以在 `index.js` 中添加新的 `registerTool` 调用来扩展功能。

---

## 9. 最佳实践

### 9.1 使用建议

1. **定期备份**：建议每周备份一次 `data` 目录
2. **合理分类**：使用有意义的设定键名，便于后续查找
3. **适度记录**：避免记录过于详细的对话，保持记录的有效性
4. **版本控制**：将项目代码纳入 Git 管理，但排除 `data` 目录

### 9.2 性能优化

1. **限制历史记录数量**：定期清理旧的历史记录
2. **优化查询**：使用合适的 `limit` 参数避免加载过多数据
3. **监控文件大小**：当 JSON 文件过大时考虑分片存储

### 9.3 安全考虑

1. **敏感信息**：避免在对话中包含密码、API 密钥等敏感信息
2. **访问控制**：确保 `data` 目录的访问权限设置正确
3. **数据加密**：如有需要，可以对存储的 JSON 文件进行加密

---

## � 附录：完整配置文件示例

### A.1 标准 mcp_settings.json 模板

#### 基础配置（推荐）

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npm",
      "args": ["start"],
      "cwd": "/Users/felix/gitroot/memory-mcp",
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

#### 多服务器配置示例

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npm",
      "args": ["start"],
      "cwd": "/Users/felix/gitroot/memory-mcp",
      "env": {
        "NODE_ENV": "production",
        "LOG_LEVEL": "info"
      }
    },
    "file-manager-mcp": {
      "command": "npx",
      "args": [
        "-y",
        "file-manager-mcp"
      ]
    },
    "database-mcp": {
      "command": "node",
      "args": [
        "/path/to/database-mcp/server.js"
      ],
      "cwd": "/path/to/database-mcp",
      "env": {
        "DB_HOST": "localhost",
        "DB_PORT": "5432"
      }
    }
  }
}
```

#### 开发环境配置

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npm",
      "args": ["run", "dev"],
      "cwd": "/Users/felix/gitroot/memory-mcp",
      "env": {
        "NODE_ENV": "development",
        "DEBUG": "true",
        "LOG_LEVEL": "debug"
      }
    }
  }
}
```

### A.2 不同操作系统的路径示例

#### macOS 配置

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npm",
      "args": ["start"],
      "cwd": "/Users/username/Projects/memory-mcp"
    }
  }
}
```

#### Windows 配置

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npm",
      "args": ["start"],
      "cwd": "C:\\Users\\username\\Projects\\memory-mcp"
    }
  }
}
```

#### Linux 配置

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npm",
      "args": ["start"],
      "cwd": "/home/username/projects/memory-mcp"
    }
  }
}
```

### A.3 高级配置选项

#### 带环境变量的完整配置

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "npm",
      "args": ["start"],
      "cwd": "/Users/felix/gitroot/memory-mcp",
      "env": {
        "NODE_ENV": "production",
        "LOG_LEVEL": "info",
        "DATA_DIR": "./data",
        "MAX_HISTORY_ENTRIES": "1000",
        "BACKUP_ENABLED": "true",
        "BACKUP_INTERVAL": "24h"
      }
    }
  }
}
```

#### 使用自定义启动脚本

```json
{
  "mcpServers": {
    "memory-mcp": {
      "command": "bash",
      "args": [
        "-c",
        "cd /Users/felix/gitroot/memory-mcp && npm start"
      ]
    }
  }
}
```

### A.4 配置文件位置参考

| 操作系统 | 配置文件路径 |
|----------|--------------|
| macOS | `~/Library/Application Support/Trae/mcp_settings.json` |
| Windows | `%APPDATA%\Trae\mcp_settings.json` |
| Linux | `~/.config/Trae/mcp_settings.json` |

### A.5 配置验证命令

#### 验证 JSON 格式

```bash
# 使用 jq 验证 JSON 格式
cat mcp_settings.json | jq .

# 使用 Node.js 验证
node -e "console.log(JSON.parse(require('fs').readFileSync('mcp_settings.json', 'utf8')))"
```

#### 测试 MCP 服务器启动

```bash
# 进入项目目录
cd /Users/felix/gitroot/memory-mcp

# 测试启动
npm start

# 或者直接运行
node index.js
```

---

## �� 技术支持

如果在使用过程中遇到问题，可以：

1. 查看本操作手册的故障排除章节
2. 检查 TRAE IDE 的错误日志
3. 在项目 GitHub 仓库提交 Issue
4. 联系技术支持团队

---

**文档版本**：v1.1  
**最后更新**：2024-10-31  
**维护者**：Felix