---
name: auto-test
description: Automatically runs UI/functional tests and code quality checks after code modifications. Reads project-level config (.auto-test/config.json) to determine test scope. Prefers Chrome DevTools MCP, falls back to Playwright headless. / 代码修改后自动运行 UI/功能测试和代码质量检查。读取项目级配置文件确定测试范围。优先使用 Chrome DevTools MCP，不可用时降级到 Playwright headless。
license: MIT
---

# 自动测试（全局）

## 概述

通用自动测试技能，适用于任何项目。通过读取项目级配置文件（`.auto-test/config.json`）确定测试范围和路由映射。

## 前置条件

项目根目录下必须存在 `.auto-test/config.json`。如果不存在，提示用户先运行 `/analyze-project` 生成配置。

## 触发条件

- **自动触发**：当满足以下所有条件时，AI 必须主动调用 `/auto-test`：
  1. 使用了 Edit 或 Write 工具修改了代码文件（非 `.md` / `.json` / `.scss` 等非代码文件）
  2. 当前任务已完成（代码修改完毕、用户问题已解决），无需等待用户说出特定关键词。以下情况均视为任务完成：
     - 用户说"好的"、"ok"、"可以"、"没问题"、"就这样"等确认词
     - 用户直接提出下一个任务或新问题
     - AI 已完成 bug 修复或功能实现，正在向用户汇报结果
     - 用户未提出额外修改要求，对话自然结束当前话题
  3. 距离上次自动测试至少间隔 30 秒
- **手动触发**：用户输入 `/auto-test`
- **跳过规则**：仅修改 `.md`、`.json`、`.scss`、`.css` 等非逻辑文件时，跳过自动测试

## 执行流程

### 第一步：加载项目配置

读取项目配置文件：

```bash
cat .auto-test/config.json
```

如果文件不存在：
```
❌ 未找到项目配置文件 .auto-test/config.json
请先运行 /analyze-project 生成配置。
```

**读取测试基准 URL：**

从项目根目录 `.env.development` 文件中读取 `VITE_TEST_BASE_URL` 作为测试基准 URL：

```bash
grep 'VITE_TEST_BASE_URL' .env.development | cut -d '=' -f2
```

该 URL 将作为测试时打开页面的基准地址（如 `http://localhost:88/aistudy`）。如果 `.env.development` 中未定义 `VITE_TEST_BASE_URL`，则降级使用 `config.json` 中的 `baseUrl` 字段。

### 第二步：检测变更范围

```bash
git diff --name-only HEAD
git diff --name-only --cached
git status --porcelain
```

分析修改文件：
- 提取代码文件（根据配置中的 `codeFileExtensions`）
- 根据配置中的 `fileRouteMap` 映射到测试路由
- 如果只修改了样式/文档文件，跳过 UI 测试，只做代码质量检查

### 第三步：路由映射

读取配置中的 `fileRouteMap`，将修改的文件路径匹配到测试路由：

```text
文件路径 → 匹配 fileRouteMap 中的 pattern → 获取 route 和 name
```

对于 `route: "dynamic"` 的文件（如 components、stores、api）：
- 使用 grep/ripgrep 查找引用该文件的页面
- 将引用页面加入测试列表

对于 `route: "all"` 的文件（如 router 配置）：
- 测试配置中所有已定义的路由

### 登录处理

测试过程中遇到需要登录的页面时，从项目根目录 `.env.development` 文件读取配置：

```text
VITE_TEST_BASE_URL=xxx    # 测试基准 URL（测试时打开的页面地址）
VITE_TEST_UNAME=xxx       # 测试用户名
VITE_TEST_PASSWORD=xxx    # 测试密码
```

- **基准 URL**：`VITE_TEST_BASE_URL` 指定测试时导航的目标页面地址，所有测试路由将拼接在此 URL 之后
- **登录凭据**：使用 `VITE_TEST_UNAME` / `VITE_TEST_PASSWORD` 自动完成登录流程，无需用户手动介入

### 第四步：执行测试

#### 4A. UI/功能测试

**优先使用 Chrome DevTools MCP：**
```text
1. mcp__chrome-devtools__list_pages → 检查是否可用
2. 可用 → 使用 Chrome DevTools MCP 进行测试
3. 不可用 → 降级到 Playwright
```

