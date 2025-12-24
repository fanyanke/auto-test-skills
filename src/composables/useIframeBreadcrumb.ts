import type {
  BreadcrumbItem,
  ChildToParentMessage,
  ParentToChildMessage,
} from '@/types/breadcrumb';

/**
 * iframe 面包屑通信 Composable
 * 用于父项目（Vue3）与子项目（Vue2）之间的面包屑同步
 *
 * @description
 * 此 composable 封装了 iframe 面包屑通信的核心逻辑：
 * 1. 监听子项目发来的面包屑更新消息
 * 2. 点击面包屑时通知子项目进行路由跳转
 * 3. 自动管理事件监听器的生命周期
 *
 * @param iframeRef - iframe 元素的 ref 引用
 * @param allowedOrigins - 可选，允许的源白名单，用于安全验证（生产环境建议配置）
 *
 * @example
 * ```vue
 * <script setup>
 * const iframeRef = ref(null);
 * const { breadcrumbs, handleBreadcrumbClick } = useIframeBreadcrumb(iframeRef);
 * </script>
 * ```
 */
export function useIframeBreadcrumb(
  iframeRef: Ref<HTMLIFrameElement | null>,
  allowedOrigins?: string[],
) {
  /**
   * 面包屑数据
   * 响应式数组，存储从子项目接收到的面包屑信息
   */
  const breadcrumbs = ref<BreadcrumbItem[]>([]);

  /**
   * 处理从子项目接收的消息
   * @param event - MessageEvent 对象
   */
  function handleMessage(event: MessageEvent) {
    // 安全验证：检查消息来源是否在白名单中
    if (allowedOrigins && allowedOrigins.length > 0) {
      if (!allowedOrigins.includes(event.origin)) {
        console.warn('[IframeBreadcrumb] 拒绝来自未授权源的消息:', event.origin);
        return;
      }
    }

    // 类型检查：确保消息格式正确
    if (!event.data || typeof event.data !== 'object') {
      return;
    }

    const message = event.data as ChildToParentMessage;

    // 处理面包屑更新消息
    if (message.type === 'UPDATE_BREADCRUMB' && Array.isArray(message.data)) {
      breadcrumbs.value = message.data;
      // 在开头添加首页
      breadcrumbs.value.unshift({
        path: '/',
        name: '首页',
        clickable: true,
        isMainPath: true,
      });
    }
  }

  /**
   * 处理面包屑点击事件
   * 向子项目发送导航消息，触发路由跳转
   *
   * @param item - 被点击的面包屑项
   */
  function handleBreadcrumbClick(item: BreadcrumbItem) {
    // 检查是否可点击
    if (!item.clickable) {
      return;
    }

    // 检查 iframe 是否已加载
    const iframe = iframeRef.value;
    if (!iframe || !iframe.contentWindow) {
      console.warn('[IframeBreadcrumb] iframe 未加载或 contentWindow 不可用');
      return;
    }

    // 构造导航消息
    const message: ParentToChildMessage = {
      type: 'NAVIGATE_TO',
      data: { path: item.path || '' },
    };

    // 发送消息到子项目
    // 注意：这里使用 '*' 作为 targetOrigin，生产环境建议指定具体域名
    iframe.contentWindow.postMessage(message, '*');
  }

  /**
   * 组件挂载时添加消息监听器
   */
  onMounted(() => {
    window.addEventListener('message', handleMessage);
  });

  /**
   * 组件卸载时移除消息监听器
   * 防止内存泄漏
   */
  onBeforeUnmount(() => {
    window.removeEventListener('message', handleMessage);
  });

  return {
    /**
     * 面包屑数据数组
     */
    breadcrumbs,

    /**
     * 面包屑点击处理函数
     */
    handleBreadcrumbClick,
  };
}
