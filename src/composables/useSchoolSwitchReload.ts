/**
 * 学校切换后刷新当前页面
 * 用于内嵌 iframe 的管理页面，切换学校后 iframe 内容需要重新加载
 */
import useSchoolSwitchStore from '@/stores/schoolSwitch';

export function useSchoolSwitchReload() {
  const schoolSwitchStore = useSchoolSwitchStore();

  watch(
    () => schoolSwitchStore.switchTick,
    () => {
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    },
  );
}
