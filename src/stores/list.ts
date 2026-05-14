import { defineStore } from 'pinia';
import { StoreConst } from '@/utils/Const';
import { getAiToolsService } from '@/api/modules/list';
import type { AIToolItem } from '@/types/modules/list';

const useListStore = defineStore(StoreConst.PREFIX + 'list', () => {
  /**
   * AITools-列表
   */
  const aiToolsList = ref<AIToolItem[]>([]);

  function setAiToolsList(aiToolsListParam: AIToolItem[]) {
    aiToolsList.value = aiToolsListParam;
  }

  function fetchAiTools() {
    getAiToolsService().then(resp => {
      if (resp.code === 0 && resp.data && resp.data.subjectTools) {
        setAiToolsList(resp.data.subjectTools);
      }
    });
  }

  // 初始化加载
  fetchAiTools();

  return {
    aiToolsList,
    fetchAiTools,
  };
});

export { useListStore };
