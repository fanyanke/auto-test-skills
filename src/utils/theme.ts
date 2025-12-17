import { getCurrentTheme } from '@/themes';

export function loadTheme() {
  const theme = getCurrentTheme();
  const root = document.documentElement;

  // 应用基础颜色 CSS 变量
  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(`--color-${key}`, value);
  });

  // 应用阶梯色 - 文字颜色
  Object.entries(theme.gradients.text).forEach(([level, value]) => {
    root.style.setProperty(`--text-${level}`, value);
  });

  // 应用阶梯色 - 背景颜色
  Object.entries(theme.gradients.bg).forEach(([level, value]) => {
    root.style.setProperty(`--bg-${level}`, value);
  });

  // 应用阶梯色 - 阴影颜色
  Object.entries(theme.gradients.bs).forEach(([level, value]) => {
    root.style.setProperty(`--bs-${level}`, value);
  });

  // 同时设置 Element Plus 的主题变量
  root.style.setProperty('--el-color-primary', theme.colors.primary);
  root.style.setProperty('--el-color-success', theme.colors.success);
  root.style.setProperty('--el-color-warning', theme.colors.warning);
  root.style.setProperty('--el-color-danger', theme.colors.danger);
  root.style.setProperty('--el-color-info', theme.colors.info);

  console.log(`✨ 主题已加载: ${theme.name}`, theme.colors);
}
