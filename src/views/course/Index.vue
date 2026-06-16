<template>
  <div v-loading="loading" class="course-layout main-center-layout">
    <!-- 课程列表 -->
    <div
      v-show="route.name === 'Course'"
      class="w-full p-6 overflow-auto course-main hide-scrollbar flex flex-col"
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
          <ElSelect clearable placeholder="等级筛选" v-model="selectedOption">
            <ElOption
              v-for="option in courseLevelList"
              :key="option.id"
              :label="option.title"
              :value="option.title"
            />
          </ElSelect>
        </div>
      </div>

      <!-- 课程卡片区域（可滚动） -->
      <div class="flex-1 overflow-y-auto hide-scrollbar pt-6">
        <div v-if="courseInfoList.length" class="grid grid-cols-4 gap-5 course-list-layout">
          <div
            class="course-item w-[373px] h-[380px] p-5 flex flex-col bg-white rounded-lg justify-between"
            v-for="courseInfo in courseInfoList"
            :key="courseInfo.id"
          >
            <div class="cover w-[333px] h-[187px] relative rounded-lg overflow-hidden">
              <img class="size-full" :src="courseInfo.cover || CourseCoverImg" alt="" />
              <div
                class="absolute flex items-center justify-center gap-1 h-6 px-2 text-sm text-white tag top-2 right-2"
              >
                <ElIcon class="!text-xs">
                  <component :is="courseInfo.isActive === 1 ? Unlock : Lock" />
                </ElIcon>
                {{ courseInfo.isActive === 1 ? '已激活' : '未激活' }}
              </div>
            </div>
            <div class="flex flex-col justify-between flex-1 info">
              <div class="flex items-center gap-2 max-w-full mt-4">
                <ElTag
                  v-if="courseInfo.courseCategory"
                  class="!border-0 !rounded-md"
                  :style="{ backgroundColor: 'var(--bg-tagBg)' }"
                >
                  {{ courseInfo.courseCategory === 1 ? '平台' : '自创' }}
                </ElTag>
                <span class="text-xl title text-50 text-ellipsis">{{ courseInfo.title }}</span>
              </div>
              <div class="max-w-full mt-3 msg text-base text-100 text-ellipsis-2">
                {{ courseInfo.content }}
              </div>
              <div class="flex items-center mt-4 text-sm progress text-200">
                <span class="flex items-center gap-[2px]">
                  <TimeIcon class="size-4" />{{ courseInfo.periods }}课时</span
                >
                <span class="flex items-center gap-[2px] ml-3">
                  <PrecentIcon class="size-4" />完成度:
                  {{ isStudent() ? courseInfo.completeRate || 0 : 0 }}%</span
                >
                <ElButton class="ml-auto" type="primary" @click="handleViewDetails(courseInfo)"
                  >查看详情</ElButton
                >
              </div>
            </div>
          </div>
        </div>
        <ElEmpty v-else class="h-full" description="暂无课程"></ElEmpty>
      </div>

      <!-- 分页器（固定底部） -->
      <div class="flex justify-center mt-auto pt-4" v-if="filteredTotal">
        <ElPagination
          v-model:current-page="params.current"
          :page-size="params.size"
          :total="filteredTotal"
          layout="total, prev, pager, next"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <RouterView />
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { Lock, Unlock } from '@element-plus/icons-vue';
import { useRouter, useRoute } from 'vue-router';
import CourseCoverImg from '@/assets/images/home/课程封面.png';
import PrecentIcon from '@/components/icons/Precent.vue';
import TimeIcon from '@/components/icons/Time.vue';
import { useCourseStore, useLayoutStore } from '@/stores';
import { getCourseListService, getStudentCourseListService } from '@/api';
import type { CourseListParams, CourseDetail } from '@/types/modules/api/course';
import { checkNeedOpenActivationModal } from '@/utils/user';
import { isStudent } from '@/utils';
import useUserStore from '@/stores/user';

type BtnInfo = {
  id: number;
  name: string;
};

const courseStore = useCourseStore();
const layoutStore = useLayoutStore();
const userStore = useUserStore();
const { courseLevelList } = storeToRefs(courseStore);

const router = useRouter();
const route = useRoute();

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const params = reactive<CourseListParams>({
  current: 1,
  size: 8,
  params: {
    title: '',
    level: '',
  },
  t: new Date().getTime(),
});

