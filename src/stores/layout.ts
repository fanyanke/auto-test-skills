import { defineStore } from 'pinia';

const useLayoutStore = defineStore(
  'layout',
  () => {
    // 选择进入课堂的弹窗是否显示
    const selectEnterClassDialogVisible = ref(false);

    function setSelectEnterClassDialogVisible(visible: boolean) {
      selectEnterClassDialogVisible.value = visible;
    }

    // 激活码弹窗
    const activeCodeDialogVisible = ref(false);

    // 激活成功标记
    const activationSuccess = ref(false);

    // 待处理的课堂信息（用户取消激活后保留，用于悬浮按钮再次唤起）
    const pendingClassInfo = ref<any>(null);

    return {
      selectEnterClassDialogVisible,
      setSelectEnterClassDialogVisible,
      activeCodeDialogVisible,
      activationSuccess,
      pendingClassInfo,
    };
  },
  {
    persist: {
      pick: ['pendingClassInfo'],
    },
  },
);

export { useLayoutStore };
