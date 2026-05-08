<template>
  <div class="flex flex-row gap-5 p-6 content">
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
          v-for="item in cardList"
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

    <!-- 课程回顾按钮 -->
    <div v-if="route.name === 'CourseDetail'" class="review-btn">
      <ElButton type="primary" plain @click="handleReview">课程回顾</ElButton>
    </div>
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useCourseStore } from '@/stores';
import CourseCover from '@/assets/images/home/课程封面.png';

const router = useRouter();
const route = useRoute();

const courseStore = useCourseStore();
const { courseInfo, coursewareInfo, courseResourceCountComputed } = storeToRefs(courseStore);

const props = defineProps<{
  courseInfoCardList?: { icon: string; title: string; content: string }[];
}>();

const emit = defineEmits<{}>();

const cardList = computed(() => {
  let list = props.courseInfoCardList || [];
  const periods = list.find(item => item.title === '课时数');
  if (periods) {
    periods.content = `${courseInfo.value.periods}`;
  }

  const courseCount = list.find(item => item.title === '课件数');
  if (courseCount) {
    courseCount.content = `${courseResourceCountComputed.value}`;
  }

  const participantCount = list.find(item => item.title === '参与人数');
  if (participantCount) {
    participantCount.content = `${courseInfo.value.participantCount}`;
  }

  const completionRate = list.find(item => item.title === '完成度');
  if (completionRate) {
    completionRate.content = `${courseInfo.value.completionRate}%`;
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
      id: route.params.id || ''
    }
  })
}

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
