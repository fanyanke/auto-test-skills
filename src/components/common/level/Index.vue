<template>
  <div class="level-layout w-full">
    <div class="level-list">
      <ElButton
        class="!border-0"
        @click="selectLevelFunc(item)"
        :type="selectLevel?.id === item.id ? 'primary' : ''"
        v-for="item in levelList"
        :key="item.id"
      >
        {{ item.title }}
      </ElButton>
    </div>
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useLevelStore } from '@/stores';
import type { LevelItem } from '@/types/modules/level';

const levelStore = useLevelStore();
const { selectLevel } = storeToRefs(levelStore);

const props = defineProps<{
  clickBallback?: (level: LevelItem) => void;
  defaultValue?: number;
}>();

const emit = defineEmits<{}>();

const levelList = computed(() => {
  if (!selectLevel.value) {
    selectLevel.value = levelStore.levelList[0] as LevelItem;
  }
  return levelStore.levelList;
});

/**
 * 使用watch监听levelList的变化，然后触发默认值的设置
 */
watch(
  () => levelList.value,
  () => {
    if (props.defaultValue && levelList.value.length > props.defaultValue) {
      selectLevelFunc(levelList.value[props.defaultValue] as LevelItem);
    }
  },
);

function selectLevelFunc(item: LevelItem) {
  selectLevel.value = item;
  props.clickBallback && props.clickBallback(item);
}

onMounted(() => {
  if (props.defaultValue && levelList.value.length > props.defaultValue) {
    selectLevelFunc(levelList.value[props.defaultValue] as LevelItem);
  }
});
</script>
<style scoped lang="scss">
.level-layout {
  .el-button {
    background-color: transparent;
  }

  .el-button--primary {
    background-color: var(--el-color-primary);
    border-color: var(--el-color-primary);

    &:hover {
      background-color: var(--el-button-hover-border-color);
      border-color: var(--el-button-hover-border-color);
    }
  }
}
</style>
