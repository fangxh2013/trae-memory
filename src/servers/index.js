import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import fs from "fs";
import path from "path";
import { z } from "zod";
import { getCurrentTime } from "../config/timezone.js";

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

// 1️⃣ 记录对话
mcpServer.registerTool("log_conversation", {
  description: "记录一次对话（用户消息与模型回复）",
  inputSchema: {
    user: z.string().describe("用户输入"),
    assistant: z.string().describe("模型回复"),
  },
}, async ({ user, assistant }) => {
  const history = readJSON(historyFile, []);
  const record = {
    timestamp: getCurrentTime(),
    user,
    assistant,
  };
  history.push(record);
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

// 2️⃣ 读取历史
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

// 3️⃣ 保存用户设定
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

// 4️⃣ 读取用户设定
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
  console.log("TRAE Memory server is running...");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});