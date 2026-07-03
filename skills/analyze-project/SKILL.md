---
name: analyze-project
description: Analyzes current project structure and auto-generates auto-test configuration (.auto-test/config.json). Detects framework, routing config, file structure. Required before using /auto-test. / 分析当前项目结构，自动生成 auto-test 配置文件。检测框架、路由配置、文件结构，输出 .auto-test/config.json。
license: MIT
---

# 项目分析（全局）

## 概述

自动分析当前项目的技术栈、路由结构和文件组织，生成 `.auto-test/config.json` 配置文件，供 `/auto-test` 技能使用。

## 触发条件

- 用户输入 `/analyze-project`
- 首次在新项目中使用 `/auto-test` 时自动提示

## 执行流程

### 第一步：检测项目框架

```bash
# 检查 package.json 中的依赖
cat package.json | grep -E "vue|react|angular|next|nuxt|svelte"
```

判断框架：
- `vue` → Vue 3
- `react` → React
- `angular` → Angular
- `next` → Next.js
- `nuxt` → Nuxt.js

### 第二步：检测语言

```bash
# 检查是否有 tsconfig
ls tsconfig*.json 2>/dev/null && echo "TypeScript" || echo "JavaScript"
```

### 第三步：检测路由配置

根据框架查找路由配置文件：

| 框架 | 路由配置路径 |
| --- | --- |
| Vue 3 | `src/router/routes.ts` 或 `src/router/index.ts` |
| React | `src/routes.tsx` 或 `src/App.tsx` 中的 Route 定义 |
| Next.js | `app/` 或 `pages/` 目录结构 |
| Nuxt.js | `pages/` 目录结构（约定式路由） |

读取路由配置，提取：
- 路由路径（path）
- 路由名称（name）
- 组件文件路径（component）

### 第四步：检测开发服务器

```bash
# 检查 vite.config.ts 中的端口
grep -E "port:" vite.config.ts 2>/dev/null

# 或检查 next.config.js
cat next.config.js 2>/dev/null | grep -E "port|devServer"
```

### 第五步：检测代码质量工具

```bash
# ESLint
ls .eslintrc* eslint.config.* 2>/dev/null

# TypeScript
ls tsconfig*.json 2>/dev/null

# 从 package.json 提取可用脚本
cat package.json | grep -A 20 '"scripts"'
```

### 第六步：分析文件结构

```bash
# 查看 views/pages 目录结构
ls src/views/ 2>/dev/null || ls src/pages/ 2>/dev/null || ls app/ 2>/dev/null

# 查看 components 目录
ls src/components/ 2>/dev/null

# 查看 stores/state 目录
ls src/stores/ 2>/dev/null || ls src/store/ 2>/dev/null

# 查看 api 目录
ls src/api/ 2>/dev/null
```

### 第七步：生成配置文件

将分析结果写入 `.auto-test/config.json`：

```json
{
  "name": "{项目名}",
  "framework": "{检测到的框架}",
  "language": "{typescript|javascript}",
  "baseUrl": "http://localhost:{端口}/{base-path}",
  "devServerPort": {端口},
  "codeFileExtensions": [".vue", ".ts", ".tsx", ".js", ".jsx"],
  "qualityCheck": {
    "lint": "npx eslint {files}",
    "typeCheck": "{根据框架选择命令}"
  },
  "fileRouteMap": {
    "{views目录路径}/**": { "route": "{对应路由}", "name": "{页面名}" },
    "{components目录路径}/**": { "route": "dynamic", "name": "组件" },
    "{stores目录路径}/**": { "route": "dynamic", "name": "Store" },
    "{api目录路径}/**": { "route": "dynamic", "name": "API" }
  },
  "testScenarios": {}
}
```

### 第八步：确认并保存

向用户展示生成的配置，确认后保存：

```
📋 项目分析结果：
- 框架: Vue 3 + TypeScript
- 基础URL: http://localhost:88/aistudy
- 路由数: 15 个
- 文件映射: 12 个路径模式

配置已保存到 .auto-test/config.json
现在可以使用 /auto-test 进行自动测试了。
```

## 注意事项

- 如果项目已经有 `.auto-test/config.json`，提示用户是否覆盖
- 配置文件中的 `fileRouteMap` 应覆盖所有 views/pages 目录
- `testScenarios` 初始为空，用户可后续手动添加
