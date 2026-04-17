# API 设计规范

> 适用于 `src/api/` 目录下的所有文件。

## 目录结构

```
src/api/
├── handlers/       # 路由处理函数
├── middleware/     # 中间件
├── schemas/        # 请求/响应 Schema
└── types/          # API 类型定义
```

## 设计规则

- RESTful 风格，资源名使用复数形式
- 所有接口必须有请求参数校验（使用 Zod 或 Joi）
- 所有接口必须有 TypeScript 类型定义
- 错误响应统一格式:
  ```json
  { "code": "ERROR_CODE", "message": "错误描述", "details": {} }
  ```
- 成功响应统一格式:
  ```json
  { "code": 0, "data": {}, "message": "success" }
  ```

## 安全要求

- 所有写操作必须验证 CSRF Token
- 敏感接口必须验证用户身份
- 分页参数必须有上限: `pageSize <= 100`
- 禁止在响应中返回密码、Token 等敏感字段
