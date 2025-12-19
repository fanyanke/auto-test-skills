<template>
  <div class="ai-tools-layout main-center-layout p-6 flex flex-col">
    <Level></Level>

    <!-- ai工具，grid布局、一行四个 -->
    <div class="ai-tools-list grid mt-5 grid-cols-5 gap-5">
      <div
        class="ai-tool-item bg-white p-4 rounded-lg mouse-hover-float-shadow flex flex-col gap-3 justify-between"
        v-for="item in aiToolsList"
        :key="item.id"
        @click="openAiToolFunc(item)"
      >
        <div class="cover-layout relative">
          <img class="size-full" :src="item.cover" alt="" />
          <div class="active-tag absolute top-1 right-2" v-if="true || !item.isActive">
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
    </div>

    <LoadingIframe :visible="loading" />
  </div>
</template>
<script setup lang="ts">
import Level from '@/components/common/level/Index.vue';
import { useListStore } from '@/stores/list';
import { isUrl } from '@/utils';
import type { AIToolItem } from '@/types/modules/list';

const listStore = useListStore();

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const loading = ref(true);

const aiToolsList = computed(() => {
  loading.value = false;
  return listStore.aiToolsList;
});

function openAiToolFunc(item: AIToolItem) {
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
