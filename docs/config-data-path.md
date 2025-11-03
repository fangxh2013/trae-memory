# 配置数据目录与历史文件路径

默认情况下，服务器会将数据写入进程工作目录下的 `./data/`，历史记录文件为 `./data/history.json`。

你可以通过环境变量进行覆盖，无需修改代码或变更 IDE 的 MCP `cwd`：

- `TRAE_DATA_DIR`（或 `DATA_DIR`）：覆盖数据目录，例如 `/Users/felix/data`
- `TRAE_HISTORY_FILE`（或 `HISTORY_FILE`）：覆盖历史记录文件的完整路径，例如 `/Users/felix/custom/history.json`

示例：

```sh
# 将所有数据文件写入到 /Users/felix/data
export TRAE_DATA_DIR="/Users/felix/data"

# 或者仅自定义 history.json 的完整路径
export TRAE_HISTORY_FILE="/Users/felix/custom/history.json"

./scripts/server.sh start
```

注意事项：
- 若仅设置 `TRAE_HISTORY_FILE`，`files status` 等工具依旧以 `TRAE_DATA_DIR` 对应目录为准进行列表。
- 使用 `scripts/server.sh` 启动会 `cd` 到项目根目录；如需写入到其它目录，请确保先设置好环境变量。
- 若你希望通过 MCP 配置来控制落盘目录，也可将 IDE 的 MCP `cwd` 指向目标路径，此时服务器仍会写入 `./data/history.json`（相对于该 `cwd`）。

