<template>
  <div class="iframe-view-layout main-center-layout flex flex-col">
    <iframe
      v-show="!loading"
      ref="iframeRef"
      :src="iframeUrl"
      frameborder="0"
      @load="loading = false"
      class="iframe-view size-full border-2 border-gray-200 flex-1"
    >
    </iframe>
    <iframe
      v-show="loading"
      class="size-full border-2 border-gray-200 flex-1"
      :src="IframeLoading.IFRAMESRC"
      frameborder="0"
    ></iframe>
  </div>
</template>
<script setup lang="ts">
import { useRoute } from 'vue-router';
import { trainList } from '@/utils/StaticData';
import { Loading as IframeLoading } from '@/utils/Const';

const route = useRoute();

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const loading = ref(true);
const iframeRef = useTemplateRef('iframeRef');

const iframeUrl = computed(() => {
  return trainList.find(item => item.name === route.query.name)?.url;
});
</script>
<style scoped lang="scss"></style>
