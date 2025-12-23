<template>
  <iframe
    v-show="visible"
    class="loading-iframe"
    :class="className"
    :src="loadingSrc"
    frameborder="0"
  ></iframe>
</template>

<script setup lang="ts">
import { Loading } from '@/utils/Const';

interface Props {
  visible?: boolean;
  className?: string;
  loadingSrc?: string;
}

const props = withDefaults(defineProps<Props>(), {
  visible: true,
  className: 'flex-1',
  loadingSrc: Loading.IFRAMESRC,
});
</script>

<style scoped lang="scss">
.loading-iframe {
  border: none;
}
</style>
