<template>
  <div class="p-6 overflow-y-auto course-detail-layout hide-scrollbar">
    <CoursePage :courseInfoCardList="courseInfoCardList" :courseOutlineList="courseOutlineList">
    </CoursePage>
  </div>
</template>
<script setup lang="ts">
import CoursePage from '@/components/common/course/CoursePage.vue';

import CourseCountIcon from '@/assets/images/home/icon/课件数.svg';
import CourseTimeIcon from '@/assets/images/home/icon/课时数.svg';
import CourseParticipantIcon from '@/assets/images/home/icon/参与人数.svg';
import CourseCompletionIcon from '@/assets/images/home/icon/完成度.svg';

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const courseInfoCardList = ref([
  {
    icon: CourseTimeIcon,
    title: '课时数',
    content: '24',
  },
  {
    icon: CourseCountIcon,
    title: '课件数',
    content: '30',
  },
  {
    icon: CourseParticipantIcon,
    title: '参与人数',
    content: '100',
  },
  {
    icon: CourseCompletionIcon,
    title: '完成度',
    content: '20%',
  },
]);

const courseOutlineList = ref([
  {
    title: '课程介绍-1',
    resources: [
      {
        id: 1,
        name: '课程介绍.mp4',
        type: 'video',
        size: 1024,
        url: 'https://example.com/课程介绍.mp4',
      },
      {
        id: 2,
        name: '课程介绍.ppt',
        type: 'ppt',
        size: 2048,
        url: 'https://example.com/课程介绍.ppt',
      },
      {
        id: 3,
        name: '课程介绍.pdf',
        type: 'pdf',
        size: 3072,
        url: 'https://example.com/课程介绍.pdf',
      },
    ],
  },
  {
    title: '课程介绍-2',
    resources: [
      {
        id: 1,
        name: '课程介绍.mp4',
        type: 'video',
        size: 1024,
        url: 'https://example.com/课程介绍.mp4',
      },
      {
        id: 2,
        name: '课程介绍.ppt',
        type: 'ppt',
        size: 2048,
        url: 'https://example.com/课程介绍.ppt',
      },
      {
        id: 3,
        name: '课程介绍.pdf',
        type: 'pdf',
        size: 3072,
        url: 'https://example.com/课程介绍.pdf',
      },
    ],
  },
]);

onMounted(() => {});
</script>
<style scoped lang="scss">
.course-detail-layout {
}
</style>
