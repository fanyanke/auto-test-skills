import { defineStore } from 'pinia';
import { getLevelService } from '@/api';
import { StoreConst } from '@/utils/Const';
import { uniqueId } from 'lodash-es';
import type { LevelItem } from '@/types/modules/level';

const useLevelStore = defineStore(
  StoreConst.PREFIX + 'level',
  () => {
    const selectLevel = ref<LevelItem | null>(null);

    const levelList = ref<LevelItem[]>([]);

    function setLevelList(levelListParam: LevelItem[]) {
      levelList.value = levelListParam;
    }

    getLevelService().then((resp) => {
      if (resp.code === 0 && resp.data) {
        setLevelList([
          {
            id: uniqueId('level-'),
            title: '全部',
            remark: '',
            parentId: '',
            value: '',
            dicCode: '',
          },
          ...resp.data,
        ]);
      }
    });

    return {
      selectLevel,
      levelList,
      setLevelList,
    };
  },
  {
    persist: {
      pick: ['selectLevel'],
    },
  },
);

export { useLevelStore };
