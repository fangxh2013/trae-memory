# 开发者指南

## 🎯 架构概览

TRAE Memory Pro 采用模块化架构，支持多版本并行运行：

```
trae-memory-pro/
├── index.js              # 基础版本
├── index-enhanced.js     # 增强版本
├── index-auto.js         # 自动化版本
├── trae-integration.js   # TRAE IDE 集成
├── demo-integration.js   # 功能演示
├── data/                 # 数据存储
└── docs/                 # 文档
```

## 🔧 核心模块

### 1. MCP 服务器 (index-*.js)

#### 基础版本特性
- 基本的对话记录和检索
- 用户设置管理
- 简单的历史查询

#### 增强版本特性
- 项目上下文感知
- 文件变化跟踪
- 代码片段管理
- 标签和分类系统

#### 自动化版本特性
- 自动输入监听
- Context 生命周期管理
- 智能记忆恢复
- 任务状态跟踪

### 2. TRAE 集成模块 (trae-integration.js)

```javascript
class TraeIntegration extends EventEmitter {
  constructor(options = {}) {
    super();
    this.options = {
      autoRecord: process.env.AUTO_RECORD === 'true',
      contextThreshold: parseFloat(process.env.CONTEXT_THRESHOLD) || 0.8,
      tokenEstimation: process.env.TOKEN_ESTIMATION === 'true',
      ...options
    };
  }

  // 核心方法
  init()                    // 初始化集成
  watchFileSystem()         // 监听文件系统
  checkContextStatus()      // 检查 Context 状态
  simulateBuilderInput()    // 模拟输入（用于测试）
}
```

### 3. 上下文管理器

```javascript
class ContextManager {
  constructor(threshold = 0.8) {
    this.threshold = threshold;
    this.currentUsage = 0;
    this.sessionData = {
      interactions: 0,
      totalTokens: 0,
      startTime: new Date()
    };
  }

  // 核心方法
  checkStatus()             // 检查当前状态
  estimateTokens(text)      // 估算 Token 数量
  shouldTriggerRecovery()   // 判断是否需要恢复
  reset()                   // 重置会话
}
```

### 4. 任务管理器

```javascript
class TaskManager {
  constructor() {
    this.tasks = new Map();
    this.taskHistory = [];
  }

  // 核心方法
  createTask(content, priority = 'medium')
  updateTask(id, updates)
  completeTask(id)
  getTasks(filter = {})
  getTaskStats()
}
```

## 🛠️ 开发环境设置

### 1. 克隆和安装
```bash
git clone https://github.com/your-username/trae-memory-pro.git
cd trae-memory-pro
npm install
```

### 2. 开发模式
```bash
# 启动开发服务器（自动重启）
npm run dev:auto

# 启动基础版本开发
npm run dev

# 启动增强版本开发
npm run dev:enhanced
```

### 3. 调试配置
```bash
# 启用详细日志
DEBUG=trae-memory npm run dev:auto

# 启用 Node.js 调试器
node --inspect index-auto.js
```

## 🔌 扩展开发

### 1. 添加新的 MCP 工具

```javascript
// 在 index-auto.js 中添加
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    // 现有工具...
    {
      name: "your_new_tool",
      description: "工具描述",
      inputSchema: {
        type: "object",
        properties: {
          param1: { type: "string", description: "参数1" },
          param2: { type: "number", description: "参数2" }
        },
        required: ["param1"]
      }
    }
  ]
}));

// 添加工具处理器
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  switch (name) {
    case "your_new_tool":
      return await handleYourNewTool(args);
    // 其他工具...
  }
});

async function handleYourNewTool(args) {
  // 实现你的工具逻辑
  return {
    content: [
      {
        type: "text",
        text: "工具执行结果"
      }
    ]
  };
}
```

### 2. 扩展事件监听

