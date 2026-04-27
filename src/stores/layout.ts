import { defineStore } from 'pinia';

const useLayoutStore = defineStore('layout', () => {
  // 选择进入课堂的弹窗是否显示
  const selectEnterClassDialogVisible = ref(false);

  function setSelectEnterClassDialogVisible(visible: boolean) {
    selectEnterClassDialogVisible.value = visible;
  }

  // 激活码弹窗
  const activeCodeDialogVisible = ref(false);

  return {
    selectEnterClassDialogVisible,
    setSelectEnterClassDialogVisible,
    activeCodeDialogVisible,
  };
});

export { useLayoutStore };
