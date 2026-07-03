<template>
  <div class="flex flex-col flex-1 p-4 teacher-course-manage-layout">
    <TeacherRouteBreadcrumb />

    <div class="flex flex-1 wrapper" v-loading="loading">
      <div
        v-if="route.name === 'CourseManage'"
        class="flex-1 p-6 overflow-auto bg-white hide-scrollbar course-list-layout rounded-2xl size-full flex flex-col"
      >
        <div class="flex items-center justify-between course-list-header">
          <ElButton type="primary" @click="handleCreateCourse">
            <span>创建课程</span>
          </ElButton>
          <div class="filter-layout flex gap-4">
            <ElSelect clearable class="!w-40 !h-8" v-model="gradeFilter" placeholder="等级筛选">
              <ElOption v-for="level in courseLevelList" :key="level.id" :value="level.title">
                {{ level.title }}
              </ElOption>
            </ElSelect>
            <ElSelect class="!w-40 !h-8" v-model="courseCategory" placeholder="分类筛选" clearable>
              <ElOption
                v-for="category in courseCategoryOptions"
                :key="category.id"
                :value="category.id"
                :label="category.title"
              >
                {{ category.title }}
              </ElOption>
            </ElSelect>
          </div>
        </div>
        <!-- grid布局并一行四个，且始终两端对齐 -->
        <div
          v-if="courseListComputed.length"
          class="grid grid-cols-4 grid-flow-row justify-between gap-6 course-list-body mt-[18px]"
        >
          <div
            class="flex flex-col p-4 bg-white border gap-3 border-gray-300 border-solid course-list-item rounded-2xl w-[372px] h-[294px] hover:border-[var(--el-color-primary)]"
            :class="{ 'is-tablet': isTablet() }"
            v-for="course in courseListComputed"
            :key="course.id"
          >
            <div
              class="relative overflow-hidden cover-layout rounded-xl cursor-pointer"
              @click="getCourseDetail(course.id!, 'view', course)"
            >
              <img class="w-[340px] h-[192px]" :src="course.cover || CourseDefaultCover" alt="" />
              <!-- 激活状态 -->
              <span
                class="absolute top-0 right-0 h-[24px] px-2 bg-slate-500 opacity-80 text-center rounded-bl-2xl text-white text-sm flex items-center justify-center gap-1"
              >
                <ElIcon class="!text-xs">
                  <component :is="course.isActive === 1 ? Unlock : Lock" />
                </ElIcon>
                {{ course.isActive === 1 ? '已激活' : '未激活' }}
              </span>
            </div>
            <div class="relative flex flex-col gap-2 info-layout">
              <div class="flex gap-2 title-layout">
                <ElTag
                  class="!border-0 !rounded-md"
                  :style="{ backgroundColor: 'var(--bg-tagBg)' }"
                >
                  {{ course.periods || 0 }}课时
                </ElTag>
                <span class="title">{{ course.title }}</span>
              </div>
              <div
                class="time text-200"
                :class="{ 'has-control': course.courseCategory !== 1 || isAdmin() }"
              >
                更新时间：{{ course.updateTime }}
              </div>

              <div
                v-if="course.courseCategory !== 1 || isAdmin()"
                class="absolute bottom-0 flex items-center justify-between w-full h-6 bg-white opacity-0 control"
              >
                <div
                  class="cursor-pointer left hover:opacity-80"
                  @click="updateCourseState(course)"
                >
                  <!-- 0：发布，1：未发布 -->
                  {{ course.state === 0 ? '取消发布' : '发布' }}
                </div>
                <div class="flex items-center gap-2 text-xl right">
                  <ElTooltip content="编辑">
                    <span class="cursor-pointer" @click="getCourseDetail(course.id!, 'edit')"
                      ><ElIcon> <Edit /> </ElIcon
                    ></span>
                  </ElTooltip>
                  <ElTooltip content="复制">
                    <span class="cursor-pointer" @click="copyCourse(course.id!)"
                      ><ElIcon> <CopyDocument /> </ElIcon
                    ></span>
                  </ElTooltip>
                  <ElTooltip content="分享">
                    <span class="cursor-pointer" @click="openShareDialog(course)"
                      ><ElIcon> <Share /> </ElIcon
                    ></span>
                  </ElTooltip>
                  <ElTooltip content="删除">
                    <span class="cursor-pointer" @click="deleteCourse(course.id!)"
                      ><ElIcon> <Delete /> </ElIcon
                    ></span>
                  </ElTooltip>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="h-full flex items-center justify-center">
          <ElEmpty description="暂无课程" />
        </div>
        <!-- 分页器 -->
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
      <RouterView v-else />
    </div>

    <!-- 分享课程弹窗 -->
    <ElDialog
      v-model="shareDialogVisible"
      title="分享课程"
      width="480px"
      align-center
      :close-on-click-modal="false"
      class="share-dialog"
    >
      <ElForm ref="shareFormRef" :model="shareForm" :rules="shareFormRules" label-position="top">
        <ElFormItem label="教师账号" prop="teacherAccount" required>
          <ElInput
            v-model="shareForm.teacherAccount"
            placeholder="请输入教师账号，多个以逗号分隔"
            clearable
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="shareDialogVisible = false">取消</ElButton>
        <ElButton type="primary" :loading="shareLoading" @click="handleShareCourse">
          确定分享
        </ElButton>
      </template>
    </ElDialog>
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import { CopyDocument, Delete, Edit, Lock, Share, Unlock } from '@element-plus/icons-vue';
import TeacherRouteBreadcrumb from '@/components/common/teacher-route-breadcrumb/Index.vue';
import {
  getCourseListService,
  getCourseDetailService,
  copyCourseService,
  deleteCourseService,
  updateCourseStateService,
  shareCourseService,
} from '@/api';
import { useCourseStore, useLayoutStore } from '@/stores';
import type { CourseDetail, CourseListParams } from '@/types/modules/api/course';
import { ElMessage } from 'element-plus';
import { isAdmin } from '@/utils';
import { isTablet } from '@/utils/device';
import CourseDefaultCover from '@/assets/images/course/课程默认封面.png';

