import { seeToolConfigService } from '@/api/modules/comm';
import type { StudentPracticeHomeworkType } from '@/types/modules/class';

/**
 * useIframeEditor 配置项接口
 */
interface UseIframeEditorOptions {
  /** 核心作业数据对象，支持 Vue 的 Ref 响应式包裹 */
  homework: StudentPracticeHomeworkType | Ref<StudentPracticeHomeworkType>;
  /** 是否开启数据统计模式（影响初始化后的心跳或监听行为） */
  isDataStats?: boolean;
  /** 指向 iframe DOM 元素的引用，用于获取 contentWindow 句柄 */
  iframeRef: Ref<HTMLIFrameElement | null>;
  /** 初始化完成或出错后的加载状态回调函数 */
  onCloseLoading?: () => void;
  /** 当 iframe 内部激活某个表单字段时的触发的回调 */
  onSetActiveField?: (field: any) => void;
}

/**
 * 封装与 Iframe 通信的编辑器逻辑 Hook
 * 负责处理基于 postMessage 的跨文档通信、组件初始化数据同步及事件监听
 */
export function useIframeEditor(options: UseIframeEditorOptions) {
  const { homework, isDataStats, iframeRef, onCloseLoading, onSetActiveField } = options;

  /**
   * 向 Iframe 发送消息协议载体
   * @param msg 包含 type 和 data 的消息对象
   */
  const postToIframe = (msg: any) => {
    if (iframeRef.value?.contentWindow) {
      iframeRef.value.contentWindow.postMessage(msg, '*');
    }
  };

  /**
   * 处理编辑器业务组件的二次初始化
   * 在收到 componentReady 后，通过 API 获取远程配置并同步给 Iframe 渲染
   */
  const handleEditorInit = async (bizName: string, bizData: any) => {
    try {
      // 调用后端服务获取该组件的具体配置项（基于 bizData 中的标识）
      const res = await seeToolConfigService(bizData.id, bizData.key);

      if (res.code === 200 && res.data) {
        // 特殊业务组件 'experimentalForm' 的配置结构兼容处理
        const bizConfig =
          bizName === 'experimentalForm' ? { value: res.data.config } : res.data.config;

        // 向 Iframe 推送初始化完成信号及最终业务配置
        postToIframe({
          type: 'editorInitData',
          data: {
            main: { id: res.data.id, key: res.data.key },
            bizName,
            biz: bizConfig,
          },
        });

        // 根据模式决定是否维持消息监听
        if (isDataStats) {
          postToIframe({ type: 'formClickActive', data: true });
        } else {
          // 若非统计模式，完成一次握手后即可销毁全局监听，节省资源
          stopListening();
        }
      }
    } catch (error) {
      console.error('Editor Init Failed:', error);
    } finally {
      // 无论成功失败均通知 UI 层关闭 Loading 状态
      onCloseLoading?.();
    }
  };

  /**
   * 宿主窗口消息拦截器
   * 处理来自 Iframe 的 componentReady (初始化请求) 和 formFieldActive (交互事件)
   */
  const onMessage = (event: MessageEvent) => {
    const { type, data: rawData } = event.data;

    // 兼容处理：将响应式 Ref 或普通对象统一解包为值
    const currentHomework = toValue(homework);

    if (type === 'componentReady') {
      let messageData;
      try {
        // 自动识别并解析序列化后的业务字符串
        messageData = typeof rawData.biz === 'string' ? JSON.parse(rawData.biz) : rawData.biz;
      } catch (e) {
        return;
      }

      /**
       * 多实例过滤验证：
       * 在同一页面存在多个 iframe 实例时，通过校验 layerId 与 homework.id
       * 确保当前 Hook 实例仅响应对应的 iframe 发出的初始化请求
       */
      if (messageData?.layerId === currentHomework?.id) {
        if (messageData.id && messageData.key) {
          handleEditorInit(rawData.bizName, messageData);
        }
      }
    }

    // 处理内部组件字段的焦点或激活状态同步
    if (type === 'formFieldActive' && rawData) {
      onSetActiveField?.(rawData);
    }
  };

  /**
   * 挂载全局 Message 监听
   */
  const startListening = () => {
    window.addEventListener('message', onMessage);
  };

  /**
   * 卸载全局 Message 监听，防止内存泄漏
   */
  const stopListening = () => {
    window.removeEventListener('message', onMessage);
  };

  return {
    startListening,
    stopListening,
    postToIframe,
  };
}
