<template>
  <div class="teacher-course-detail-layout p-6 bg-white rounded-2xl w-full">
    <CoursePage />
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import CoursePage from '@/components/common/course/CoursePage.vue';
import { useCourseStore } from '@/stores';
import { getCourseDetailService } from '@/api';

const route = useRoute();
const router = useRouter();

const courseStore = useCourseStore();
const { courseInfo, coursewareInfo } = storeToRefs(courseStore);

const loading = ref(false);

onMounted(() => {
  loading.value = true;
  // 优先检查courseInfo中的id是否与路由中params的id一致
  if (courseInfo.value.id === route.params.id) {
    loading.value = false;
  } else {
    if (!route.params.id) {
      // 没有参数调回课程列表
      router.push({ name: 'CourseManage' });
      return;
    }
    const id = route.params.id as string;
    getCourseDetailService({ id })
      .then(res => {
        if (res.code === 0) {
          if (res.data) {
            courseStore.convertInterfaceToCourseInfo(res.data);
            console.log(courseInfo.value, coursewareInfo.value, '课件信息');
          }
        }
      })
      .finally(() => {
        loading.value = false;
      });
  }
});
</script>

<style scoped lang="scss">
.teacher-course-detail-layout {
  :deep(.course-page-layout) {
    .cover {
      min-width: 425px;
    }
  }
}
</style>
