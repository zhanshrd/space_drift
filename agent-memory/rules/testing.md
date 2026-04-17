# 测试约定

> 适用于所有测试相关文件。

## 基本规则

- 测试文件放在与源文件同级的 `__tests__/` 目录下
- 测试文件命名: `[filename].test.ts` 或 `[filename].spec.ts`
- 每个测试用例必须包含三个阶段: Arrange → Act → Assert
- 测试描述使用中文或清晰的英文句子

## 覆盖要求

- 工具函数: 覆盖率 ≥ 90%
- 业务逻辑: 覆盖率 ≥ 80%
- UI 组件: 覆盖率 ≥ 60%（重点测试交互逻辑）

## 运行规则

- 修改代码后必须运行: `pnpm test -- --related`
- 提交前运行全量测试: `pnpm test`
- 禁止跳过测试: 不使用 `xit`、`test.skip`

## Mock 规则

- 外部 API 调用必须 mock
- 数据库操作必须 mock
- 文件系统操作必须 mock
- 不 mock 内部工具函数
