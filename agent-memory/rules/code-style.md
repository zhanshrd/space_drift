# 代码风格规则

> 适用于所有源代码文件。

## TypeScript / JavaScript

- 使用 2 空格缩进
- 使用单引号
- 语句末尾不加分号
- 使用 `const` 优先，只在需要重赋值时使用 `let`，禁止使用 `var`
- 优先使用箭头函数
- 使用模板字符串替代字符串拼接

## React

- 函数组件优先，不使用 class 组件
- Props 必须定义 TypeScript 接口
- 使用 React.FC 类型标注
- 组件内状态管理使用 useState / useReducer
- 副作用统一使用 useEffect

## CSS

- 优先使用 CSS Modules 或 Tailwind CSS
- 禁止内联样式（除动态计算值外）
- 颜色值统一使用 hex 或 CSS 变量
