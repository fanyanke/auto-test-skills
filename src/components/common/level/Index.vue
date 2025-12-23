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

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const levelList = computed(() => {
  if (!selectLevel.value) {
    selectLevel.value = levelStore.levelList[0] as LevelItem;
  }
  return levelStore.levelList;
});

function selectLevelFunc(item: LevelItem) {
  selectLevel.value = item;
}

onMounted(() => {});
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
