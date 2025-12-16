# view-ai-study

> AI 素养课程学习与赛事平台

## 🎯 项目简介

view-ai-study 是一个基于 Vue3 + Vite + TypeScript 的前端项目

## ⚡ 技术栈

- **核心框架**: Vue 3.5+ (Composition API + `<script setup>`)
- **构建工具**: Vite 7.x
- **开发语言**: TypeScript 5.x
- **状态管理**: Pinia 2.x
- **路由**: Vue Router 4.x
- **UI 组件库**: Element Plus
- **HTTP 客户端**: Axios
- **CSS 预处理器**: SCSS
- **代码规范**: Prettier + ESLint (基础规则)

## 📦 快速开始

### 环境要求

- Node.js >= 20.x
- pnpm >= 8.x

### 安装依赖

```bash
pnpm install
```

### 开发模式

```bash
pnpm dev
```

项目将自动在浏览器中打开 `http://localhost:5678`

### 生产构建

```bash
pnpm build
```

### 预览生产构建

```bash
pnpm preview
```

## 📝 脚本命令

```bash
# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 预览生产构建
pnpm preview

# 代码检查
pnpm lint

# 代码检查并自动修复
pnpm lint:fix

# 代码格式化
pnpm format
```

## 📁 项目结构

```
view-ai-study/
├── public/                  # 静态资源
├── src/
│   ├── api/                # API 接口
│   │   ├── modules/       # 业务模块 API
│   │   ├── request.ts     # Axios 封装
│   │   └── index.ts       # 统一导出
│   ├── assets/             # 资源文件
│   │   └── styles/        # 全局样式
│   ├── components/         # 组件
│   │   ├── common/        # 通用组件
│   │   └── business/      # 业务组件
│   ├── composables/        # 组合式函数
│   ├── layouts/            # 布局组件
│   ├── router/             # 路由配置
│   ├── stores/             # 状态管理
│   ├── types/              # 类型定义
│   ├── utils/              # 工具函数
│   ├── views/              # 页面组件
│   ├── App.vue             # 根组件
│   ├── main.ts             # 入口文件
│   └── env.d.ts            # 环境变量类型
├── .editorconfig           # 编辑器配置
├── .env.development        # 开发环境变量
├── .env.production         # 生产环境变量
├── .eslintrc.cjs           # ESLint 配置
├── .prettierrc             # Prettier 配置
├── package.json            # 项目配置
├── tsconfig.json           # TypeScript 配置
└── vite.config.ts          # Vite 配置
```

## 🔧 开发规范

### 代码风格

项目使用 Prettier 进行代码格式化，保存时自动格式化（需安装 VSCode Prettier 插件）。

**配置要点**：

- 使用单引号
- 有分号
- 一行最多 100 字符
- 2 空格缩进

### 组件编写

推荐使用 Composition API + `<script setup>` 语法：

```vue
<template>
  <div class="my-component">
    {{ message }}
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const message = ref('Hello World');
</script>

<style scoped lang="scss">
.my-component {
  color: var(--color-primary);
}
</style>
```

### 命名规范

- **组件文件**: PascalCase (如 `UserProfile.vue`)
- **工具函数**: camelCase (如 `formatDate.ts`)
- **样式类名**: kebab-case (如 `.user-profile`)
- **常量**: UPPER_SNAKE_CASE (如 `API_BASE_URL`)

### Git 提交规范

```bash
feat: 新功能
fix: 修复 bug
docs: 文档更新
style: 样式调整
refactor: 代码重构
test: 测试相关
```

## 🚀 功能特性

- ✅ **Vue 3 + TypeScript**: 完整的类型支持
- ✅ **自动导入**: Element Plus 组件和 Vue API 自动导入
- ✅ **路径别名**: 使用 `@/` 代替 `./src/`
- ✅ **状态管理**: Pinia 轻量级状态管理
- ✅ **网络请求**: Axios 拦截器和错误处理
- ✅ **环境变量**: 开发/生产环境配置分离
- ✅ **代码规范**: Prettier + ESLint 基础规则
- ✅ **构建优化**: 代码分割和压缩
- ✅ **多主题系统**: 基于 CSS 变量的主题切换方案

## 🎨 主题系统

项目支持多主题配置，可通过不同命令启动不同主题的开发环境或构建不同主题的生产包。

### 主题命令

```bash
# 开发环境 - 默认主题（蓝色）
pnpm dev

# 开发环境 - 绿色主题
pnpm dev:green

# 生产构建 - 默认主题
pnpm build

# 生产构建 - 绿色主题
pnpm build:green
```

### 主题配置

主题配置位于 `src/themes/index.ts`，包含以下两部分：

#### 1. 基础主题色

