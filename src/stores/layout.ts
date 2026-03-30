import { defineStore } from 'pinia';

const useLayoutStore = defineStore('layout', () => {
  // 选择进入课堂的弹窗是否显示
  const selectEnterClassDialogVisible = ref(false);

  function setSelectEnterClassDialogVisible(visible: boolean) {
    selectEnterClassDialogVisible.value = visible;
  }

  return {
    selectEnterClassDialogVisible,
    setSelectEnterClassDialogVisible,
  };
});

export { useLayoutStore };
