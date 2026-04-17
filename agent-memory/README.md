# Agent Memory 实践项目

基于 [智谱AI Coding Plan 记忆机制](https://docs.bigmodel.cn/cn/coding-plan/learning-resources/memory-mechanism) 的实践。

## 目录结构

```
agent-memory/
├── project.md                 # 项目级记忆 - 全局共识
├── organization/              # 组织级记忆 - 最高优先级
│   └── system.md              # 公司统一规范
├── rules/                     # 专项规则 - 按需加载
│   ├── code-style.md          # 代码风格
│   ├── testing.md             # 测试约定
│   ├── api-design.md          # API 设计规范
│   ├── security.md            # 安全要求
│   └── frontend/              # 按路径限定范围
│       └── react.md           # React 专项规范
├── local/                     # 本地级记忆 - 不进 Git
│   └── developer.local.md     # 个人本地配置
└── agents/                    # 子代理/角色级记忆
    ├── test-agent.md          # 测试代理
    ├── refactor-agent.md      # 重构代理
    └── docs-agent.md          # 文档代理
```

## 记忆层级与优先级

| 优先级 | 层级 | 文件 | 特点 |
|--------|------|------|------|
| 最高 | 组织级 | `organization/system.md` | 全公司统一，不可绕过 |
| 高 | 项目级 | `project.md` | 团队共享，版本控制 |
| 中 | 专项规则 | `rules/*.md` | 按主题拆分，按需加载 |
| 低 | 用户级 | 用户目录下 | 个人偏好 |
| 最低 | 本地级 | `local/*.md` | 不进 Git |
| 独立 | 角色级 | `agents/*.md` | 各 Agent 独立维护 |

## 核心原则

1. **分层管理** — 谁负责、谁共享、谁生效
2. **模块化** — 每个规则文件只关注一个主题
3. **按需加载** — 处理测试文件时，不加载前端规范
4. **具体可验证** — "2 空格缩进" 而非 "保持代码整洁"
5. **主文件 ≤ 200 行** — 详细规则拆分到 rules/ 目录
6. **共享与个人分离** — 项目规则进 Git，个人配置不进 Git

## 记忆更新流程

```
任务开始
  ↓
1. 记忆检索 — 加载项目记忆 + 相关专项规则
  ↓
2. 上下文构建 — 拼接为完整上下文
  ↓
3. 执行任务
  ↓
4. 记忆更新 — 决定是否写入新记忆
   ├── 新的项目规则 → rules/*.md
   ├── 新的调试经验 → 学习型记忆
   └── 用户偏好纠正 → 用户级记忆
```