const loading = ref(true);
const total = ref(0);
// 防止 getCourseList 内部设置 selectedOption 时触发 watch 循环
const isUpdatingFromApi = ref(false);

const currentBtnIndex = ref<number>(0);
const btnInfoList = ref<BtnInfo[]>([
  { id: 0, name: '全部' },
  { id: 1, name: '平台课程' },
  { id: 2, name: '教师自创' },
]);

const selectedOption = ref<string>();

const courseList = ref<CourseDetail[]>([]);

const courseInfoList = computed(() => {
  let filteredCourseList: CourseDetail[] = [];
  if (currentBtnIndex.value === 0) {
    filteredCourseList = courseList.value.filter((courseInfo) => {
      return courseInfo.grade === selectedOption.value || !selectedOption.value;
    });
  } else if (currentBtnIndex.value === 1) {
    // 使用courseCategory(课程分类)区分平台课程和教师自创（课程分类 1:平台课程, 2:教师自创）
    filteredCourseList = courseList.value.filter(
      (courseInfo) =>
        courseInfo.courseCategory === 1 &&
        (courseInfo.grade === selectedOption.value || !selectedOption.value),
    );
  } else if (currentBtnIndex.value === 2) {
    filteredCourseList = courseList.value.filter(
      (courseInfo) =>
        courseInfo.courseCategory === 2 &&
        (courseInfo.grade === selectedOption.value || !selectedOption.value),
    );
  }
  setTimeout(() => {
    loading.value = false;
  }, 500);
  return filteredCourseList;
});

const filteredTotal = computed(() => {
  // 没有筛选条件时使用后端返回的总数，有筛选条件时使用前端筛选后的列表长度
  const hasFilter = currentBtnIndex.value !== 0 || selectedOption.value;
  return hasFilter ? courseInfoList.value.length : total.value;
});

/**
 * 点击课程类型按钮回调
 * @param btnInfo
 */
function handleBtnClick(btnInfo: BtnInfo) {
  currentBtnIndex.value = btnInfo.id;
}

function handleViewDetails(courseInfo: CourseDetail) {
  // 用户未激活或课件未激活，弹出激活码弹窗
  if (checkNeedOpenActivationModal() || courseInfo.isActive === 0) {
    layoutStore.activeCodeDialogVisible = true;
    return;
  }
  router.push({ name: 'CourseDetail', params: { id: String(courseInfo.id) } });
}

function getCourseList() {
  loading.value = true;
  // 此处需要根据角色调用不同接口，学生就调用学生专属接口，其它角色调用getCourseListService
  (isStudent() ? getStudentCourseListService : getCourseListService)(params)
    .then((res) => {
      if (res.code === 0) {
        courseList.value = res.data?.records || [];
        total.value = res.data?.total || 0;

        nextTick(() => {
          // 如果是学生且不在班级中，默认筛选当前激活内容最高等级的课程
          if (isStudent()) {
            const inClass = userStore.userInfo?.isInTheClass;
            if (!inClass) {
              const titles = userStore.activatedGradeTitles;
              // 取最后一个作为最高等级（等级列表通常按 L1、L2、L3... 排列）
              const highestGrade = titles[titles.length - 1];
              if (highestGrade) {
                isUpdatingFromApi.value = true;
                selectedOption.value = highestGrade;
                nextTick(() => {
                  isUpdatingFromApi.value = false;
                });
              }
            }
          }
        });
      }
    })
    .finally(() => {
      loading.value = false;
    });
}

function handleCurrentChange() {
  getCourseList();
}

onMounted(() => {
  if (!courseLevelList.value?.length) {
    courseStore.getCourseLevel();
  }

  getCourseList();
});

// 监听激活成功标记，刷新课程列表后重置
watch(
  () => layoutStore.activationSuccess,
  (val) => {
    if (val) {
      getCourseList();
      layoutStore.activationSuccess = false;
    }
  },
);

// 监听筛选条件变化，重置分页
watch([currentBtnIndex, selectedOption], () => {
  params.current = 1;
});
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

  :deep(.el-pagination) {
    .el-pager li {
      background: transparent;
    }

    .btn-prev,
    .btn-next {
      background: transparent;
    }
  }
}
</style>
