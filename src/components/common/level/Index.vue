<template>
  <div class="level-layout w-full">
    <div class="level-list">
      <ElButton
        class="!border-0"
        @click="selectBtnFunc(item)"
        :type="selectBtn?.id === item.id ? 'primary' : ''"
        v-for="item in levelList"
        :key="item.id"
      >
        {{ item.title }}
      </ElButton>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useLevelStore } from '@/stores';
import type { LevelItem } from '@/types/modules/level';

const levelStore = useLevelStore();

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const selectBtn = ref<LevelItem | null>(null);

function selectBtnFunc(item: LevelItem) {
  selectBtn.value = item;
}

const levelList = computed(() => {
  selectBtn.value = levelStore.levelList[0] as LevelItem;
  return levelStore.levelList;
});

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
