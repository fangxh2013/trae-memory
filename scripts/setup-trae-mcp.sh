#!/bin/bash

# TRAE Memory MCP 自动配置脚本
echo "🔧 正在配置 TRAE Memory MCP 设置..."

# 创建 TRAE 配置目录
mkdir -p ~/.config/trae

# 获取当前项目路径
PROJECT_PATH="$(cd "$(dirname "$0")/.." && pwd)"

# 创建 MCP 配置文件
cat > ~/.config/trae/mcp_settings.json << EOF
{
  "mcpServers": {
    "trae-memory-auto": {
      "command": "node",
      "args": ["$PROJECT_PATH/src/servers/auto.js"],
      "cwd": "$PROJECT_PATH",
      "env": {
        "NODE_ENV": "production",
        "AUTO_RECORD": "true",
        "CONTEXT_THRESHOLD": "0.8",
        "TOKEN_ESTIMATION": "true"
      }
    }
  }
}
EOF

echo "✅ TRAE MCP 配置已创建: ~/.config/trae/mcp_settings.json"
echo "📁 项目路径: $PROJECT_PATH"
echo ""
echo "🔄 请重启 TRAE IDE 以加载新的 MCP 配置"
echo ""
echo "📝 配置内容:"
cat ~/.config/trae/mcp_settings.json