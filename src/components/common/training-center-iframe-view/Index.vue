<template>
  <div class="training-iframe-view-layout main-center-layout flex flex-col overflow-hidden">
    <iframe
      v-show="!loading"
      ref="iframeRef"
      :src="iframeUrl"
      frameborder="0"
      @load="loading = false"
      class="training-iframe-view size-full flex-1"
    >
    </iframe>

    <!-- 全局 LoadingIframe 组件 -->
    <LoadingIframe :visible="loading" class-name="size-full flex-1" />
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
