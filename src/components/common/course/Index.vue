<template>
  <!-- 课程卡片组件 -->
  <div class="relative flex flex-row gap-5 p-6 content cursor-pointer" @click="handleCourseClick">
    <div
      v-if="route.name === 'Home'"
      class="absolute flex items-center justify-center gap-1 h-6 px-2 text-sm text-white rounded-lg top-2 right-2 z-10 bg-black/50"
    >
      <ElIcon class="!text-xs">
        <component :is="isCourseActive ? Unlock : Lock" />
      </ElIcon>
      {{ isCourseActive ? '已激活' : '未激活' }}
    </div>
    <img class="cover" :src="courseInfo.courseCover || CourseCover" alt="" />
    <div class="flex flex-col justify-between info flex-1">
      <div class="mb-4 text-xl font-medium title text-50">
        {{ courseInfo.courseName || '人工智能课程' }}
      </div>
      <div class="mb-3 text-base msg text-100 min-h-16">
        {{
          courseInfo.courseIntroduce ||
          '想亲手搭建智能机器人？想让代码实现人脸识别、自动驾驶模拟？来解锁青少年人工智能趣味课堂！告别枯燥理论，从积木式编程入门，到 AI 模型训练实操，沉浸式玩转图像识别、语音交互、智能小车等趣味项目。专业导师手把手指导，将抽象算法转化为看得见的创意成果想亲手搭建智能机器人？想让代码实现人脸识别、自动驾驶模拟？来解锁青少年人工智能趣味课堂！告别枯燥理论，从积木式编程入门，到 AI 模型训练实操，沉浸式玩转图像识别、语音……'
        }}
      </div>
      <!-- 课程有效期 -->
      <div class="mb-4 text-sm validity-time text-200">有效期至2026-12-17</div>
      <div class="grid grid-cols-4 gap-4 course-info-card">
        <div
          class="flex flex-col gap-1 p-3 bg-white shadow-md rounded-lg info-item mouse-hover-float-shadow"
          :class="{ 'is-tablet': isTablet() }"
          v-for="item in cardList"
          :key="item.title"
        >
          <div class="flex items-center gap-2 icon-layout text-100">
            <img class="size-5" :src="item.icon" alt="" />
            <span class="text-100">{{ item.title }}</span>
          </div>
          <span class="font-medium leading-7 content text-50">{{ item.content }}</span>
        </div>
      </div>
    </div>

    <!-- 课程回顾按钮 -->
    <div v-if="route.name === 'CourseDetail' && isStudent() && !isPseudoLive" class="review-btn">
      <ElButton type="primary" plain @click="handleReview">课程回顾</ElButton>
    </div>
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useCourseStore, useLayoutStore } from '@/stores';
import useUserStore from '@/stores/user';
import CourseCover from '@/assets/images/home/课程封面.png';
import { checkNeedOpenActivationModal } from '@/utils/user';
import { isAdmin, isStudent } from '@/utils';
import { isTablet } from '@/utils/device';
import { Lock, Unlock } from '@element-plus/icons-vue';

const router = useRouter();
const route = useRoute();

const courseStore = useCourseStore();
const layoutStore = useLayoutStore();
const userStore = useUserStore();
const { courseInfo, coursewareInfo } = storeToRefs(courseStore);

const props = defineProps<{
  courseInfoCardList?: { icon: string; title: string; content: string }[];
}>();

const emit = defineEmits<{}>();

const isPseudoLive = computed(() => courseInfo.value.courseType === 1);
const isCourseActive = computed(() => courseInfo.value.rawData?.isActive == 1);

const cardList = computed(() => {
  let list = props.courseInfoCardList || [];
  const periods = list.find((item) => item.title === '课时数');
  if (periods) {
    periods.content = `${courseInfo.value.periods}`;
  }

  const courseCount = list.find((item) => item.title === '资源数');
  if (courseCount) {
    courseCount.content = `${courseInfo.value.resourceCount || 0}`;
  }

  const participantCount = list.find((item) => item.title === '参与人数');
  if (participantCount) {
    participantCount.content = `${2046 + courseInfo.value.participantCount}`;
  }

  const completionRate = list.find((item) => item.title === '完成度');
  if (completionRate) {
    completionRate.content = `${courseInfo.value.completeRate || 0}%`;
  }

  return list;
});

/**
 * 课程回顾处理
 */
function handleReview() {
  router.push({
    name: 'CourseReview',
    params: {
      id: route.params.id || '',
    },
  });
}

/** 点击课程卡片跳转详情（仅首页生效） */
function handleCourseClick() {
  if (route.name !== 'Home') return;
  // 管理员默认拥有全部激活权限
  if (isAdmin()) {
    router.push({ name: 'CourseDetail', params: { id: courseInfo.value.id || '' } });
    return;
  }
  if (checkNeedOpenActivationModal()) {
    layoutStore.activeCodeDialogVisible = true;
    return;
  }
  const grade = courseInfo.value.grade;
  if (grade && !userStore.activatedGradeTitles.includes(grade)) {
    layoutStore.activeCodeDialogVisible = true;
    return;
  }
  router.push({ name: 'CourseDetail', params: { id: courseInfo.value.id || '' } });
}

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
