# React 前端专项规范

> 仅在处理 `src/components/` 和 `src/pages/` 下的文件时加载。

## 组件结构

```tsx
// 1. 导入
import { useState } from 'react';

// 2. 类型定义
interface UserProfileProps {
  userId: string;
}

// 3. 组件定义
export const UserProfile: React.FC<UserProfileProps> = ({ userId }) => {
  // 3a. State
  // 3b. Effects
  // 3c. Handlers
  // 3d. Render
  return <div>...</div>;
};
```

## 性能要求

- 列表渲染必须提供唯一 `key`
- 超过 100 条的列表使用虚拟滚动
- 图片必须使用懒加载
- 大组件使用 `React.lazy` + `Suspense` 代码分割

## 状态管理

- 局部状态: `useState` / `useReducer`
- 跨组件状态: Context 或状态管理库
- 服务端状态: 使用 React Query 或 SWR
- 表单状态: 使用 React Hook Form
