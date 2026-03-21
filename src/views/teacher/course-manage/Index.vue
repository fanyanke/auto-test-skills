<template>
  <div class="flex flex-col flex-1 p-4 teacher-course-manage-layout">
    <TeacherRouteBreadcrumb />

    <div class="flex flex-1 wrapper" v-loading="loading">
      <div
        v-show="route.name === 'CourseManage'"
        class="flex-1 p-6 overflow-auto cursor-pointer bg-white hide-scrollbar course-list-layout rounded-2xl size-full"
      >
        <div class="flex items-center justify-between course-list-header">
          <ElButton type="primary" @click="router.push({ name: 'CreateCourse' })">
            <span>创建课程</span>
          </ElButton>
          <ElSelect
            class="!w-40 !h-8"
            v-model="params.params.level"
            @change="getList"
            placeholder="等级筛选"
          >
            <ElOption v-for="level in courseLevelList" :key="level.id" :value="level.id">
              {{ level.title }}
            </ElOption>
          </ElSelect>
        </div>
        <div class="grid grid-cols-4 gap-6 course-list-body mt-[18px]">
          <div
            class="flex flex-col p-4 bg-white border gap-3 border-gray-300 border-solid course-list-item rounded-2xl w-[372px] h-[294px] hover:border-[var(--el-color-primary)]"
            v-for="course in courseList"
            :key="course.id"
          >
            <div
              class="relative overflow-hidden cover-layout rounded-xl"
              @click="getCourseDetail(course.id!, 'view')"
            >
              <img class="w-[340px] h-[192px]" :src="course.cover" alt="" />
              <!-- 课程数量 -->
              <span
                class="absolute top-0 right-0 h-[24px] w-[52px] bg-slate-500 opacity-80 text-center rounded-bl-2xl text-white text-sm flex items-center justify-center"
                >{{ 10 }}节课</span
              >
            </div>
            <div class="relative flex flex-col gap-2 info-layout">
              <div class="flex gap-2 title-layout">
                <ElTag
                  v-if="course.state"
                  class="!border-0"
                  :style="{ backgroundColor: 'var(--bg-tagBg)' }"
                >
                  <span>已发布</span>
                </ElTag>
                <span class="title">{{ course.title }}</span>
              </div>
              <div class="time text-200">更新时间：{{ course.updateTime }}</div>

              <div
                class="absolute bottom-0 flex items-center justify-between w-full h-6 bg-white opacity-0 control"
              >
                <div class="cursor-pointer left hover:opacity-80">
                  {{ course.state ? '取消发布' : '发布' }}
                </div>
                <div class="flex items-center gap-2 text-xl right">
                  <ElTooltip content="复制">
                    <span class="cursor-pointer" @click="getCourseDetail(course.id!, 'copy')"
                      ><ElIcon> <CopyDocument /> </ElIcon
                    ></span>
                  </ElTooltip>
                  <ElTooltip content="删除">
                    <span class="cursor-pointer" @click="deleteCourse(course.id!)"
                      ><ElIcon> <Delete /> </ElIcon
                    ></span>
                  </ElTooltip>
                  <ElTooltip content="编辑">
                    <span class="cursor-pointer" @click="getCourseDetail(course.id!, 'edit')"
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
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import { CopyDocument, Delete, Edit } from '@element-plus/icons-vue';
import TeacherRouteBreadcrumb from '@/components/common/teacher-route-breadcrumb/Index.vue';
import {
  getCourseListService,
  getCourseDetailService,
  saveCourseService,
  deleteCourseService,
} from '@/api';
import { useCourseStore } from '@/stores';
import type { CourseDetail, CourseListParams } from '@/types/modules/api/course';
import { removeFieldsRecursive } from '@/utils/comm';

// 临时课程详情，用于复制课程、修改课程发布状态
let TempDetail: CourseDetail | null = null;

const courseStore = useCourseStore();

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const route = useRoute();
const router = useRouter();

const params = reactive<CourseListParams>({
  current: 1,
  size: 10,
  params: {
    title: '',
    level: '',
  },
  t: new Date().getTime(),
});
const loading = ref(false);

const { courseList, courseLevelList } = storeToRefs(courseStore);

function getList() {
  loading.value = true;
  getCourseListService(params)
    .then(res => {
      if (res.code === 0) {
        courseList.value = res.data?.records || [];
      }
    })
    .finally(() => {
      setTimeout(() => {
        loading.value = false;
      }, 200);
    });
}

/**
 * 获取课程详情
 * @param id 课程id
 * @param type 获取结束进行什么操作（edit：编辑，view：查看，copy：复制）
 */
function getCourseDetail(id: string, type: 'edit' | 'view' | 'copy') {
  getCourseDetailService({ id }).then(res => {
    if (res.code === 0) {
      if (res.data) {
        courseStore.convertInterfaceToCourseInfo(res.data);
        if (type === 'copy') {
          TempDetail = res.data;
          copyCourse();
          return;
        }
      }

      if (type === 'edit') {
        router.push({ name: 'CreateCourse' });
      } else if (type === 'view') {
        router.push({ name: 'CourseDetail' });
      }
    }
  });
}

/**
 * 复制课程
 */
function copyCourse() {
  if (TempDetail && TempDetail.id) {
    // 删除id字段
    delete TempDetail.id;

    // 递归移除dirList中的id字段
    TempDetail.dirList = removeFieldsRecursive(TempDetail.dirList || [], ['id', 'parentId']);

    // 发起请求
    saveCourseService(TempDetail).then(res => {
      if (res.code === 0) {
        getList();
      }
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
      deleteCourseService([id])
        .then(res => {
          loading.value = true;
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

onMounted(() => {
  getList();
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
