import { ref, onMounted, onUnmounted, type Ref } from 'vue';

/**
 * iframe 消息监听器配置项
 * @template T - 消息数据类型
 */
interface MessageHandler<T = any> {
  /** 监听的 message.type */
  type: string;
  /** 消息到达时的处理函数，返回 false 则停止后续处理器 */
  handler: (data: T) => void | Promise<void> | false;
}

/**
 * 通过 postMessage 向 iframe 发送的消息结构
 */
interface IframeMessage<T = any> {
  type: string;
  data: T;
}

interface UseIframeMessageOptions {
  /**
   * iframe 元素的 id 或 HTMLIFrameElement 引用
   * 传入 string 时通过 document.getElementById 查找
   * 传入 Ref 时直接使用其 value
   */
  iframeRef: Ref<HTMLIFrameElement | null> | string;
  /** 消息处理器列表 */
  handlers?: MessageHandler[];
  /** iframe 加载完成后延迟发送 init 消息的毫秒数（确保 iframe 内部就绪），默认 500 */
  initDelay?: number;
  /** 是否自动在 onMounted/onUnmounted 中注册/移除监听，默认 true */
  autoManage?: boolean;
}

/**
 * 通用 iframe postMessage 通信 Composable
 * 管理消息监听生命周期，支持按 type 注册多个处理器，提供向 iframe 发送消息的快捷方法
 *
 * @example
 * ```ts
 * const { send, isLoading } = useIframeMessage({
 *   iframeRef: myIframeRef,
 *   handlers: [
 *     {
 *       type: 'componentReady',
 *       handler: async (data) => {
 *         await fetchData();
 *         send({ type: 'initData', data: { ... } });
 *       },
 *     },
 *   ],
 * });
 * ```
 */
export function useIframeMessage(options: UseIframeMessageOptions) {
  const {
    iframeRef: iframeRefOrId,
    handlers = [],
    initDelay = 500,
    autoManage = true,
  } = options;

  /** iframe 加载中状态 */
  const isLoading = ref(true);

  /** 存储所有消息处理器 */
  const messageHandlers: MessageHandler[] = [...handlers];

  /**
   * 获取 iframe 元素
   */
  function getIframeEl(): HTMLIFrameElement | null {
    if (typeof iframeRefOrId === 'string') {
      return document.getElementById(iframeRefOrId) as HTMLIFrameElement | null;
    }
    return iframeRefOrId?.value ?? null;
  }

  /**
   * 向 iframe 发送消息
   * @param type - 消息类型标识
   * @param data - 消息数据体
   */
  function send<T = any>(type: string, data?: T) {
    const iframeEl = getIframeEl();
    if (!iframeEl?.contentWindow) {
      console.warn('[useIframeMessage] iframe 未就绪，消息发送失败:', type);
      return;
    }
    const message: IframeMessage<T> = { type, data: data || ({} as T) };
    iframeEl.contentWindow.postMessage(message, '*');
  }

  /**
   * 发送初始化数据并在指定延迟后执行
   * @param type - 消息类型
   * @param data - 消息数据体
   * @param delay - 延迟毫秒数
   */
  function sendWithDelay<T = any>(type: string, data?: T, delay = initDelay) {
    setTimeout(() => send(type, data), delay);
  }

  /**
   * 注册消息处理器
   * @param type - 监听的消息 type
   * @param handler - 处理函数
   */
  function onMessage(type: string, handler: (data: any) => void | Promise<void> | false) {
    messageHandlers.push({ type, handler });
  }

  /**
   * 全局 message 事件监听入口，遍历匹配的处理器
   */
  function _handleMessage(event: MessageEvent) {
    const msgType = event.data?.type;
    if (!msgType) return;

    for (const { type, handler } of messageHandlers) {
      if (type === msgType) {
        if (handler(event.data?.data || event.data) === false) break;
      }
    }
  }

  /**
   * iframe @load 事件回调
   */
  function onIframeLoad() {
    isLoading.value = false;
  }

  /** 注册全局 message 监听 */
  function init() {
    window.addEventListener('message', _handleMessage);
  }

  /** 移除全局 message 监听 */
  function destroy() {
    window.removeEventListener('message', _handleMessage);
  }

  if (autoManage) {
    onMounted(init);
    onUnmounted(destroy);
  }

  return {
    /** 加载状态 */
    isLoading,
    /** 向 iframe 发送消息 */
    send,
    /** 延迟发送消息 */
    sendWithDelay,
    /** 注册消息处理器（可在初始化后动态添加） */
    onMessage,
    /** 手动注册监听器（autoManage=false 时使用） */
    init,
    /** 手动移除监听器（autoManage=false 时使用） */
    destroy,
    /** iframe @load 事件回调 */
    onIframeLoad,
    /** 获取 iframe 元素 */
    getIframeEl,
  };
}
