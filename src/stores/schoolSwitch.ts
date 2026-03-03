import { defineStore } from 'pinia';
import { StoreConst } from '@/utils/Const';

/**
 * 仅用于任职学校切换联动：切换成功后自增，Header/个人中心 watch 后从 Local 同步展示
 */
const useSchoolSwitchStore = defineStore(StoreConst.PREFIX + 'schoolSwitch', () => {
  const switchTick = ref(0);

  function notifySchoolSwitched() {
    switchTick.value += 1;
  }

  return {
    switchTick,
    notifySchoolSwitched,
  };
});

export default useSchoolSwitchStore;