```typescript
export const themes = {
  default: {
    colors: {
      primary: '#409eff', // 主色
      success: '#67c23a', // 成功色
      warning: '#e6a23c', // 警告色
      danger: '#f56c6c', // 危险色
      info: '#909399', // 信息色
    },
  },
  green: {
    colors: {
      primary: '#10b981', // 主色
      success: '#34d399', // 成功色
      warning: '#fbbf24', // 警告色
      danger: '#ef4444', // 危险色
      info: '#6b7280', // 信息色
    },
  },
};
```

#### 2. 阶梯色系统

每个主题包含 11 级文字颜色和背景颜色，从浅到深：

- `50` - 最浅
- `100`, `200`, `300`, `400` - 较浅
- `500` - 中等（标准灰度）
- `600`, `700`, `800` - 较深
- `900` - 最深
- `950` - 极深

### 使用方式

#### 在 CSS/SCSS 中使用

```scss
// 基础主题色
.header {
  color: var(--color-primary); // 主色
  background: var(--color-success); // 成功色
}

// 阶梯色 - 文字
.title {
  color: var(--text-900); // 深色文字
}

.subtitle {
  color: var(--text-600); // 中等文字
}

.description {
  color: var(--text-400); // 浅色文字
}

// 阶梯色 - 背景
.card {
  background: var(--bg-50); // 浅色背景
  border: 1px solid var(--bg-200); // 稍深边框
}

.sidebar {
  background: var(--bg-900); // 深色背景
}
```

#### 在 Vue 模板中使用

```vue
<template>
  <div class="container">
    <!-- 使用主题色 -->
    <el-button type="primary">主色按钮</el-button>

    <!-- 使用阶梯色 -->
    <h1 style="color: var(--text-900)">深色标题</h1>
    <p style="color: var(--text-600)">正文内容</p>
    <div style="background: var(--bg-100)">浅色卡片</div>
  </div>
</template>
```

### 阶梯色使用建议

| 级别         | 变量名       | 推荐用途           |
| ------------ | ------------ | ------------------ |
| **文字颜色** |              |                    |
| 900-950      | `--text-900` | 主标题、重要文字   |
| 700-800      | `--text-700` | 次级标题           |
| 500-600      | `--text-600` | 正文内容、标准文字 |
| 300-400      | `--text-400` | 辅助说明、次要信息 |
| 50-200       | `--text-200` | 禁用状态、占位符   |
| **背景颜色** |              |                    |
| 900-950      | `--bg-900`   | 深色背景、侧边栏   |
| 700-800      | `--bg-800`   | 深色卡片           |
| 500-600      | `--bg-500`   | 中性背景           |
| 100-300      | `--bg-100`   | 浅色卡片、区块背景 |
| 50           | `--bg-50`    | 页面背景、极浅背景 |

### 添加新主题

#### 1. 更新主题配置

在 `src/themes/index.ts` 中添加新主题：

```typescript
purple: {
  name: '紫色主题',
  colors: {
    primary: '#722ed1',
    success: '#52c41a',
    warning: '#fa8c16',
    danger: '#f5222d',
    info: '#8c8c8c',
  },
  gradients: {
    text: { /* 11 级文字颜色 */ },
    bg: { /* 11 级背景颜色 */ },
  },
},
```

#### 2. 创建环境配置文件

- `.env.development.purple` - 开发环境
- `.env.production.purple` - 生产环境

内容：

```env
VITE_APP_TITLE=人工智能数字学习平台
VITE_APP_BASE_API=https://xk.epubedu.com
VITE_APP_PORT=5678
VITE_THEME=purple
```

#### 3. 添加命令到 package.json

```json
{
  "scripts": {
    "dev:purple": "vite --mode development.purple",
    "build:purple": "vue-tsc -b && vite build --mode production.purple"
  }
}
```

### 主题系统技术特点

- ✅ **构建时确定** - 主题在构建时确定，无运行时开销
- ✅ **类型安全** - 完整的 TypeScript 类型支持
- ✅ **零侵入** - 使用 CSS 变量，不影响现有代码
- ✅ **Element Plus 兼容** - 自动同步 Element Plus 主题色
- ✅ **易于扩展** - 添加新主题只需修改配置文件
- ✅ **包体积优化** - 每个构建只包含一个主题配置

### 主题切换原理

1. **环境变量注入** - 通过 `.env.*.theme` 文件定义 `VITE_THEME` 变量
2. **主题加载** - `main.ts` 启动时调用 `loadTheme()` 函数
3. **CSS 变量应用** - 将主题配置应用到 `:root` 的 CSS 变量
4. **全局生效** - 所有组件通过 CSS 变量使用主题色