const courseCategoryOptions = [
  {
    id: 2,
    title: '个人课程',
  },
  {
    id: 1,
    title: '官方课程',
  },
];

const courseStore = useCourseStore();
const layoutStore = useLayoutStore();

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const route = useRoute();
const router = useRouter();

const params = reactive<CourseListParams>({
  current: 1,
  size: 8,
  params: {
    title: '',
    grade: '',
  },
  t: new Date().getTime(),
});
const loading = ref(false);
const total = ref(0);

const gradeFilter = ref('');
const courseCategory = ref<number>();

// 筛选条件变化时重置分页并重新请求
watch([gradeFilter, courseCategory], () => {
  params.current = 1;
  getList();
});

const { courseList, courseLevelList } = storeToRefs(courseStore);

const filteredTotal = computed(() => {
  // 等级筛选通过API传参，总数由后端返回；分类筛选仍在前端，需要特殊处理
  const hasCategoryFilter = courseCategory.value;
  return hasCategoryFilter ? courseListComputed.value.length : total.value;
});

const courseListComputed = computed(() => {
  let list = courseList.value;

  // 按分类筛选（前端过滤，API不支持courseCategory参数）
  if (courseCategory.value) {
    list = list.filter((course) => course.courseCategory === courseCategory.value);
  }

  return list;
});

// 监听路由变化
watch(
  () => route.name,
  (newName) => {
    // 当路由回到课程管理主页时，重新获取列表
    if (newName === 'CourseManage') {
      getList();
    }
  },
  {
    immediate: true,
  },
);

function handleCreateCourse() {
  // 先清空课程信息
  courseStore.resetCourseInfo();
  router.push({ name: 'CreateCourse' });
}

function getList() {
  loading.value = true;
  // 同步等级筛选到 API 参数
  params.params.grade = gradeFilter.value || '';
  getCourseListService(params)
    .then((res) => {
      if (res.code === 0) {
        courseList.value = res.data?.records || [];
        total.value = res.data?.total || 0;
      }
    })
    .finally(() => {
      setTimeout(() => {
        loading.value = false;
      }, 200);
    });
}

