<template>
  <div class="flex flex-col flex-1 p-4 teacher-course-manage-layout">
    <TeacherRouteBreadcrumb />

    <div class="flex flex-1 wrapper">
      <div
        v-show="route.name === 'CourseManage'"
        class="flex-1 p-6 overflow-auto bg-white hide-scrollbar course-list-layout rounded-2xl size-full"
      >
        <div class="flex items-center justify-between course-list-header">
          <ElButton type="primary" @click="router.push({ name: 'CreateCourse' })">
            <span>创建课程</span>
          </ElButton>
          <ElSelect class="!w-40 !h-8" v-model="selectedOption" placeholder="等级筛选">
            <ElOption value="1">Option 1</ElOption>
            <ElOption value="2">Option 2</ElOption>
          </ElSelect>
        </div>
        <div class="grid grid-cols-4 gap-6 course-list-body mt-[18px]">
          <div
            class="flex flex-col p-4 bg-white border gap-3 border-gray-300 border-solid course-list-item rounded-2xl w-[372px] h-[294px]"
            v-for="course in courseList"
            :key="course.id"
          >
            <div class="relative overflow-hidden cover-layout rounded-xl">
              <img class="w-[340px] h-[192px]" :src="course.cover" alt="" />
              <!-- 课程数量 -->
              <span
                class="absolute top-0 right-0 h-[24px] w-[52px] bg-slate-500 opacity-80 text-center rounded-bl-2xl text-white text-sm flex items-center justify-center"
                >{{ course.lessonCount }}节课</span
              >
            </div>
            <div class="relative flex flex-col gap-2 info-layout">
              <div class="flex gap-2 title-layout">
                <ElTag
                  v-if="course.isPublished"
                  class="!border-0"
                  :style="{ backgroundColor: 'var(--bg-tagBg)' }"
                >
                  <span>已发布</span>
                </ElTag>
                <span class="title">{{ course.title }}</span>
              </div>
              <div class="time text-200">更新时间：{{ course.updatedAt }}</div>

              <div
                class="absolute bottom-0 flex items-center justify-between w-full h-6 bg-white opacity-0 control"
              >
                <div class="cursor-pointer left hover:opacity-80">
                  {{ course.isPublished ? '取消发布' : '发布' }}
                </div>
                <div class="flex items-center gap-2 text-xl right">
                  <ElTooltip content="复制">
                    <span class="cursor-pointer"
                      ><ElIcon> <CopyDocument /> </ElIcon
                    ></span>
                  </ElTooltip>
                  <ElTooltip content="删除">
                    <span class="cursor-pointer"
                      ><ElIcon> <Delete /> </ElIcon
                    ></span>
                  </ElTooltip>
                  <ElTooltip content="编辑">
                    <span class="cursor-pointer"
                      ><ElIcon> <Edit /> </ElIcon
                    ></span>
                  </ElTooltip>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <RouterView v-show="route.name !== 'CourseManage'" />
    </div>
  </div>
</template>
<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { random, uniqueId } from 'lodash-es';
import { CopyDocument, Delete, Edit } from '@element-plus/icons-vue';
import TeacherRouteBreadcrumb from '@/components/common/teacher-route-breadcrumb/Index.vue';
import defaultCover from '@/assets/images/home/考试封面.png';

interface Course {
  id: string;
  title: string;
  isPublished: boolean;
  updatedAt: string;
  lessonCount: number;
  cover: string;
  level: number;
}

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const route = useRoute();
const router = useRouter();

const selectedOption = ref('');
const courseList = ref<Course[]>([]);

onMounted(() => {
  new Array(15).fill(0).forEach(() => {
    courseList.value.push({
      id: uniqueId('course-'),
      title: 'Course Title',
      isPublished: random(0, 1) === 1,
      updatedAt: '2023-04-01',
      lessonCount: 10,
      cover: defaultCover,
      level: random(1, 3),
    });
  });
});
</script>
<style scoped lang="scss">
.teacher-course-manage-layout {
  .wrapper {
    max-height: calc(100% - 33px);
  }

  .course-list-item {
    .control {
      transform: translateY(100%);
      transition: all 0.3s ease-in-out;

      .left {
        color: var(--el-color-primary);
      }

      .right {
        span {
          line-height: 1;
          &:hover {
            color: var(--el-color-primary);
          }
        }
      }
    }

    &:hover {
      .time {
        visibility: hidden;
      }
      .control {
        transform: translateY(0);
        opacity: 1;
      }
    }
  }
}
</style>
