# 项目记忆 - Project Memory

> 这是团队共享的项目上下文，是 Coding Agent 最核心的记忆层。
> 由版本控制管理，所有协作者共享。

## 项目概述

- **项目名称**: [填写项目名称]
- **项目描述**: [一句话描述项目目标]
- **技术栈**: [如 React + TypeScript + Node.js]
- **包管理器**: [如 pnpm / npm / yarn]

## 目录结构约定

```
src/
├── api/handlers/      # API 路由处理
├── components/        # UI 组件
├── hooks/             # 自定义 Hooks
├── services/          # 业务逻辑
├── utils/             # 工具函数
└── types/             # TypeScript 类型定义
```

## 构建与测试命令

- **安装依赖**: `pnpm install`
- **启动开发**: `pnpm dev`
- **运行测试**: `pnpm test`
- **构建生产**: `pnpm build`
- **代码检查**: `pnpm lint`

## 命名约定

- 文件名使用 kebab-case: `user-profile.tsx`
- 组件使用 PascalCase: `UserProfile`
- 函数使用 camelCase: `getUserInfo()`
- 常量使用 UPPER_SNAKE_CASE: `MAX_RETRY_COUNT`
- CSS 类名使用 BEM: `.block__element--modifier`

## 全局规则

- 修改业务逻辑后必须运行 `pnpm test`
- 所有新增 TypeScript 文件使用 2 空格缩进
- 组件不超过 300 行，超过则拆分为 hooks 或子组件
- API handler 统一放在 `src/api/handlers/`
- 提交信息使用 Conventional Commits 格式
