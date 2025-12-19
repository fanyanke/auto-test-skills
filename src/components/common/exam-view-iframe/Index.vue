<template>
  <div class="exam-view-iframe-layout main-center-layout flex flex-col">
    <iframe
      v-show="!loading"
      ref="iframeRef"
      :src="iframeUrl"
      frameborder="0"
      @load="loading = false"
      class="exam-view-iframe size-full border-2 border-gray-200 flex-1"
    >
    </iframe>

    <!-- 全局 LoadingIframe 组件 -->
    <LoadingIframe :visible="loading" class-name="size-full border-2 border-gray-200 flex-1" />
  </div>
</template>
<script setup lang="ts">
import { trainList } from '@/utils/StaticData';
import { useRouteQuery } from '@vueuse/router';

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const loading = ref(true);
const iframeRef = useTemplateRef('iframeRef');

const iframeUrl = computed(() => {
  return trainList.find(item => item.name === useRouteQuery('name').value)?.url;
});
</script>
<style scoped lang="scss"></style>
