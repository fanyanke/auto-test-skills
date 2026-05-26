import { ref, type Ref } from 'vue';
import { getExperimentTaskListDetail } from '@/api/modules/course';
import { IFRAME_MESSAGE_TYPE } from '@/config/iframe-message-types';
import { useIframeMessage } from './useIframeMessage';

interface UseExperimentFormOptions {
  /** 实验任务单 fileId */
  fileId: string;
  /** 是否为预览模式（true 时 iframe 内隐藏编辑工具栏） */
  preview?: boolean;
  /** 课程名称，作为 iframe URL 查询参数 */
  courseName?: string;
  /** iframe 元素的引用或 id 字符串 */
  iframeRef?: Ref<HTMLIFrameElement | null> | string;
  /** 是否自动管理生命周期，默认 true */
  autoManage?: boolean;
}

/**
 * 实验任务单预览 Composable
 * 基于 useIframeMessage，封装实验任务单特有的 API 请求和编辑器初始化通信
 *
 * @example
 * ```ts
 * const { iframeSrc, init, destroy, onIframeLoad } = useExperimentForm({
 *   fileId: 'xxx',
 *   preview: true,
 *   iframeRef: myIframeRef,
 * });
 * onMounted(init);
 * onUnmounted(destroy);
 * ```
 */
export function useExperimentForm(options: UseExperimentFormOptions) {
  const {
    fileId,
    preview = false,
    courseName = import.meta.env.VITE_PLATFORM_NAME || '',
    iframeRef,
    autoManage = false,
  } = options;

  /** 实验任务单详情数据（API 返回的 experimentalData） */
  const experimentalData = ref<any>(null);

  /** 实验任务单标题 */
  const title = ref('');

  /**
   * 构造 iframe src URL
   * 预览模式 isShow=false 隐藏工具栏，追加 courseName 供 iframe 内使用
   */
  const iframeSrc = ref(
    `${location.origin}/form/#/${fileId}?isShow=${!preview}&courseName=${encodeURIComponent(courseName)}`,
  );

  /**
   * 请求实验任务单详情，缓存 experimentalData 和 title
   */
  async function fetchExperimentData() {
    try {
      const res = await getExperimentTaskListDetail(fileId);
      if (res.code === 0 && (res.data as any)?.experimentalData) {
        experimentalData.value = (res.data as any).experimentalData;
        title.value = (res.data as any).title || '';
      }
    } catch {
      console.error('[useExperimentForm] 获取实验任务单详情失败');
    }
  }

  /**
   * 构建并发送编辑器初始化数据到 iframe
   * @param mainId - iframe 端 componentReady 时传回的 main.id
   * @param mainKey - iframe 端 componentReady 时传回的 main.key
   */
  function sendEditorInitData(mainId = '', mainKey = '') {
    message.sendWithDelay(IFRAME_MESSAGE_TYPE.EDITOR_INIT_DATA, {
      biz: {
        value: experimentalData.value,
        title: title.value,
        preview: String(preview),
      },
      bizName: 'experimentalForm',
      main: { id: mainId, key: mainKey },
    });
  }

  /** 通用 iframe 消息通信实例 */
  const message = useIframeMessage({
    iframeRef: iframeRef || fileId,
    autoManage,
    handlers: [
      {
        type: IFRAME_MESSAGE_TYPE.COMPONENT_READY,
        handler: async (data: any) => {
          await fetchExperimentData();
          sendEditorInitData(data?.main?.id || '', data?.main?.key || '');
        },
      },
    ],
  });

  return {
    /** iframe src URL */
    iframeSrc,
    /** 实验任务单详情数据 */
    experimentalData,
    /** 实验任务单标题 */
    title,
    /** 手动注册监听器 */
    init: message.init,
    /** 手动移除监听器 */
    destroy: message.destroy,
    /** iframe @load 回调 */
    onIframeLoad: message.onIframeLoad,
    /** 加载状态 */
    isLoading: message.isLoading,
    /** 通用消息发送方法 */
    send: message.send,
  };
}
