import { defineStore } from 'pinia';
import { getLevelService } from '@/api';
import { StoreConst } from '@/utils/Const';
import type { LevelItem } from '@/types/modules/level';

const useLevelStore = defineStore(StoreConst.PREFIX + 'level', () => {
  const levelList = ref<LevelItem[]>([]);

  function setLevelList(levelListParam: LevelItem[]) {
    levelList.value = levelListParam;
  }

  getLevelService().then(resp => {
    if (resp.code === 0 && resp.data) {
      setLevelList(resp.data);
    }
  });

  return {
    levelList,
    setLevelList,
  };
});

export { useLevelStore };
