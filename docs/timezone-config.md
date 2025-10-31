# 时区配置说明

## 📅 当前时间设置

TRAE Memory 默认使用**北京时间 (Asia/Shanghai, UTC+8)** 作为系统时区。

## ⚙️ 配置方法

### 1. 环境变量配置

在启动服务时设置时区：

```bash
# 使用北京时间（默认）
export TIMEZONE=Asia/Shanghai
npm run start:auto

# 使用其他时区
export TIMEZONE=America/New_York  # 纽约时间
export TIMEZONE=Europe/London     # 伦敦时间
export TIMEZONE=Asia/Tokyo        # 东京时间
```

### 2. 在 TRAE IDE 配置中设置

```json
{
  "mcpServers": {
    "trae-memory-auto": {
      "command": "node",
      "args": ["/path/to/trae-memory/index-auto.js"],
      "cwd": "/path/to/trae-memory",
      "env": {
        "NODE_ENV": "production",
        "AUTO_RECORD": "true",
        "TIMEZONE": "Asia/Shanghai"
      }
    }
  }
}
```

### 3. 在代码中使用时区工具

```javascript
const { getCurrentTime, getBeijingTime, formatTime } = require('./config/timezone');

// 获取当前配置时区的时间
const currentTime = getCurrentTime();
console.log(currentTime); // 2025-10-31T14:51:00+08:00

// 强制获取北京时间
const beijingTime = getBeijingTime();
console.log(beijingTime); // 2025-10-31T14:51:00+08:00

// 格式化时间为可读格式
const readable = formatTime(new Date());
console.log(readable); // 2025/10/31 14:51:00
```

## 🕐 时间格式说明

### ISO 格式（推荐）
- **UTC 时间**: `2025-10-31T06:51:00Z`
- **北京时间**: `2025-10-31T14:51:00+08:00`

### 可读格式
- **中文格式**: `2025/10/31 14:51:00`
- **相对时间**: `2小时前`、`昨天`、`3天前`

## 🔧 常见时区列表

| 地区 | 时区标识 | UTC偏移 |
|------|----------|---------|
| 北京 | Asia/Shanghai | +08:00 |
| 东京 | Asia/Tokyo | +09:00 |
| 首尔 | Asia/Seoul | +09:00 |
| 新加坡 | Asia/Singapore | +08:00 |
| 香港 | Asia/Hong_Kong | +08:00 |
| 纽约 | America/New_York | -05:00/-04:00 |
| 洛杉矶 | America/Los_Angeles | -08:00/-07:00 |
| 伦敦 | Europe/London | +00:00/+01:00 |
| 巴黎 | Europe/Paris | +01:00/+02:00 |

## 📝 更新现有代码

如果需要将现有代码中的 UTC 时间改为北京时间，可以按以下方式修改：

### 原代码
```javascript
timestamp: new Date().toISOString()  // UTC时间
```

### 修改后
```javascript
const { getCurrentTime } = require('./config/timezone');
timestamp: getCurrentTime()  // 配置的时区时间
```

## 🔍 检查当前时间设置

运行以下命令检查当前时间配置：

```bash
node -e "
const { getCurrentTime, getBeijingTime, TIMEZONE } = require('./config/timezone');
console.log('配置时区:', TIMEZONE);
console.log('当前时间:', getCurrentTime());
console.log('北京时间:', getBeijingTime());
console.log('系统时区:', Intl.DateTimeFormat().resolvedOptions().timeZone);
"
```

## ⚠️ 注意事项

1. **数据一致性**: 更改时区配置后，建议清空现有数据或进行数据迁移
2. **团队协作**: 团队成员应使用相同的时区配置
3. **日志分析**: 分析日志时注意时区差异
4. **备份恢复**: 备份和恢复数据时保持时区一致性

## 🚀 快速修复当前时间问题

如果发现文档中的时间不正确，可以运行以下脚本进行批量更新：

```bash
# 更新文档中的示例时间
npm run fix-timestamps
```

或手动更新特定文件中的时间戳。