function handleCurrentChange() {
  getList();
}

/**
 * 获取课程详情
 * @param id 课程id
 * @param type 获取结束进行什么操作（edit：编辑，view：查看，copy：复制）
 */
function getCourseDetail(id: string, type: 'edit' | 'view' | 'copy', course?: CourseDetail) {
  if (type === 'edit') {
    router.push({ name: 'CreateCourse', params: { id } });
  } else if (type === 'view') {
    if (course?.isActive === 0) {
      layoutStore.activeCodeDialogVisible = true;
      return;
    }
    router.push({ name: 'TeacherCourseDetail', params: { id } });
  }
}

/**
 * 复制课程
 */
function copyCourse(id: string) {
  if (id) {
    loading.value = true;

    // 发起请求
    copyCourseService(id)
      .then((res) => {
        if (res.code === 0) {
          getList();
          nextTick(() => {
            ElMessage.success(res.msg || '复制成功');
          });
        }
      })
      .finally(() => {
        loading.value = false;
      });
  }
}

/**
 * 更新课程状态
 * @param course 课程信息
 */
function updateCourseState(course: CourseDetail) {
  if (course.id) {
    const { state } = course;
    loading.value = true;
    updateCourseStateService(course.id)
      .then((res) => {
        if (res.code === 0) {
          const msg = state ? '发布成功' : '取消发布成功';
          ElMessage.success(msg);
          course.state = Number(!state);
        }
      })
      .finally(() => {
        loading.value = false;
      });
  }
}

/**
 * 删除课程
 */
function deleteCourse(id: string) {
  ElMessageBox.confirm('确定要删除吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      loading.value = true;

      deleteCourseService([id])
        .then((res) => {
          if (res.code === 0) {
            ElMessage.success('删除成功');
            getList();
          }
        })
        .finally(() => {
          loading.value = false;
        });
    })
    .catch(() => {});
}

// 分享课程相关状态
const shareDialogVisible = ref(false);
const shareLoading = ref(false);
const shareFormRef = ref();
const shareFormRules = {
  teacherAccount: [
    {
      required: true,
      validator: (_rule: any, value: string, callback: any) => {
        const accounts = value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        if (accounts.length === 0) {
          callback(new Error('请输入教师账号'));
        } else {
          callback();
        }
      },
      trigger: 'blur',
    },
  ],
};
const shareForm = reactive({
  courseId: '',
  courseTitle: '',
  teacherAccount: '',
});

/**
 * 打开分享弹窗
 */
function openShareDialog(course: CourseDetail) {
  shareForm.courseId = course.id || '';
  shareForm.courseTitle = course.title || '';
  shareForm.teacherAccount = '';
  shareFormRef.value?.resetFields();
  shareDialogVisible.value = true;
}

/**
 * 确认分享课程
 */
async function handleShareCourse() {
  const valid = await shareFormRef.value?.validate().catch(() => false);
  if (!valid) return;
  shareLoading.value = true;
  const teacherAccounts = shareForm.teacherAccount
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  shareCourseService({
    courseId: shareForm.courseId,
    teacherAccounts,
  })
    .then((res) => {
      if (res.code === 0) {
        ElMessage.success(res.msg || '分享成功');
        shareDialogVisible.value = false;
      }
    })
    .finally(() => {
      shareLoading.value = false;
    });
}

onMounted(() => {});

// 激活成功后刷新课程列表
watch(
  () => layoutStore.activationSuccess,
  (val) => {
    if (val) {
      getList();
      layoutStore.activationSuccess = false;
    }
  },
);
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

    &:hover:not(.is-tablet) {
      .time.has-control {
        visibility: hidden;
      }
      .control {
        transform: translateY(0);
        opacity: 1;
      }
    }

    &.is-tablet {
      .control {
        transform: translateY(0);
        opacity: 1;
      }
    }
  }
}
</style>
