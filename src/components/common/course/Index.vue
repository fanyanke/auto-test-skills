<template>
  <div class="flex flex-row gap-5 p-6 content">
    <img class="cover" :src="CourseCover" alt="" />
    <div class="flex flex-col justify-between info">
      <div class="mb-4 text-xl font-medium title text-50">人工智能课程</div>
      <div class="mb-3 text-base msg text-100">
        想亲手搭建智能机器人？想让代码实现人脸识别、自动驾驶模拟？来解锁青少年人工智能趣味课堂！告别枯燥理论，从积木式编程入门，到
        AI
        模型训练实操，沉浸式玩转图像识别、语音交互、智能小车等趣味项目。专业导师手把手指导，将抽象算法转化为看得见的创意成果……
      </div>
      <!-- 课程有效期 -->
      <div class="mb-4 text-sm validity-time text-200">有效期至2025-12-17</div>
      <div class="grid grid-cols-4 gap-4 course-info-card">
        <div
          class="flex flex-col gap-1 p-3 bg-white rounded-lg info-item mouse-hover-float-shadow"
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
const props = defineProps<{
  CourseCover: string;
  courseInfoCardList: { icon: string; title: string; content: string }[];
}>();

const emit = defineEmits<{}>();

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
