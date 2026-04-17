# 测试代理记忆

> 仅供测试专用 Agent 使用，不与其他 Agent 共享。

## 测试环境

- 测试框架: Vitest + React Testing Library
- E2E 测试: Playwright
- 测试数据库: 使用 Docker 临时实例

## 断言风格

```typescript
// 推荐: 使用描述性断言
expect(result).toBe(expected);
expect(array).toContainEqual({ id: 1 });
expect(() => fn()).toThrow(/error message/);
```

## CI 特性

- CI 环境: GitHub Actions
- 测试超时: 单个用例 30 秒
- 并行执行: 4 个 worker
- 失败时自动重试 1 次

## 专用命令

- 运行单元测试: `pnpm test:unit`
- 运行集成测试: `pnpm test:integration`
- 运行 E2E 测试: `pnpm test:e2e`
- 查看覆盖率: `pnpm test:coverage`
