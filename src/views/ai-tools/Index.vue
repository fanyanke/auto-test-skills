<template>
  <div class="ai-tools-layout main-center-layout">
    <!-- 父路由：显示 Level + 列表 -->
    <div v-if="isParentRoute" class="ai-tools-list-wrapper flex flex-col gap-2 p-6">
      <Level></Level>

      <!-- ai工具，grid布局、一行四个 -->
      <div
        class="ai-tools-list grid pt-5 grid-cols-5 gap-5 content-start overflow-y-auto flex-1 hide-scrollbar"
      >
        <div
          v-if="aiToolsList.length"
          class="ai-tool-item bg-white p-4 rounded-lg mouse-hover-float-shadow flex flex-col gap-3 justify-between"
          :class="{ 'is-tablet': isTablet() }"
          v-for="item in aiToolsList"
          :key="item.id"
          @click="openAiToolFunc(item)"
        >
          <div class="cover-layout relative">
            <img class="size-full" :src="item.cover" alt="" />
            <div class="active-tag absolute top-1 right-2" v-if="!item.isActive">
              <ElTag size="small" round effect="dark" type="info">未激活</ElTag>
            </div>
          </div>
          <div class="title-tag flex flex-col gap-1">
            <span>{{ item.title }}</span>
            <div class="tag-list flex items-center gap-2" v-if="true || item.tags?.length">
              <div class="tag-item">
                <ElTag class="!border-0" :style="{ backgroundColor: 'var(--bg-tagBg)' }" round>
                  {{ item.title }}
                </ElTag>
              </div>
            </div>
          </div>
        </div>

        <ElEmpty v-else class="col-span-5" description="暂无数据" />
      </div>
    </div>

    <!-- 子路由内容 -->
    <RouterView />

    <LoadingIframe :visible="loading" />
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import Level from '@/components/common/level/Index.vue';
import { useListStore } from '@/stores/list';
import { useLevelStore } from '@/stores/level';
import { useLayoutStore } from '@/stores/layout';
import useUserStore from '@/stores/user';
import { isUrl } from '@/utils';
import { isTablet } from '@/utils/device';
import type { AIToolItem } from '@/types/modules/list';

const route = useRoute();
const router = useRouter();
const levelStore = useLevelStore();
const listStore = useListStore();
const layoutStore = useLayoutStore();
const userStore = useUserStore();

const { selectLevel } = storeToRefs(levelStore);

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const loading = ref(true);

// 判断是否是父路由（AI工具列表页）
const isParentRoute = computed(() => {
  return route.name === 'AITools';
});

const aiToolsList = computed(() => {
  loading.value = false;
  if (selectLevel.value?.title === '全部') {
    return listStore.aiToolsList;
  } else {
    return listStore.aiToolsList.filter((item) => item.grade === selectLevel.value?.title);
  }
});

function openAiToolFunc(item: AIToolItem) {
  if (!item.isActive) {
    ElMessage.warning(item.grade ? `请前往素养平台激活${item.grade}` : '请前往素养平台激活该等级');
    return;
  }
  if (isTablet()) {
    // if (true) {
    router.push({ name: 'AiToolViewIframe', query: { url: item.subjectModule } });
  } else {
    isUrl(item.subjectModule)
      ? window.open(item.subjectModule)
      : window.open(location.origin + item.subjectModule);
  }
}

// 监听路由变化，每次进入页面重新加载数据
watch(
  () => route.name,
  (name) => {
    if (name === 'AITools') {
      listStore.fetchAiTools();
    }
  },
  { immediate: true },
);

onMounted(() => {});
</script>
<style scoped lang="scss">
.ai-tools-layout {
  .ai-tool-item {
    height: 250px;
    max-height: 250px;

    .cover-layout {
      height: 146px;
      width: 262px;
    }
  }
}
</style>
