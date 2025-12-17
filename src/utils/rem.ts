import { debounce, clamp } from 'lodash-es';

/**
 * REM 自适应配置
 */
const REM_CONFIG = {
  // 移动端 (<768px)
  mobile: {
    designWidth: 375,
    baseFontSize: 16,
    minFontSize: 12,
    maxFontSize: 18,
  },
  // 平板 (768px - 1024px)
  tablet: {
    designWidth: 1024,
    baseFontSize: 15,
    minFontSize: 12,
    maxFontSize: 16,
  },
  // 桌面 (1024px - 2560px)
  desktop: {
    designWidth: 1920,
    baseFontSize: 16,
    minFontSize: 14,
    maxFontSize: 24,
  },
  // 2K 屏幕 (2560px - 3840px)
  large: {
    designWidth: 2560,
    baseFontSize: 16,
    minFontSize: 16,
    maxFontSize: 22,
  },
  // 4K 及以上 (≥3840px)
  xlarge: {
    designWidth: 3840,
    baseFontSize: 16,
    minFontSize: 16,
    maxFontSize: 24,
  },
} as const;

/**
 * 断点配置 (与 Tailwind 保持一致，并扩展高分辨率支持)
 */
const BREAKPOINTS = {
  mobile: 768, // 移动端
  tablet: 1024, // 平板
  large: 2560, // 2K
  xlarge: 3840, // 4K
} as const;

/**
 * 设置根元素字体大小
 */
function setRootFontSize(): void {
  const htmlDom = document.documentElement;
  if (!htmlDom) return;

  const viewportWidth = htmlDom.clientWidth || document.body.clientWidth;

  let config: (typeof REM_CONFIG)[keyof typeof REM_CONFIG];

  // 根据视口宽度选择配置
  if (viewportWidth < BREAKPOINTS.mobile) {
    config = REM_CONFIG.mobile;
  } else if (viewportWidth < BREAKPOINTS.tablet) {
    config = REM_CONFIG.tablet;
  } else if (viewportWidth < BREAKPOINTS.large) {
    config = REM_CONFIG.desktop;
  } else if (viewportWidth < BREAKPOINTS.xlarge) {
    config = REM_CONFIG.large;
  } else {
    config = REM_CONFIG.xlarge;
  }

  // 计算字体大小
  const ratio = viewportWidth / config.designWidth;
  let fontSize = ratio * config.baseFontSize;

  // 限制字体大小范围
  fontSize = clamp(fontSize, config.minFontSize, config.maxFontSize);

  // 设置根字体大小
  htmlDom.style.fontSize = `${fontSize}px`;
}

/**
 * 初始化 REM 适配
 */
export function initRem(): () => void {
  // 立即执行一次
  setRootFontSize();

  // 防抖处理 resize 事件 (150ms 延迟)
  const debouncedSetRem = debounce(setRootFontSize, 150);

  // 监听窗口大小变化
  window.addEventListener('resize', debouncedSetRem);

  // 返回清理函数
  return () => {
    window.removeEventListener('resize', debouncedSetRem);
  };
}

/**
 * 默认导出（向后兼容）
 */
export default setRootFontSize;
