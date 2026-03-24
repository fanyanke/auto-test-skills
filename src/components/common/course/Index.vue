<template>
  <div class="flex flex-row gap-5 p-6 content">
    <img class="cover" :src="courseInfo.courseCover || CourseCover" alt="" />
    <div class="flex flex-col justify-between info flex-1">
      <div class="mb-4 text-xl font-medium title text-50">{{ courseInfo.courseName }}</div>
      <div class="mb-3 text-base msg text-100 min-h-16">
        {{ courseInfo.courseIntroduce }}
      </div>
      <!-- 课程有效期 -->
      <div class="mb-4 text-sm validity-time text-200">有效期至2025-12-17</div>
      <div class="grid grid-cols-4 gap-4 course-info-card">
        <div
          class="flex flex-col gap-1 p-3 bg-white shadow-md rounded-lg info-item mouse-hover-float-shadow"
          v-for="item in courseInfoCardList"
          :key="item.content"
        >
          <div class="flex items-center gap-2 icon-layout text-100">
            <img class="size-5" :src="item.icon" alt="" />
            <span class="text-100">{{ item.title }}</span>
          </div>
          <span class="font-medium leading-7 content text-50">{{ item.content }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useCourseStore } from '@/stores';
import CourseCover from '@/assets/images/home/课程封面.png';

const courseStore = useCourseStore();
const { courseInfo, coursewareInfo } = storeToRefs(courseStore);

const props = defineProps<{
  courseInfoCardList?: { icon: string; title: string; content: string }[];
}>();

const emit = defineEmits<{}>();

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
