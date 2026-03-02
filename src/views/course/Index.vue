<template>
  <div v-loading="loading" class="course-layout main-center-layout">
    <!-- 课程列表 -->
    <div
      v-show="route.name === 'Course'"
      class="w-full p-6 overflow-y-auto course-main hide-scrollbar"
    >
      <!-- 顶部布局 -->
      <div class="flex justify-between top-layout">
        <!-- 按钮布局 -->
        <div class="flex items-center justify-between btns-layout">
          <ElButton
            class="!border-0"
            :type="currentBtnIndex === btnInfo.id ? 'primary' : ''"
            v-for="btnInfo in btnInfoList"
            :key="btnInfo.id"
            @click="handleBtnClick(btnInfo)"
            >{{ btnInfo.name }}</ElButton
          >
        </div>
        <!-- 筛选下拉布局 -->
        <div class="w-40 filter-layout">
          <ElSelect v-model="selectedOption">
            <ElOption
              v-for="option in optionList"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </ElSelect>
        </div>
      </div>

      <div class="grid grid-cols-4 gap-5 pt-6 course-list-layout">
        <div
          class="course-item w-[373px] h-[380px] p-5 flex flex-col bg-white rounded-lg justify-between"
          v-for="courseInfo in courseInfoList"
          :key="courseInfo.id"
        >
          <div class="cover w-[333px] h-[187px] relative">
            <img :src="courseInfo.cover" alt="" />
            <div
              class="absolute flex items-center justify-center w-12 h-6 text-sm text-white tag top-2 right-2"
            >
              {{ courseInfo.courseType }}
            </div>
          </div>
          <div class="flex flex-col justify-between flex-1 info">
            <div class="max-w-full mt-4 text-2xl title text-50 text-ellipsis">
              {{ courseInfo.name }}
            </div>
            <div class="max-w-full mt-3 msg text-l text-100 text-ellipsis-2">
              {{ courseInfo.msg }}
            </div>
            <!-- 进度 -->
            <div class="flex items-center mt-4 text-sm progress text-200">
              <span class="flex items-center gap-[2px]"
                ><TimeIcon class="size-4" />{{ courseInfo.lesson }}课时</span
              >
              <span class="flex items-center gap-[2px] ml-3"
                ><PrecentIcon class="size-4" />完成度: {{ courseInfo.progress }}</span
              >
              <ElButton class="ml-auto" type="primary" @click="handleViewDetails(courseInfo)"
                >查看详情</ElButton
              >
            </div>
          </div>
        </div>
      </div>
    </div>

    <RouterView />
  </div>
</template>
<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router';
import CourseCoverImg from '@/assets/images/home/课程封面.png';
import PrecentIcon from '@/components/icons/Precent.vue';
import TimeIcon from '@/components/icons/Time.vue';

type BtnInfo = {
  id: number;
  name: string;
};

type CourseInfo = {
  id: number;
  name: string;
  cover: string;
  courseType: '平台' | '自创';
  msg: string;
  // 课时
  lesson: number;
  // 完成度
  progress: string;
};

const COURSELIST: CourseInfo[] = [
  {
    id: 1,
    name: '课程一',
    cover: CourseCoverImg,
    courseType: '平台',
    msg: '本课程全面介绍计算机科学的核心概念，涵盖算法、数据结构、操作系统等基础知识。',
    lesson: 24,
    progress: '20%',
  },
  {
    id: 2,
    name: '课程二',
    cover: CourseCoverImg,
    courseType: '自创',
    msg: '本课程全面介绍计算机科学的核心概念，涵盖算法、数据结构、操作系统等基础知识。',
    lesson: 24,
    progress: '20%',
  },
  {
    id: 3,
    name: '课程三',
    cover: CourseCoverImg,
    courseType: '平台',
    msg: '本课程全面介绍计算机科学的核心概念，涵盖算法、数据结构、操作系统等基础知识。',
    lesson: 24,
    progress: '20%',
  },
  {
    id: 4,
    name: '课程四',
    cover: CourseCoverImg,
    courseType: '自创',
    msg: '本课程全面介绍计算机科学的核心概念，涵盖算法、数据结构、操作系统等基础知识。',
    lesson: 24,
    progress: '20%',
  },
  {
    id: 5,
    name: '课程五',
    cover: CourseCoverImg,
    courseType: '平台',
    msg: '这是一门课程',
    lesson: 24,
    progress: '20%',
  },
  {
    id: 6,
    name: '课程六',
    cover: CourseCoverImg,
    courseType: '自创',
    msg: '这是一门课程',
    lesson: 24,
    progress: '20%',
  },
];

const router = useRouter();
const route = useRoute();

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const loading = ref(true);

const currentBtnIndex = ref<number>(0);
const btnInfoList = ref<BtnInfo[]>([
  { id: 0, name: '全部' },
  { id: 1, name: '平台课程' },
  { id: 2, name: '教师自创' },
]);

const selectedOption = ref<number>(1);
const optionList = ref([
  { value: 1, label: '等级筛选' },
  { value: 2, label: '选项二' },
  { value: 3, label: '选项三' },
]);

const courseInfoList = computed(() => {
  let filteredCourseList: CourseInfo[] = [];
  if (currentBtnIndex.value === 0) {
    filteredCourseList = COURSELIST;
  } else if (currentBtnIndex.value === 1) {
    filteredCourseList = COURSELIST.filter(courseInfo => courseInfo.courseType === '平台');
  } else if (currentBtnIndex.value === 2) {
    filteredCourseList = COURSELIST.filter(courseInfo => courseInfo.courseType === '自创');
  }
  setTimeout(() => {
    loading.value = false;
  }, 500);
  return filteredCourseList;
});

/**
 * 点击课程类型按钮回调
 * @param btnInfo
 */
function handleBtnClick(btnInfo: BtnInfo) {
  currentBtnIndex.value = btnInfo.id;
}

function handleViewDetails(courseInfo: CourseInfo) {
  router.push({ name: 'CourseDetail', params: { id: String(courseInfo.id) } });
}

onMounted(() => {});
</script>
<style scoped lang="scss">
.course-layout {
  .top-layout {
    .btns-layout {
      .el-button {
        background-color: transparent;
      }

      .el-button--primary {
        background-color: var(--el-color-primary);
        border-color: var(--el-color-primary);

        &:hover {
          background-color: var(--el-button-hover-border-color);
          border-color: var(--el-button-hover-border-color);
        }
      }
    }

    .filter-layout {
      :deep(.el-select) {
        .el-select__wrapper {
          box-shadow: none;
        }
      }
    }
  }

  .course-list-layout {
    .course-item {
      .tag {
        background-color: rgba($color: #000000, $alpha: 0.5);
        border-radius: 12px;
      }
    }
  }
}
</style>
