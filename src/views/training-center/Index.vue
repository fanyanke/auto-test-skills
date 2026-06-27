<template>
  <div class="training-center-layout main-center-layout">
    <!-- 只在父路由时显示训练列表 -->
    <div v-if="isParentRoute" class="train-list grid grid-cols-3 gap-5 p-4">
      <div
        @click="handleTrainClickFunc(item)"
        class="train-item p-5 flex flex-row flex-wrap rounded-xl cursor-pointer bg-no-repeat bg-cover"
        :class="{
          '!cursor-not-allowed': item.class,
          'mouse-hover-float-shadow': !item.class,
          'is-tablet': isTablet(),
        }"
        v-for="item in trainList"
        :key="item.title"
        :style="{ backgroundImage: `url(${item.cover || ToolIcon})` }"
      >
        <!-- <div class="train-item-content flex gap-2 flex-col">
          <div class="train-item-title text-xl font-medium">{{ item.title }}</div>
          <div class="train-item-desc">{{ item.desc }}</div>
        </div> -->
        <template v-if="item.class">
          <!-- 添加未开放 -->
          <div class="no-open">即将上线</div>
        </template>
      </div>
    </div>

    <!-- 子路由内容 -->
    <RouterView />
  </div>
</template>
<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router';
import { trainList } from '@/utils';
import { isTablet } from '@/utils/device';
import type { TrainItem } from '@/types/modules/training-center';
import ToolIcon from '@/assets/images/temporary/CoverComponent.webp';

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
  .train-list {
    width: 100%;
    height: fit-content;
  }
  .train-item {
    min-height: 200px;
    max-height: 200px;
    background-size: 100% 100%;
    position: relative;
    overflow: hidden;

    .no-open {
      position: absolute;
      top: 1rem;
      right: -30px;
      color: #fff;
      background-color: rgba(0, 0, 0, 0.1);
      font-weight: bold;
      font-size: 14px;
      line-height: 20px;
      padding: 4px 30px;
      transform: rotate(45deg);
      user-select: none;
    }
  }
}
</style>
