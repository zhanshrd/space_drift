# 组织级记忆 - Organization Memory

> 由 IT/DevOps 统一制定，适用于所有开发者和所有项目。
> 最高优先级，不可随意绕过。

## 安全与合规

- 所有代码必须通过 SAST 静态扫描后才能合并
- 禁止在代码仓库中存储任何敏感信息（密钥、证书、密码）
- 所有 API 接口必须有身份认证和权限校验
- 数据库连接必须使用 TLS 加密

## 代码审查底线

- 所有 PR 至少需要 1 位 Reviewer 审批
- 涉及数据库迁移的变更需要 DBA 审批
- 涉及安全相关的变更需要安全团队审批

## 敏感目录不可读写规则

- `/config/production/` - 生产配置，禁止 Agent 修改
- `/secrets/` - 密钥目录，禁止 Agent 读取或写入
- `/migrations/` - 数据库迁移，需要人工审批

## 依赖和许可证约束

- 仅允许使用 MIT、Apache-2.0、BSD 许可证的依赖
- 禁止使用 GPL 系列许可证的依赖
- 新增依赖必须在 `approved-dependencies.json` 中登记

## 公司级工程规范

- 提交信息格式: `type(scope): description`
- 分支命名: `feature/JIRA-123-brief-description`
- 版本号遵循 SemVer 语义化版本
