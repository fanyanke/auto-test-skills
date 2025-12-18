<template>
  <div class="training-center-layout main-center-layout p-2">
    <!-- 只在父路由时显示训练列表 -->
    <div v-if="isParentRoute" class="train-list grid grid-cols-2 gap-4">
      <div
        @click="handleTrainClickFunc(item)"
        class="train-item p-2 flex items-center flex-row min-h-24 flex-wrap rounded-xl border-2 cursor-pointer"
        :class="{ 'cursor-not-allowed': item.class, 'mouse-hover-float-shadow': !item.class }"
        v-for="item in trainList"
        :key="item.title"
      >
        <div class="train-item-content">
          <div class="train-item-title text-xl font-medium">{{ item.title }}</div>
          <div class="train-item-desc">{{ item.desc }}</div>
        </div>
      </div>
    </div>

    <!-- 子路由内容 -->
    <RouterView />
  </div>
</template>
<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router';
import { trainList } from '@/utils/StaticData';
import type { TrainItem } from '@/types/modules/training-center';

const router = useRouter();
const route = useRoute();

const props = defineProps<{}>();

const emit = defineEmits<{}>();

// 判断是否是父路由（训练中心列表页）
const isParentRoute = computed(() => {
  return route.name === 'TrainingCenter';
});

function handleTrainClickFunc(item: TrainItem) {
  if (item.class) return;
  router.push({ name: 'ViewIframe', query: { name: item.name } });
}

onMounted(() => {});
</script>
<style scoped lang="scss">
.training-center-layout {
  .train-item {
    border-color: var(--el-color-primary);
  }
}
</style>