```javascript
// 在 trae-integration.js 中扩展
class CustomTraeIntegration extends TraeIntegration {
  constructor(options) {
    super(options);
    this.setupCustomListeners();
  }

  setupCustomListeners() {
    // 监听自定义事件
    this.on('customEvent', this.handleCustomEvent.bind(this));
  }

  handleCustomEvent(data) {
    // 处理自定义事件
    console.log('Custom event received:', data);
  }

  // 添加新的监听方法
  watchCustomResource() {
    // 实现自定义资源监听
  }
}
```

### 3. 自定义数据存储

```javascript
// 创建自定义存储适配器
class CustomStorageAdapter {
  constructor(options) {
    this.options = options;
  }

  async save(key, data) {
    // 实现保存逻辑
  }

  async load(key) {
    // 实现加载逻辑
  }

  async delete(key) {
    // 实现删除逻辑
  }
}

// 在主服务中使用
const storage = new CustomStorageAdapter({
  type: 'database', // 或 'redis', 'file' 等
  connection: 'your-connection-string'
});
```

## 🧪 测试

### 1. 单元测试
```bash
# 运行所有测试
npm test

# 运行特定测试
npm test -- --grep "ContextManager"

# 生成覆盖率报告
npm run test:coverage
```

### 2. 集成测试
```bash
# 运行集成演示
npm run demo:integration

# 测试 MCP 工具
node test/mcp-tools-test.js
```

### 3. 性能测试
```bash
# 压力测试
npm run test:stress

# 内存泄漏检测
npm run test:memory
```

## 📊 监控和日志

### 1. 日志配置
```javascript
// 在环境变量中设置
DEBUG=trae-memory:*          // 所有日志
DEBUG=trae-memory:context    // 只显示 Context 相关
DEBUG=trae-memory:tasks      // 只显示任务相关
```

### 2. 性能监控
```javascript
// 添加性能监控
const performanceMonitor = {
  startTime: Date.now(),
  
  logPerformance(operation, duration) {
    console.log(`[PERF] ${operation}: ${duration}ms`);
  },
  
  measureAsync(operation, fn) {
    const start = Date.now();
    return fn().finally(() => {
      this.logPerformance(operation, Date.now() - start);
    });
  }
};
```

### 3. 健康检查
```javascript
// 添加健康检查端点
app.get('/health', (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: require('./package.json').version
  };
  
  res.json(health);
});
```

## 🔒 安全考虑

### 1. 数据安全
- 敏感信息过滤
- 数据加密存储
- 访问权限控制

### 2. 输入验证
```javascript
function validateInput(input) {
  // 检查输入长度
  if (input.length > MAX_INPUT_LENGTH) {
    throw new Error('Input too long');
  }
  
  // 过滤敏感信息
  const filtered = input.replace(SENSITIVE_PATTERN, '[REDACTED]');
  
  return filtered;
}
```

### 3. 错误处理
```javascript
// 全局错误处理
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  // 优雅关闭
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
```

## 📦 构建和部署

### 1. 构建脚本
```bash
# 构建生产版本
npm run build

# 打包分发
npm run package

# 生成文档
npm run docs:generate
```

### 2. Docker 部署
```dockerfile
FROM node:16-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
EXPOSE 3000

CMD ["npm", "run", "start:auto"]
```

### 3. 环境配置
```bash
# 生产环境变量
NODE_ENV=production
AUTO_RECORD=true
CONTEXT_THRESHOLD=0.8
LOG_LEVEL=info
```

## 🤝 贡献指南

### 1. 代码规范
- 使用 ESLint 和 Prettier
- 遵循 JavaScript Standard Style
- 添加适当的注释和文档

### 2. 提交规范
```bash
# 提交格式
type(scope): description

# 示例
feat(context): add automatic context recovery
fix(storage): resolve data corruption issue
docs(readme): update installation instructions
```

### 3. Pull Request 流程
1. Fork 项目
2. 创建功能分支
3. 编写测试
4. 提交代码
5. 创建 Pull Request

## 📚 API 参考

详细的 API 文档请参考 [API Reference](./api-reference.md)。