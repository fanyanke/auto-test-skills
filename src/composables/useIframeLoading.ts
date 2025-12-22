/**
 * Iframe 加载状态管理 Hook
 * 提供统一的 iframe 加载状态和延迟关闭功能
 */
export function useIframeLoading(delayMs: number = 1000) {
  const loading = ref(true);

  /**
   * iframe onload 回调函数
   * 延迟关闭 loading，防止加载太快导致闪烁
   */
  function onLoad() {
    setTimeout(() => {
      loading.value = false;
    }, delayMs);
  }

  /**
   * 重置 loading 状态
   */
  function resetLoading() {
    loading.value = true;
  }

  return {
    loading,
    onLoad,
    resetLoading,
  };
}
