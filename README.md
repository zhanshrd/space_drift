# Space Drift 🚀✨

太空冥想飞行体验 —— 穿越瑰丽的星海、星云和行星环系，感受宇宙的宁静与壮美。

## 在线预览

纯静态版（双击 `static-space/index.html` 即可运行，无需服务器）。

## 两个版本

### 1. React R3F 版（`src/`）

基于 React + Three.js (R3F) 构建的完整交互式太空飞行游戏，包含：

- 🪐 程序化生成的行星（岩石/气态/海洋三种类型，1024×512 高精度纹理）
- 💫 行星星环系统（带弧形尾迹的粒子环绕行星运行）
- 🌟 恒星背景 + 银河带（闪烁动画）
- ☁️ 星云粒子团（高斯分布，呼吸动效）
- ✨ 太空尘埃
- 🔮 中心光球（飘带拖尾 + 左右摆动）
- 🎨 Bloom 后处理 + 色差特效
- 🧘 禅意状态系统

**技术栈：** React 18 · Three.js · @react-three/fiber · @react-three/drei · Tailwind CSS · TypeScript · Vite

```bash
pnpm install
pnpm dev
```

### 2. 纯 JS 静态版（`static-space/`）

从 React 版本完整移植的纯 JavaScript 版本，零依赖零构建，双击 HTML 即可运行。

- 所有 Three.js 和后处理依赖通过 esbuild 打包为单个 `bundle.js`
- 无需 Node.js、无需服务器、无需网络
- 视觉效果与 React 版完全一致

**技术栈：** Three.js（打包内联）· 原生 JavaScript

## 项目结构

```
├── src/                          # React R3F 版本
│   ├── components/canvas/        # 3D 场景组件
│   │   ├── Environment.tsx       # 行星 + 星环系统
│   │   ├── FloatingLight.tsx     # 中心光球
│   │   ├── Scene.tsx             # 主场景
│   │   ├── StarField.tsx         # 恒星 + 银河
│   │   └── SpaceDust.tsx         # 太空尘埃
│   ├── components/ui/            # UI 组件
│   ├── hooks/                    # 游戏状态 Hooks
│   ├── utils/                    # 常量、颜色工具
│   └── types/                    # TypeScript 类型
├── static-space/                 # 纯 JS 静态版
│   ├── index.html                # 入口页面
│   └── bundle.js                 # 打包后的全部依赖 + 业务代码
├── docs/                         # 设计文档
└── package.json
```

## 许可证

MIT
