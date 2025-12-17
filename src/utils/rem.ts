import { debounce, clamp } from 'lodash-es';

/**
 * 设置根元素字体大小
 */
function setRootFontSize() {
  const designWidth = 1920; // 设计稿宽度
  const designHeight = 1080; // 设计稿高度
  const htmlWidth = document.documentElement.clientWidth || document.body.clientWidth;
  const htmlHeight = document.documentElement.clientHeight || document.body.clientHeight;
  const htmlDom = document.getElementsByTagName('html')[0];

  if (!htmlDom) return;

  let widthRatio = htmlWidth / designWidth;

  if (htmlWidth < 768) {
    widthRatio = htmlWidth / 375;
    htmlDom.style.fontSize = widthRatio * 16 + 'px';
    return;
  }

  const fontSize = widthRatio * 16;
  htmlDom.style.fontSize = fontSize + 'px';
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
