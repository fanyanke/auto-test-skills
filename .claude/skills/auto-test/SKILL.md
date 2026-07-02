---
name: auto-test
description: 代码修改后自动运行 UI/功能测试和代码质量检查。优先使用 Chrome DevTools MCP，不可用时降级到 Playwright headless。支持自动触发和 /auto-test 手动触发。
---

# 自动测试

## 概述

在代码修改完成后自动运行测试，验证变更是否正常工作。优先使用隐式测试（后台/headless 模式），复杂问题时可切换到有界面模式。

## 触发条件

- **自动触发**：CLAUDE.md 规则，当满足以下所有条件时：
  1. 使用了 Edit 或 Write 工具修改了 `.vue`/`.ts`/`.tsx` 文件
  2. 用户明确表示任务完成（如"提交"、"测试一下"、"完成了"等）
  3. 距离上次自动测试至少间隔 30 秒
- **手动触发**：用户输入 `/auto-test`

## 测试工具降级策略

```text
1. 尝试 Chrome DevTools MCP
   - 调用 mcp__chrome-devtools__list_pages 检查是否可用
   - 可用 → 使用 Chrome DevTools 进行测试（需要浏览器有界面）
   - 不可用 → 降级到 Playwright

2. 降级到 Playwright
   - 默认使用 browser_run_code_unsafe（headless 模式）
   - 复杂问题需要调试时 → 切换到 browser_navigate + browser_snapshot（headed 模式）
```

## 执行流程

### 第一步：检测变更范围

```bash
# 获取本次修改的文件列表
git diff --name-only HEAD
git diff --name-only --cached
git status --porcelain
```

分析修改文件：
- 提取 `.vue`/`.ts`/`.tsx` 文件
- 根据文件路径推断需要测试的页面（见下方映射表）
- 如果只修改了样式文件（`.scss`/`.css`），跳过 UI 测试，只做代码质量检查

### 第二步：页面路由映射

根据修改的文件路径，推断需要测试的页面路由：

| 修改文件路径模式 | 测试路由 | 页面名称 |
| --- | --- | --- |
| `src/views/home/**` | `/home` | 首页 |
| `src/views/course/**` | `/course` | 课程管理（学生） |
| `src/views/teacher/course-manage/**` | `/teacher/course-manage` | 课程管理（教师） |
| `src/views/teacher/course-record/**` | `/teacher/course-record` | 授课记录 |
| `src/views/teacher/class-practice/**` | `/teacher/class-practice` | 课堂练习 |
| `src/views/teacher/question-manage/**` | `/teacher/question-manage` | 题库管理 |
| `src/views/user/**` | `/user` | 个人中心 |
| `src/views/login/**` | `/login` | 登录页 |
| `src/views/exam-center/**` | `/exam-center` | 考试中心 |
| `src/views/question-bank-training/**` | `/question-bank-training` | 题库训练 |
| `src/components/**` | 查找引用该组件的页面 | 需向上查找 |
| `src/stores/**` | 根据 store 名推断受影响页面 | - |
| `src/api/**` | 根据 API 调用推断受影响页面 | - |
| `src/router/**` | 所有路由页面 | - |

### 第三步：执行测试

#### 3A. UI/功能测试（使用 Playwright headless）

```javascript
// 使用 browser_run_code_unsafe 在 headless 模式下测试
async (page) => {
  const BASE_URL = 'http://localhost:88/aistudy';

  // 1. 导航到目标页面
  await page.goto(`${BASE_URL}/{route}`);

  // 2. 等待页面加载完成
  await page.waitForLoadState('networkidle');

  // 3. 截图记录初始状态
  await page.screenshot({
    path: `.playwright-mcp/test-results/{page}-initial.png`,
    fullPage: true
  });

  // 4. 检查页面是否有控制台错误
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  // 5. 检查关键元素是否存在
  const body = await page.textContent('body');
  const has404 = body.includes('404') || body.includes('页面不存在');
  const hasLogin = body.includes('登录');

  // 6. 验证页面不是空白或错误页
  return {
    success: !has404 && !hasLogin,
    errors,
    screenshot: `{page}-initial.png`
  };
}
```

#### 3B. UI/功能测试（使用 Chrome DevTools MCP）

当 Chrome DevTools MCP 可用时，使用以下流程：

```text
1. mcp__chrome-devtools__list_pages  → 检查是否可用
2. mcp__chrome-devtools__navigate_page → 导航到目标页面
3. mcp__chrome-devtools__take_screenshot → 截图记录
4. mcp__chrome-devtools__take_snapshot → 获取页面结构
5. mcp__chrome-devtools__list_console_messages → 检查控制台错误
```

#### 3C. 代码质量检查

```bash
# ESLint 检查（仅检查修改的文件）
npx eslint {changed-files}

# TypeScript 类型检查
npx vue-tsc -b
```

### 第四步：生成测试报告

```text
🧪 自动测试报告
━━━━━━━━━━━━━━━
📅 {timestamp}
📁 变更文件: {count} 个
🔧 测试工具: {tool-name}

── UI/功能测试 ──

{per-page-results}

── 代码质量 ──

{eslint-result}
{typescript-result}

总计: {passed}/{total} 通过 {status}
```

失败时输出详细信息：

```text
❌ {page-name} - {failure-description}
   期望: {expected}
   实际: {actual}
   截图: .playwright-mcp/test-failure/{page}-{timestamp}.png
```

## 截图存储

- 成功截图：`.playwright-mcp/test-results/{page}-{timestamp}.png`
- 失败截图：`.playwright-mcp/test-failure/{page}-{timestamp}.png`

## 注意事项

- 测试前确保 dev server 正在运行（`http://localhost:88`）
- 如果 dev server 未运行，跳过 UI 测试，只做代码质量检查
- headless 模式下不需要用户交互
- 复杂交互测试（如表单提交、弹窗）需要切换到 headed 模式
