import type { Ref } from 'vue';

interface StyleConfig {
  property: keyof CSSStyleDeclaration;
  resetValue: string;
}

class FullScreen {
  private isFullScreen: boolean = false;
  private element: HTMLElement | null = null;
  private fullscreenClass: string[] = [
    'z-[99]',
    'w-screen',
    'h-screen',
    'fixed',
    'inset-0',
    'max-h-full',
  ];
  private elements: HTMLElement[] = [];
  private elementsOriginStyle: Map<number, Map<string, string>> = new Map();

  // 默认需要重置的样式属性
  private defaultStyleConfigs: StyleConfig[] = [
    { property: 'backdropFilter', resetValue: 'none' },
    { property: 'transform', resetValue: 'none' },
    { property: 'filter', resetValue: 'none' },
    { property: 'perspective', resetValue: 'none' },
  ];

  /**
   * 让元素占满视口（类似全屏，但不隐藏浏览器UI）
   * @param element 需要占满视口的元素
   * @param [fullscreenClass] 全屏时添加的类名
   * @param [elements] 可能影响全屏的元素
   * @param [styleConfigs] 需要重置的样式配置
   */
  public enterViewportFullScreen(
    element: HTMLElement,
    fullscreenClass: string[] = this.fullscreenClass,
    elements: HTMLElement[] = Array.from(document.querySelectorAll('.main-center-layout')),
    styleConfigs: StyleConfig[] = this.defaultStyleConfigs,
  ) {
    // 检测是否为有效的元素
    if (!element || !(element instanceof HTMLElement)) {
      console.warn('[FullScreen] Invalid element');
      return;
    }

    // 清空之前保存的样式记录
    this.elementsOriginStyle.clear();

    // 移除可能影响全屏元素的部分样式属性
    elements.forEach((el, index) => {
      const savedStyles = new Map<string, string>();

      styleConfigs.forEach((config) => {
        const propertyName = String(config.property);
        // 保存原始样式
        savedStyles.set(propertyName, el.style[propertyName as any] || '');
        // 重置样式
        el.style[propertyName as any] = config.resetValue;
      });

      this.elementsOriginStyle.set(index, savedStyles);
    });

    this.element = element;
    this.elements = elements;
    this.element.classList.add(...fullscreenClass);
    this.isFullScreen = true;
  }

  /**
   * 退出视口全屏，恢复原始样式
   */
  public exitViewportFullScreen() {
    if (!this.element || !(this.element instanceof HTMLElement)) {
      console.warn('[FullScreen] Invalid element');
      return;
    }

    // 恢复可能影响全屏元素的样式属性
    this.elementsOriginStyle.forEach((savedStyles, index) => {
      const el = this.elements[index];
      if (el) {
        savedStyles.forEach((originalValue, propertyName) => {
          el.style[propertyName as any] = originalValue;
        });
      }
    });
    // 清空保存的样式记录
    this.elementsOriginStyle.clear();

    this.element.classList.remove(...this.fullscreenClass);
    // 退出后需要将 element 置为 null
    this.element = null;
    this.isFullScreen = false;
  }

  /**
   * 切换全屏状态
   * @param element 需要切换全屏的元素
   * @param isFullScreenRef 布尔值，用于同步全屏状态
   */
  public toggleViewportFullScreen(element: HTMLElement, isFullScreenRef: Ref<boolean>) {
    if (element && element instanceof HTMLElement) {
      this.isFullScreen ? this.exitViewportFullScreen() : this.enterViewportFullScreen(element);
      isFullScreenRef.value = this.isFullScreen;
    }
  }
}

const fullScreen = new FullScreen();
export default fullScreen;
