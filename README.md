# auto-test-skills

Claude Code 自动测试技能包：项目分析 + UI 自动化测试。

## 包含的技能

| 技能 | 命令 | 说明 |
|------|------|------|
| `auto-test` | `/auto-test` | 代码修改后自动运行 UI/功能测试和代码质量检查 |
| `analyze-project` | `/analyze-project` | 分析项目结构，自动生成 `.auto-test/config.json` |

## 安装

### 方式一：claude plugin install（推荐）

```bash
# 1. 注册市场
claude plugin marketplace add https://github.com/fanyanke/auto-test-skills

# 2. 安装插件
claude plugin install auto-test-skills@auto-test-skills-marketplace
```

### 方式二：手动配置 settings.json

在 `~/.claude/settings.json` 中添加：

```json
{
  "extraKnownMarketplaces": {
    "auto-test-skills-marketplace": {
      "source": {
        "repo": "fanyanke/auto-test-skills",
        "source": "github"
      }
    }
  },
  "enabledPlugins": {
    "auto-test-skills@auto-test-skills-marketplace": true
  }
}
```

## 使用

```bash
# 首次使用：先分析项目生成配置
/analyze-project

# 之后每次代码修改完成，自动或手动运行测试
/auto-test
```

## 前置依赖

- Playwright MCP 或 Chrome DevTools MCP（UI 测试用）
- 项目 dev server 需运行中

## License

MIT
