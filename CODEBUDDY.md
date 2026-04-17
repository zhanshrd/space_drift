# CODEBUDDY.md - 项目记忆

> 整合自 agent-memory/ 目录，遵循智谱AI Coding Plan 记忆机制最佳实践。
> 本文件由团队共享，通过版本控制管理。

---

## Commands

```bash
pnpm install          # 安装依赖
pnpm dev              # 启动开发服务器
pnpm test             # 运行全量测试
pnpm test -- --related # 运行与修改文件相关的测试
pnpm test:unit        # 单元测试
pnpm test:integration  # 集成测试
pnpm test:e2e         # E2E 测试
pnpm test:coverage    # 覆盖率报告
pnpm build            # 构建生产版本
pnpm lint             # 代码检查
pnpm audit            # 依赖安全审计
```

## Architecture

```
src/
├── api/
│   ├── handlers/       # API 路由处理函数
│   ├── middleware/     # 中间件
│   ├── schemas/        # 请求/响应 Schema（Zod）
│   └── types/          # API 类型定义
├── components/        # UI 组件（React 函数组件）
├── hooks/             # 自定义 Hooks
├── pages/             # 页面组件
├── services/          # 业务逻辑层（不依赖具体框架）
├── utils/             # 纯工具函数（零依赖）
└── types/             # TypeScript 类型定义
```

## Code Style

- 2 空格缩进，单引号，无分号
- `const` 优先，禁止 `var`
- 文件名: kebab-case (`user-profile.tsx`)
- 组件名: PascalCase (`UserProfile`)
- 函数名: camelCase (`getUserInfo()`)
- 常量名: UPPER_SNAKE_CASE (`MAX_RETRY_COUNT`)
- CSS: BEM 或 Tailwind，禁止内联样式

### React

- 函数组件 + React.FC，不用 class 组件
- Props 必须定义 TypeScript 接口
- 组件结构: 导入 → 类型 → State → Effects → Handlers → Render
- 组件不超过 300 行，超过则拆分

### API

- RESTful 风格，资源名复数
- 所有接口必须有参数校验（Zod）和 TypeScript 类型
- 成功: `{ "code": 0, "data": {}, "message": "success" }`
- 错误: `{ "code": "ERROR_CODE", "message": "描述", "details": {} }`
- 分页上限: `pageSize <= 100`

## Testing

- 测试文件放同目录 `__tests__/`，命名 `[name].test.ts`
- Arrange → Act → Assert 三段式
- 覆盖率: 工具函数 ≥90%，业务 ≥80%，UI ≥60%
- 修改代码后必须 `pnpm test -- --related`
- 提交前 `pnpm test`，禁止 `test.skip`
- Mock: 外部 API、DB、FS 必须mock；内部工具函数不mock

## Security (Organization Level - 最高优先级)

### 绝对禁止

- 硬编码密钥/密码/Token
- 提交 `.env` 到版本控制
- 使用 `eval()` 或 `new Function()`
- SQL 拼接（必须参数化查询）
- 前端调用内部服务地址

### 必须遵守

- 所有外部输入必须校验转义
- 密码 bcrypt 加盐哈希存储
- JWT 有效期 ≤ 24h
- 敏感操作记录审计日志
- 所有 PR 至少 1 位 Reviewer
- DB 迁移需 DBA 审批，安全变更需安全团队审批

### 敏感目录（Agent 禁止读写）

- `/config/production/` — 禁止修改
- `/secrets/` — 禁止读写
- `/migrations/` — 需人工审批

### 依赖约束

- 仅允许 MIT、Apache-2.0、BSD 许可证
- 禁止 GPL 系列
- 新增依赖登记到 `approved-dependencies.json`

## Workflow

- 提交信息: `type(scope): description`（Conventional Commits）
- 分支命名: `feature/JIRA-123-brief-description`
- 版本号: SemVer

## Module Boundaries (for Refactoring)

- `src/api/` 不依赖 UI 层
- `src/services/` 不依赖具体框架
- `src/components/` 不直接调用 API
- `src/utils/` 零业务依赖

## Sub-Agent Roles

| Agent | 记忆文件 | 职责 |
|-------|---------|------|
| 测试 | `agent-memory/agents/test-agent.md` | 测试命令、CI、断言风格 |
| 重构 | `agent-memory/agents/refactor-agent.md` | 模块边界、依赖禁区、迁移策略 |
| 文档 | `agent-memory/agents/docs-agent.md` | 术语表、文档模板、受众风格 |

## Gotchas

- Node 版本: v20.x
- 开发前需启动 Redis + PostgreSQL（见 `.codebuddy.local.md`）
- 函数组件中 useEffect 依赖数组不要遗漏
