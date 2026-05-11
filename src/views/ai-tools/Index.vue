<template>
  <div class="ai-tools-layout main-center-layout p-6 flex flex-col gap-2">
    <Level></Level>

    <!-- ai工具，grid布局、一行四个 -->
    <div class="ai-tools-list grid pt-5 grid-cols-5 gap-5 overflow-y-auto flex-1 hide-scrollbar">
      <div
        v-if="aiToolsList.length"
        class="ai-tool-item bg-white p-4 rounded-lg mouse-hover-float-shadow flex flex-col gap-3 justify-between"
        v-for="item in aiToolsList.filter(item => item.isActive)"
        :key="item.id"
        @click="openAiToolFunc(item)"
      >
        <div class="cover-layout relative">
          <img class="size-full" :src="item.cover" alt="" />
          <!-- <div class="active-tag absolute top-1 right-2" v-if="!item.isActive">
            <ElTag size="small" round effect="dark" type="info">未激活</ElTag>
          </div> -->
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

    <LoadingIframe :visible="loading" />
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import Level from '@/components/common/level/Index.vue';
import { useListStore } from '@/stores/list';
import { useLevelStore } from '@/stores/level';
import { isUrl } from '@/utils';
import type { AIToolItem } from '@/types/modules/list';

const levelStore = useLevelStore();
const listStore = useListStore();

const { selectLevel } = storeToRefs(levelStore);

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const loading = ref(true);

const aiToolsList = computed(() => {
  loading.value = false;
  if (selectLevel.value?.title === '全部') {
    return listStore.aiToolsList;
  } else {
    return listStore.aiToolsList.filter(item => item.grade === selectLevel.value?.title);
  }
});

function openAiToolFunc(item: AIToolItem) {
  if (!item.isActive) {
    ElMessage.error('工具未激活');
    return;
  }
  isUrl(item.subjectModule)
    ? window.open(item.subjectModule)
    : window.open(location.origin + item.subjectModule);
}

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
