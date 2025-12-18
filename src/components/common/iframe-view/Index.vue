<template>
  <div class="iframe-view-layout main-center-layout">
    {{ route.query.name }}

    <iframe ref="iframeRef" frameborder="0" class="iframe-view"> </iframe>
  </div>
</template>
<script setup lang="ts">
import { useRoute } from 'vue-router';

const route = useRoute();

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const iframeRef = useTemplateRef('iframeRef');

onMounted(() => {
  console.log(route.query.name);
});
</script>
<style scoped lang="scss"></style>
