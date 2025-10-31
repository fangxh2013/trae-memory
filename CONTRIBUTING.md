# 贡献指南

感谢您对 TRAE Memory Pro 的关注！我们欢迎所有形式的贡献。

## 🤝 如何贡献

### 报告问题
- 使用 [GitHub Issues](https://github.com/your-username/trae-memory-pro/issues) 报告 bug
- 提供详细的重现步骤
- 包含系统信息和错误日志

### 功能建议
- 在 Issues 中提出新功能建议
- 详细描述功能需求和使用场景
- 讨论实现方案

### 代码贡献
1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 📝 开发规范

### 代码风格
- 使用 ESLint 和 Prettier
- 遵循 JavaScript Standard Style
- 保持代码简洁和可读性

### 提交信息
使用约定式提交格式：
```
type(scope): description

feat(context): add automatic recovery
fix(storage): resolve data corruption
docs(readme): update installation guide
test(unit): add context manager tests
```

### 测试要求
- 为新功能添加测试
- 确保所有测试通过
- 保持测试覆盖率 > 80%

## 🔧 开发环境

### 设置
```bash
git clone https://github.com/your-username/trae-memory-pro.git
cd trae-memory-pro
npm install
npm run dev:auto
```

### 运行测试
```bash
npm test
npm run test:coverage
```

## 📋 Pull Request 检查清单

- [ ] 代码遵循项目规范
- [ ] 添加了适当的测试
- [ ] 所有测试通过
- [ ] 更新了相关文档
- [ ] 提交信息清晰明确

## 🏷️ 发布流程

1. 更新版本号
2. 更新 CHANGELOG.md
3. 创建 Git 标签
4. 发布到 npm

## 📞 联系方式

- GitHub Issues: 技术问题和 bug 报告
- Email: your-email@example.com
- Discord: 社区讨论

感谢您的贡献！🎉