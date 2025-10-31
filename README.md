# TRAE Memory Pro

> 🧠 智能记忆系统，解决 AI 对话中的"失忆"问题

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)](https://nodejs.org/)
[![MCP Compatible](https://img.shields.io/badge/MCP-Compatible-blue.svg)](https://modelcontextprotocol.io/)

TRAE Memory Pro 是一个基于 Model Context Protocol (MCP) 的智能记忆管理系统，专为 TRAE AI IDE 设计。它能够自动记录、管理和恢复 AI 对话历史，确保开发过程中的上下文连续性。

## ✨ 核心功能

- 🤖 **自动输入监听** - 自动记录 TRAE Builder 窗口输入
- 🧠 **智能记忆恢复** - Context 重置后自动恢复历史对话  
- ⚡ **Context 管理** - 智能检测和预警 Token 使用情况
- 📋 **任务状态跟踪** - 自动管理开发任务的完成状态
- 🔌 **深度集成** - 与 TRAE IDE 无缝集成
- 🔐 **隐私保护** - 完全本地化存储，无云服务依赖

## 🎯 解决的问题

✅ **自动记录 TRAE Builder 窗口输入** - 无需手动操作  
✅ **自动获取历史输入避免"失忆"** - 智能恢复机制  
✅ **自动检测 Context 过期并恢复记忆** - 主动管理上下文生命周期

## 🚀 快速开始

```bash
# 克隆项目
git clone https://github.com/your-username/trae-memory.git
cd trae-memory

# 安装依赖
npm install

# 启动服务
npm start                    # 基础版本
npm run start:enhanced       # 增强版本（推荐开发者）
npm run start:auto           # 自动化版本（推荐）

# 运行功能演示
npm run demo:integration
```

## 📖 文档

- [📋 用户指南](./docs/user-guide.md) - 详细使用说明
- [🔧 开发者指南](./docs/developer-guide.md) - 开发和扩展
- [📚 API 参考](./docs/api-reference.md) - 完整的 API 文档
- [🤝 贡献指南](./CONTRIBUTING.md) - 如何参与贡献
- [📝 变更日志](./CHANGELOG.md) - 版本历史

## 🤝 贡献

欢迎贡献代码！请查看 [贡献指南](./CONTRIBUTING.md)。

## 📄 许可证

[MIT License](./LICENSE)

⸻

🧩 一、功能目标：让 TRAE 拥有“个人记忆”

这个 MCP 的作用是：

让模型（在 TRAE 中运行的 auto）可以通过 MCP 读写一份持久的对话历史与用户设定，从而“记住”你是谁、之前做了什么。

⸻

🔧 核心功能

功能	描述
🧠 记录对话	保存用户发给模型的消息、模型回复
📂 获取历史	模型可读取、总结历史内容
⚙️ 用户设定	允许保存和读取 key-value 形式的偏好（如语言、风格等）
💾 持久化	数据存储在本地 JSON 文件中
🔐 权限控制	只读写指定路径的配置文件，不越界


⸻

🏗️ 二、项目结构

memory-mcp/
├── package.json
├── index.js
├── data/
│   ├── history.json
│   └── settings.json


⸻

💻 三、完整 Node.js MCP 实现

⚠️ 运行前请确保安装 Node.js ≥ 18
安装 SDK：

npm init -y
npm install @modelcontextprotocol/sdk



然后创建 index.js：

import fs from "fs";
import path from "path";
import { startServer, Tool } from "@modelcontextprotocol/sdk/server.js";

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

// ------------------ 工具定义 ------------------

// 1️⃣ 记录对话
const logConversationTool = new Tool({
  name: "log_conversation",
  description: "记录一次对话（用户消息与模型回复）",
  inputSchema: {
    type: "object",
    properties: {
      user: { type: "string", description: "用户输入" },
      assistant: { type: "string", description: "模型回复" },
    },
    required: ["user", "assistant"],
  },
  async execute({ user, assistant }) {
    const history = readJSON(historyFile, []);
    history.push({
      timestamp: new Date().toISOString(),
      user,
      assistant,
    });
    writeJSON(historyFile, history);
    return { message: "已记录对话", count: history.length };
  },
});

// 2️⃣ 读取历史
const getHistoryTool = new Tool({
  name: "get_history",
  description: "读取最近的对话记录",
  inputSchema: {
    type: "object",
    properties: {
      limit: { type: "number", description: "读取条数", default: 5 },
    },
  },
  async execute({ limit = 5 }) {
    const history = readJSON(historyFile, []);
    const slice = history.slice(-limit);
    return { count: slice.length, data: slice };
  },
});

// 3️⃣ 保存用户设定
const saveSettingTool = new Tool({
  name: "save_setting",
  description: "保存用户设定（如语言、风格）",
  inputSchema: {
    type: "object",
    properties: {
      key: { type: "string" },
      value: { type: "string" },
    },
    required: ["key", "value"],
  },
  async execute({ key, value }) {
    const settings = readJSON(settingsFile, {});
    settings[key] = value;
    writeJSON(settingsFile, settings);
    return { message: `已保存设定 ${key}=${value}` };
  },
});

// 4️⃣ 读取用户设定
const getSettingTool = new Tool({
  name: "get_setting",
  description: "读取指定用户设定",
  inputSchema: {
    type: "object",
    properties: {
      key: { type: "string" },
    },
    required: ["key"],
  },
  async execute({ key }) {
    const settings = readJSON(settingsFile, {});
    return { key, value: settings[key] ?? null };
  },
});

// ------------------ 启动 MCP ------------------

startServer({
  name: "memory-mcp",
  version: "1.0.0",
  description: "记录对话历史与用户设定的 MCP",
  tools: [logConversationTool, getHistoryTool, saveSettingTool, getSettingTool],
});


⸻

🧪 四、运行与测试

在命令行运行：

node index.js

终端会显示 MCP 启动成功。

⸻

⚙️ 五、在 Trae IDE 中加载
	1.	打开 Trae Desktop → MCP 管理器
	2.	点击「添加 Provider」
	3.	名称填写：memory-mcp
	4.	路径填写：node /完整路径/memory-mcp/index.js
	5.	启动 Trae，AI 工具就能调用这个 MCP。

你可以直接在对话中输入：

“使用 memory-mcp 保存我的设定，语言为中文。”

或

“帮我看看我过去的 3 条对话记录。”

⸻

🔮 六、扩展方向

功能	思路
🕐 自动限流	历史记录超过 N 条时自动截断
🗃️ SQLite 存储	改用 sqlite3 存储对话更稳定
🔍 语义检索	加入 embedding（如 OpenAI Embedding API）做记忆召回
🧑‍💻 用户配置界面	提供 web UI 查看和清理历史
☁️ 云同步	将 data/ 目录同步到云端（Dropbox / GDrive）


⸻

✅ 总结

特点	说明
🧠 为 Trae 提供“记忆”能力	模型可访问历史上下文与用户偏好
🧩 纯 MCP 实现	无需部署模型，无 API key
💾 可本地存储	历史与设定均在本机保存

