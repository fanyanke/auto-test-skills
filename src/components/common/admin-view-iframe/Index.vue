<template>
  <div
    class="flex flex-col flex-1 overflow-hidden border rounded-lg admin-view-iframe-layout size-full"
  >
    <iframe
      v-show="!loading"
      ref="iframeRef"
      :src="iframeUrl"
      frameborder="0"
      @load="onLoad"
      class="flex-1 exam-view-iframe size-full"
    >
    </iframe>

    <!-- 全局 LoadingIframe 组件 -->
    <LoadingIframe :visible="loading" />
  </div>
</template>
<script setup lang="ts">
import { useRoute } from 'vue-router';
import { useIframeLoading } from '@/composables/useIframeLoading';
import { useSchoolSwitchReload } from '@/composables/useSchoolSwitchReload';
import IFRAME_SRC from '@/config/iframe-src';

const isDev = import.meta.env.DEV;
const ManageNameUrlMap = {
  QuestionManage: isDev ? IFRAME_SRC.TKGL_BASE_URL_DEV : IFRAME_SRC.TKGL_BASE_URL,
  QuestionGroup: isDev ? IFRAME_SRC.STGL_BASE_URL_DEV : IFRAME_SRC.STGL_BASE_URL,
  QuestionPaper: isDev ? IFRAME_SRC.SJGL_BASE_URL_DEV : IFRAME_SRC.SJGL_BASE_URL,
  CoursewareManage: isDev ? IFRAME_SRC.KJGL_BASE_URL_DEV : IFRAME_SRC.KJGL_BASE_URL,
  SubjectToolManage: isDev ? IFRAME_SRC.XKGL_BASE_URL_DEV : IFRAME_SRC.XKGL_BASE_URL,
  ExperimentalForm: isDev ? IFRAME_SRC.SYRW_BASE_URL_DEV : IFRAME_SRC.SYRW_BASE_URL,
  RoleManage: isDev ? IFRAME_SRC.RGGL_BASE_URL_DEV : IFRAME_SRC.RGGL_BASE_URL,
  OfflineExam: isDev ? IFRAME_SRC.XXKS_BASE_URL_DEV : IFRAME_SRC.XXKS_BASE_URL,
  ExamArrange: isDev ? IFRAME_SRC.KSBP_BASE_URL_DEV : IFRAME_SRC.KSBP_BASE_URL,
  ExamSite: isDev ? IFRAME_SRC.KDKC_BASE_URL_DEV : IFRAME_SRC.KDKC_BASE_URL,
  MarkingManage: isDev ? IFRAME_SRC.YJGL_BASE_URL_DEV : IFRAME_SRC.YJGL_BASE_URL,
  ExamRecord: isDev ? IFRAME_SRC.KSJL_BASE_URL_DEV : IFRAME_SRC.KSJL_BASE_URL,
  ExamStatistics: isDev ? IFRAME_SRC.KSTJ_BASE_URL_DEV : IFRAME_SRC.KSTJ_BASE_URL,
  MallCode: isDev ? IFRAME_SRC.KCM_CODE_BASE_URL_DEV : IFRAME_SRC.KCM_CODE_BASE_URL,
  MallQuery: isDev ? IFRAME_SRC.KCM_QUERY_BASE_URL_DEV : IFRAME_SRC.KCM_QUERY_BASE_URL,
};

const route = useRoute();

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const { loading, onLoad } = useIframeLoading(1000);

const iframeRef = useTemplateRef('iframeRef');

const iframeUrl = computed(() => {
  return ManageNameUrlMap[route.name as keyof typeof ManageNameUrlMap];
});

useSchoolSwitchReload();

/**
 * 暴露 iframeRef 给父组件使用
 * 用于面包屑组件获取 iframe 元素引用
 */
defineExpose({
  iframeRef,
});

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
