import { defineStore } from 'pinia';
import { StoreConst } from '@/utils/Const';
import { getAiToolsService } from '@/api/modules/list';
import type { AIToolItem } from '@/types/modules/list';
import dayjs from 'dayjs';

const useListStore = defineStore(StoreConst.PREFIX + 'list', () => {
  /**
   * AITools-列表
   */
  const aiToolsList = ref<AIToolItem[]>([]);

  function setAiToolsList(aiToolsListParam: AIToolItem[]) {
    aiToolsList.value = aiToolsListParam;
  }

  function fetchAiTools() {
    getAiToolsService(dayjs().valueOf().toString()).then((resp) => {
      if (resp.code === 0 && resp.data && resp.data.subjectTools) {
        setAiToolsList(resp.data.subjectTools);
      }
    });
  }

  return {
    aiToolsList,
    fetchAiTools,
  };
});

export { useListStore };
