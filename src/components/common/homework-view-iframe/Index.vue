<template>
  <div ref="rootDomRef" class="homework-view-iframe size-full flex">
    <LoadingIframe v-show="loading" />

    <iframe
      :credentialless="isCredentialless(iframeSrc)"
      ref="iframeRef"
      v-show="!loading"
      :src="iframeSrc"
      frameborder="0"
      scrolling="auto"
      @load="onLoad"
      class="flex-1"
    ></iframe>
  </div>
</template>
<script setup lang="ts">
import LoadingIframe from '../LoadingIframe.vue';
import type { StudentPracticeHomeworkType } from '@/types/modules/class';
import { useIframeLoading } from '@/composables/useIframeLoading';
import { getHomeworkIframeSrc, isCredentialless } from '@/utils/HandleIframeSrc';
import { useIframeEditor } from '@/composables/useIframeEditor';

const { homework = {} } = defineProps<{
  homework: StudentPracticeHomeworkType | {};
}>();

const iframeRef = ref<HTMLIFrameElement | null>(null);
const rootDomRef = ref<HTMLDivElement | null>(null);

const iframeSrc = computed(() => {
  return getHomeworkIframeSrc(homework as StudentPracticeHomeworkType, {
    iframeWidth: rootDomRef.value?.clientWidth,
    iframeHeight: rootDomRef.value?.clientHeight,
  });
});

const { loading, onLoad, resetLoading } = useIframeLoading();
const { startListening, stopListening } = useIframeEditor({
  homework: homework as StudentPracticeHomeworkType,
  iframeRef,
});

watch(
  () => homework,
  () => {
    resetLoading();
    stopListening();
    startListening();
  },
);

onMounted(() => {
  startListening();
});

onUnmounted(() => {
  stopListening();
});
</script>
<style scoped lang="scss"></style>
