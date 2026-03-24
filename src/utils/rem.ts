import { debounce } from 'lodash-es';

/**
 * 设置根元素字体大小
 */
function setRootFontSize() {
  const designWidth = 1920;
  const htmlWidth = document.documentElement.clientWidth || document.body.clientWidth;
  const htmlDom = document.getElementsByTagName('html')[0];
  if (!htmlDom) return;

  // 回归宽度适配
  const widthRatio = htmlWidth / designWidth;
  const fontSize = widthRatio * 16;

  // 建议加上最小字号限制，防止窗口极窄时文字没法看
  htmlDom.style.fontSize = Math.max(fontSize, 2) + 'px';
}

/* function setRootFontSize() {
  const designWidth = 1920;
  const designHeight = 1080;
  const htmlWidth = document.documentElement.clientWidth || document.body.clientWidth;
  const htmlHeight = document.documentElement.clientHeight || document.body.clientHeight;
  const htmlDom = document.getElementsByTagName('html')[0];
  if (!htmlDom) return;

  // 取宽高中较小的缩放比，确保在矮屏幕下也能整体缩写，不溢出高度
  const widthRatio = htmlWidth / designWidth;
  const heightRatio = htmlHeight / designHeight;
  const targetRatio = Math.min(widthRatio, heightRatio);

  const fontSize = targetRatio * 16;
  htmlDom.style.fontSize = fontSize + 'px';
} */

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
