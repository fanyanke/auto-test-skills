<template>
  <div
    class="admin-view-iframe-layout size-full flex-1 flex flex-col rounded-lg border border-red-600 overflow-hidden"
  >
    <iframe
      v-show="!loading"
      ref="iframeRef"
      :src="iframeUrl"
      frameborder="0"
      @load="onLoad"
      class="exam-view-iframe size-full flex-1"
    >
    </iframe>

    <!-- 全局 LoadingIframe 组件 -->
    <LoadingIframe :visible="loading" />
  </div>
</template>
<script setup lang="ts">
import { useRoute } from 'vue-router';
import { useIframeLoading } from '@/composables/useIframeLoading';

const isDev = import.meta.env.DEV;
const ManageNameUrlMap = {
  QuestionManage: isDev ? '/admin/admin/repo/repo' : import.meta.env.VITE_TKGL_BASE_URL,
  QuestionGroup: isDev ? '/admin/admin/repo/qu' : import.meta.env.VITE_STGL_BASE_URL,
  QuestionPaper: isDev ? '/admin/admin/tmpl/list' : import.meta.env.VITE_SJGL_BASE_URL,
};

const route = useRoute();

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const { loading, onLoad } = useIframeLoading(1000);

const iframeUrl = computed(() => {
  return ManageNameUrlMap[route.name as keyof typeof ManageNameUrlMap];
});

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