**降级到 Playwright headless：**
```javascript
async (page) => {
  const config = /* 读取的项目配置 */;
  // 优先使用 .env.development 中的 VITE_TEST_BASE_URL，未设置则降级使用 config.baseUrl
  const testBaseUrl = process.env.VITE_TEST_BASE_URL || config.baseUrl;

  for (const testRoute of testRoutes) {
    // 1. 导航到测试页面（使用 VITE_TEST_BASE_URL 作为基准地址）
    await page.goto(`${testBaseUrl}${testRoute.route}`);

    // 2. 等待加载
    await page.waitForLoadState('networkidle');

    // 3. 截图
    await page.screenshot({
      path: `.playwright-mcp/test-results/${testRoute.name}-initial.png`,
      fullPage: true
    });

    // 4. 检查控制台错误
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    // 5. 基本检查
    const body = await page.textContent('body');
    const has404 = body.includes('404') || body.includes('页面不存在');
    const hasLogin = body.includes('登录') && config.baseUrl.includes('login') === false;

    return {
      route: testRoute.route,
      name: testRoute.name,
      success: !has404 && !hasLogin,
      errors
    };
  }
}
```

**执行配置中定义的测试场景：**
如果配置中有 `testScenarios`，按场景执行交互测试。

#### 4B. 代码质量检查

读取配置中的 `qualityCheck` 命令并执行：
```bash
# Lint
npx eslint {changed-files}

# Type check（如配置中定义）
npx vue-tsc -b
```

### 第五步：保存截图到磁盘

每次测试创建独立目录，截图和报告放在同一目录下，报告中的相对路径链接可直接点击打开：

```bash
mkdir -p .playwright-mcp/test-{YYYYMMDD-HHmmss}
```

```bash
ls -la .playwright-mcp/test-{YYYYMMDD-HHmmss}/
```

**截图命名规则**：`{页面名}-{状态}-{HHmmss}.png`，如 `home-pass-152730.png`

截图保存时 `filename` 参数使用 `.playwright-mcp/test-{YYYYMMDD-HHmmss}/{页面名}-{状态}-{HHmmss}.png` 格式。

### 第六步：生成测试报告文档（落盘）

报告与截图放在**同一测试目录**下。

报告路径：`.playwright-mcp/test-{YYYYMMDD-HHmmss}/report.md`

```markdown
# 🧪 自动测试报告

> 📅 {timestamp} | 📁 变更: {count} 个文件 | 🔧 {tool-name} | 🌐 {testBaseUrl}

## UI/功能测试

| 路由 | 页面 | 结果 | 截图 |
|------|------|------|------|
| /home | 首页 | ✅ 通过 | [查看](home-pass-152730.png) |
| /course | 课程管理 | ❌ 502 | [查看](course-502-152735.png) |

## 代码质量

| 检查项 | 结果 |
|--------|------|
| ESLint | {result} |

## 总计

{passed}/{total} 通过 {status}
```

**报告生成规则（必须遵守）：**

1. 每次测试创建独立目录 `.playwright-mcp/test-{YYYYMMDD-HHmmss}/`
2. 截图和报告放在**同一个目录**下，报告中截图链接使用**纯文件名**（如 `[查看](home-pass-152730.png)`），同目录相对路径可直接点击打开
3. 报告文件统一命名为 `report.md`
4. 截图保存后必须用 `ls` 验证文件存在再写入报告
5. 如果截图未成功保存，报告中标注"截图缺失"
6. 报告生成后在对话中告知用户报告路径

## 截图存储

```
.playwright-mcp/
└── test-{YYYYMMDD-HHmmss}/       ← 每次测试独立目录
    ├── report.md                 ← 测试报告
    ├── home-pass-152730.png      ← 截图1
    └── course-502-152735.png     ← 截图2
```

- 每次测试一个目录，以时间戳区分
- 报告和截图同目录，链接只需写文件名
- 历史测试不会互相覆盖

## 注意事项

- 测试前确保 dev server 正在运行
- 如果 dev server 未运行，跳过 UI 测试，只做代码质量检查
- headless 模式下不需要用户交互
- 复杂交互测试需要切换到 headed 模式
- **截图保存后必须验证文件存在**，Playwright MCP 的 `filename` 参数接受的是相对于项目根目录的路径
