<template>
  <div
    v-loading="loading"
    class="p-6 overflow-y-auto course-detail-layout hide-scrollbar flex-1"
    :class="{
      'p-6': route.name === 'CourseManage',
      'bg-white': route.name === 'CourseManage',
      'rounded-lg': route.name === 'CourseManage',
    }"
  >
    <CoursePage> </CoursePage>
  </div>
</template>
<script setup lang="ts">
import { useRoute } from 'vue-router';
import CoursePage from '@/components/common/course/CoursePage.vue';
import { useCourseStore } from '@/stores';
import { getCourseDetailService } from '@/api';

const courseStore = useCourseStore();

const route = useRoute();
const loading = ref(false);

const props = defineProps<{
  id: string;
}>();

const emit = defineEmits<{}>();

onMounted(async () => {
  if (props.id) {
    loading.value = true;
    try {
      const res = await getCourseDetailService({ id: props.id });
      if (res.code === 0 && res.data) {
        courseStore.convertInterfaceToCourseInfo(res.data);
      }
    } finally {
      loading.value = false;
    }
  }
});
</script>
<style scoped lang="scss">
.course-detail-layout {
  :deep(.course-page-layout) {
    // width: 100%;

    .cover {
      width: 354px;
      height: 200px;
    }

    .validity-time {
      display: none;
    }
  }
}
</style>
