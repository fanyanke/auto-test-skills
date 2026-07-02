<template>
  <div v-loading="loading" class="course-record-list-layout flex flex-col flex-1 hide-scrollbar  overflow-auto">
    <!-- 筛选条件 -->
    <div class="filter-condition-container mb-6 bg-white rounded-2xl p-6">
      <div class="filter-row flex items-center mb-4">
        <span class="filter-label text-gray-500 mr-4 shrink-0">等级：</span>
        <div class="level-select-content flex flex-wrap gap-2">
          <ElButton v-for="level in levelList" :key="level.id"
            :type="params.params.grade === level.deptName ? 'primary' : ''"
            @click="handleLevelChange(level.deptName)">
            {{ level.deptName }}
          </ElButton>
        </div>
      </div>
      <!-- 面授/录播切换 -->
      <div class="filter-row flex items-center mb-4">
        <span class="filter-label text-gray-500 mr-4 shrink-0">类型：</span>
        <div class="course-type-content flex flex-wrap gap-2">
          <ElButton :type="!isOnlineCourse ? 'primary' : ''" @click="handleCourseTypeChange(false)">
            面授
          </ElButton>
          <ElButton :type="isOnlineCourse ? 'primary' : ''" @click="handleCourseTypeChange(true)">
            录播
          </ElButton>
        </div>
      </div>
      <!-- 录播课程册次筛选 -->
      <div v-if="isOnlineCourse && sectionList.length > 0" class="course-section-wrapper mb-4">
        <div class="course-section-arrow"></div>
        <div class="course-section-panel">
          <span class="filter-label text-gray-500 shrink-0">课程：</span>
          <div class="section-select-content flex hide-scrollbar">
            <ElButton v-for="section in sectionList" :key="section.id"
              :type="selectedSectionId === section.id ? 'primary' : ''" @click="handleSectionChange(section.id)">
              {{ section.name }}
            </ElButton>
          </div>
        </div>
      </div>
      <div class="filter-row flex items-center">
        <span class="filter-label text-gray-500 mr-4 shrink-0">班级：</span>
        <div class="class-select-content flex flex-nowrap gap-2 hide-scrollbar overflow-x-auto">
          <ElButton :type="params.params.departId === defaultDepartId ? 'primary' : ''"
            @click="handleClassChange('', '')">
            全部
          </ElButton>
          <ElButton v-for="cls in currentClassList" :key="cls.id"
            :type="params.params.departId === cls.id ? 'primary' : ''"
            @click="handleClassChange(cls.id, cls.deptName)">
            {{ cls.deptName }}
          </ElButton>
        </div>
      </div>
    </div>

    <div
      class="course-record-list-content flex flex-1 pl-2 overflow-y-hidden relative bg-white rounded-2xl p-6 hide-scrollbar ">

      <!-- 授课记录列表 -->
      <div ref="listBodyRef" class="course-record-list-body flex-1 pl-2 max-h-[90%] overflow-y-auto  hide-scrollbar">
        <ElTimeline v-if="teachingRecordListComputed.length > 0">
          <ElTimelineItem hide-timestamp v-for="(item, index) in teachingRecordListComputed" :key="item.id || index"
            :class="{ 'is-tablet': isTablet() }">
            <!-- 自定义圆点 -->
            <template #dot>
              <div class="custom-timeline-dot"></div>
            </template>

            <div class="record-item-card mb-8">
              <!-- Header: 标题与操作 -->
              <div class="record-header flex items-center justify-between mb-2">
                <h3 class="record-title text-lg font-bold text-gray-800">{{ item.clazzName }}</h3>
                <div class="right-content flex items-center gap-4">
                  <ElIcon @click="handleDelete(item)"
                    class="!hidden delete-icon text-gray-400 cursor-pointer hover:text-red-500">
                    <Delete />
                  </ElIcon>
                  <span class="time">{{ item.createTime }}</span>
                </div>
              </div>

              <!-- Meta: 授课信息 -->
              <div class="record-meta flex items-center gap-8 text-sm text-gray-500 mb-4">
                <div class="meta-info flex items-center">
                  <ElIcon class="mr-1">
                    <Memo />
                  </ElIcon>
                  <span v-if="item.departName">授课方式：班级（{{ item.departName }}）</span>
                  <span v-else>授课方式：课堂号 ({{ item.classNumber }})</span>
                </div>
                <div class="meta-info flex items-center">
                  <ElIcon class="mr-1">
                    <Timer />
                  </ElIcon>
                  <span>授课时长：{{ calculateDuration(item.createTime, item.finishTime) }}</span>
                </div>
                <div class="meta-info flex items-center">
                  <ElIcon class="mr-1">
                    <Collection />
                  </ElIcon>
                  <span>练习数量：{{ item.clazzWorksList?.length || 0 }}个</span>
                </div>
              </div>

              <!-- Works: 习题列表 -->
              <div v-if="item.clazzWorksList?.length" class="works-list bg-gray-50 p-4 rounded-lg">
                <div v-for="work in item.clazzWorksList" @click="goDetail(work)" :key="work.id"
                  class="work-item flex items-center py-4 border-b border-gray-200 last:border-0">
                  <!-- 封面图 -->
                  <div class="work-cover w-40 h-24 rounded overflow-hidden mr-4 shrink-0">
                    <img :src="work.cover || WORK_TYPE_NAME_TO_IMAGE[work.worksType]?.teachRecordCover"
                      class="w-full h-full object-cover" />
                  </div>

                  <!-- 习题详情 -->
                  <div class="work-info flex-1">
                    <div class="work-name font-medium text-gray-700 mb-12 truncate max-w-md" :title="work.practiceName">
                      {{ work.practiceName }}
                    </div>
                    <div class="work-time text-xs text-gray-400 flex items-center">
                      <ElIcon class="mr-1">
                        <Clock />
                      </ElIcon>
                      发布时间：{{ work.createTime }}
                    </div>
                  </div>

                  <!-- 统计与操作 -->
                  <div class="work-stats flex items-center gap-8 mr-6 text-sm">
                    <div class="stat-item text-gray-500 flex items-center gap-2">
                      <img :src="correctIcon" alt="" class="size-4" />
                      批改：<span class="text-primary font-bold">{{ work.correctCount }}/{{ work.studentCount }}</span>
                    </div>
                    <div class="stat-item text-gray-500 flex items-center gap-2">
                      <img :src="submitIcon" alt="" class="size-4" />
                      提交：<span class="text-primary font-bold">{{ work.submitCount }}/{{ work.studentCount }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ElTimelineItem>
        </ElTimeline>
        <ElEmpty class="h-full" v-else description="暂无授课记录" />
      </div>

      <!-- 分页 -->
      <Pagination :total="total" :currentPage="params.current" :pageSize="params.size"
        @current-change="handlePageChange" @size-change="handleSizeChange" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import Pagination from '@/components/common/pagination/Index.vue';
import {
  getTeachingClassListService,
  getTeachingRecordService,
  deleteTeachingRecordService,
  getRecordSectionListService,
} from '@/api';
import type {
  GiveLessonDataType,
  TeachingRecordItem,
  RecordSectionListItem,
  ChildrenType,
} from '@/types/modules/api/course';
import { Delete, Memo, Timer, Collection, Clock } from '@element-plus/icons-vue';
import { WORK_TYPE_NAME_TO_IMAGE } from '@/utils/statusMap';
import correctIcon from '@/assets/images/course/批改.svg';
import submitIcon from '@/assets/images/course/提交.svg';

import { getUserInfo } from '@/utils';
import { isTablet } from '@/utils/device';
import useSchoolSwitchStore from '@/stores/schoolSwitch';

import dayjs from 'dayjs';

const router = useRouter();
const schoolSwitchStore = useSchoolSwitchStore();

/** 滚动容器 ref（对应模板中 .course-record-list-body），用于 keep-alive 场景下保存/恢复滚动位置 */
const listBodyRef = ref<HTMLElement>();
let savedScrollTop = 0;

/** 实时监听滚动位置，onDeactivated 时 DOM 已脱离文档树，scrollTop 会被重置为 0 */
const onScroll = (e: Event) => {
  savedScrollTop = (e.target as HTMLElement).scrollTop;
};

onMounted(() => {
  listBodyRef.value?.addEventListener('scroll', onScroll, { passive: true });
});

onBeforeUnmount(() => {
  listBodyRef.value?.removeEventListener('scroll', onScroll);
});

onActivated(() => {
  nextTick(() => {
    listBodyRef.value?.scrollTo(0, savedScrollTop);
  });
});

/** 接口请求参数：分页 + 筛选条件 */
const params = reactive({
  current: 1,
  size: 10,
  params: {
    clazzName: '',
    departId: '',
    grade: '',
    isOnlineCourse: false,
    dirId: '',
  },
  t: new Date().getTime(),
});
/** 列表加载状态 */
const loading = ref(false);
/** 数据总数（分页用） */
const total = ref(0);

/** 是否录播课程，false-面授，true-录播 */
const isOnlineCourse = ref(false);
/** 可筛选的等级列表 */
const levelList = ref<GiveLessonDataType[]>([]);
/** 当前等级下的班级列表 */
const currentClassList = ref<ChildrenType[]>([]);
/** 默认部门 id（缓存 getDepartId 结果，避免重复调用） */
const defaultDepartId = ref('');
/** 当前等级下的册次列表（录播课时使用） */
const sectionList = ref<RecordSectionListItem[]>([]);
/** 当前选中的册次 id */
const selectedSectionId = ref('');
/** 授课记录列表 */
const teachingRecordList = ref<TeachingRecordItem[]>([]);

/** 学校切换请求 token，用于丢弃过期响应 */
let schoolSwitchToken = 0;

/**
 * 学校切换后重置筛选条件并刷新授课记录列表
 * 监听 schoolSwitchStore.switchTick，切换后重新获取新学校的 departId 和等级
 */
watch(
  () => schoolSwitchStore.switchTick,
  async () => {
    const currentToken = ++schoolSwitchToken;
    params.params.departId = getDepartId();
    params.current = 1;
    // 学校切换时重置录播相关状态
    sectionList.value = [];
    selectedSectionId.value = '';
    params.params.dirId = '';

    try {
      const res = await getTeachingClassListService();
      if (currentToken !== schoolSwitchToken) return;
      levelList.value = res.data;
      params.params.grade = res.data[0]?.deptName || '';
      currentClassList.value = res.data[0]?.children || [];
      // 学校切换时重新获取默认部门 id
      defaultDepartId.value = getDepartId();
      params.params.departId = defaultDepartId.value;
    } catch {
      if (currentToken !== schoolSwitchToken) return;
      levelList.value = [];
      currentClassList.value = [];
      params.params.grade = '';
      return;
    }

    if (isOnlineCourse.value) {
      fetchSectionList();
    }
    getTeachingRecordList();
  },
);

const teachingRecordListComputed = computed<TeachingRecordItem[]>(() => {
  return teachingRecordList.value;
});

/**
 * 根据用户当前 deptCode 从任职学校列表中匹配对应学校的 id 作为 departId
 * 从 localStorage 实时读取用户信息（非响应式），在 teacherSchools 中
 * 查找 deptCode 匹配的学校，返回其 id 作为接口 departId 参数
 * @returns 匹配学校的 id，无匹配时返回空字符串
 */
function getDepartId() {
  const userInfo = getUserInfo();
  // 用户无 deptCode 或任职学校列表为空时跳过
  if (!userInfo?.deptCode || !userInfo?.teacherSchools?.length) return '';
  // 在任职学校中查找 deptCode 匹配的学校
  const school = userInfo.teacherSchools.find(
    (s: { deptCode: string; id: string }) => s.deptCode === userInfo.deptCode,
  );
  return school?.id || '';
}

/**
 * 获取录播课册次列表，根据当前选中等级的 gradeValueId 请求
 */
function fetchSectionList(): Promise<void> {
  // 找到当前选中等级的 gradeValueId
  const selectedLevel = levelList.value.find(
    (level) => level.deptName === params.params.grade,
  );
  const gradeValueId = selectedLevel?.gradeValueId || '';
  if (!gradeValueId) {
    sectionList.value = [];
    selectedSectionId.value = '';
    params.params.dirId = '';
    return Promise.resolve();
  }
  return getRecordSectionListService({
    gradeValueId,
    isOnlineCourse: true,
  }).then((res) => {
    sectionList.value = res.data || [];
    // 加载完成后默认选中第一项
    if (sectionList.value.length > 0) {
      selectedSectionId.value = sectionList.value[0]?.id || '';
      params.params.dirId = sectionList.value[0]?.id || '';
    } else {
      selectedSectionId.value = '';
      params.params.dirId = '';
    }
  }).catch(() => {
    sectionList.value = [];
    selectedSectionId.value = '';
    params.params.dirId = '';
  });
}

/**
 * 册次筛选切换，更新选中册次并刷新列表
 * @param sectionId - 选中册次的 id
 */
function handleSectionChange(sectionId: string) {
  if (selectedSectionId.value === sectionId) return;
  selectedSectionId.value = sectionId;
  params.params.dirId = sectionId;
  params.current = 1;
  getTeachingRecordList();
}

/**
 * 授课类型切换（面授/录播），切换后重置分页并刷新列表
 * @param isOnline - 是否录播课程，false-面授，true-录播
 */
async function handleCourseTypeChange(isOnline: boolean) {
  if (isOnlineCourse.value === isOnline) return;
  isOnlineCourse.value = isOnline;
  params.params.isOnlineCourse = isOnline;
  // 切换到录播时获取册次列表，切换到面授时清空
  if (isOnline) {
    await fetchSectionList();
  } else {
    sectionList.value = [];
    selectedSectionId.value = '';
    params.params.dirId = '';
  }
  params.current = 1;
  getTeachingRecordList();
}

/**
 * 等级筛选切换，点击相同等级无响应，切换后重置分页并刷新列表
 * @param grade - 筛选的等级名称
 */
async function handleLevelChange(grade: string) {
  if (params.params.grade === grade) return;
  params.params.grade = grade;
  const selectedLevel = levelList.value.find((level) => level.deptName === grade);
  currentClassList.value = selectedLevel?.children || [];
  // 切换等级时默认选中"全部"，重置部门 id 和 dirId
  params.params.departId = defaultDepartId.value;
  selectedSectionId.value = '';
  params.params.dirId = '';
  // 录播模式下切换等级时重新获取册次列表，等待完成后再请求列表
  if (isOnlineCourse.value) {
    await fetchSectionList();
  }
  params.current = 1;
  getTeachingRecordList();
}

/**
 * 班级筛选切换，更新部门 id 并刷新列表
 * @param departId - 选中班级的 id，空字符串表示全部（使用缓存的 defaultDepartId）
 * @param deptName - 选中班级的名称（暂未使用，预留扩展）
 */
function handleClassChange(departId: string, _deptName: string) {
  const resolvedDepartId = departId || defaultDepartId.value;
  if (params.params.departId === resolvedDepartId) return;
  params.params.departId = resolvedDepartId;
  params.current = 1;
  getTeachingRecordList();
}

/**
 * 计算授课时长，将起止时间字符串转为可读的时长文本
 * @param start - 开始时间字符串
 * @param finish - 结束时间字符串
 * @returns 格式化后的时长，如 "1小时30分钟"，无有效时间时返回 "--"
 */
function calculateDuration(start: string, finish: string) {
  if (!start || !finish) return '--';
  const startTime = dayjs(start);
  const finishTime = dayjs(finish);
  if (!startTime.isValid() || !finishTime.isValid()) return '--';
  const diffMinutes = finishTime.diff(startTime, 'minute');
  if (diffMinutes < 0) return '0分钟';
  if (diffMinutes >= 60) {
    const hours = Math.floor(diffMinutes / 60);
    const mins = diffMinutes % 60;
    return `${hours}小时${mins}分钟`;
  }
  return `${diffMinutes}分钟`;
}

/**
 * 获取授课记录列表，请求前显示 loading，完成后关闭
 */
function getTeachingRecordList() {
  loading.value = true;
  getTeachingRecordService(params)
    .then((res) => {
      if (res.code === 0) {
        teachingRecordList.value = res.data.records || [];
        params.current = res.data.current;
        params.size = res.data.size;
        total.value = res.data.total;
      } else {
        ElMessage.error('获取授课记录失败');
      }
    })
    .catch(() => {
      ElMessage.error('获取授课记录失败，请重试');
    })
    .finally(() => {
      loading.value = false;
    });
}

/**
 * 跳转到授课记录详情页
 * @param work - 授课记录项，需包含 id
 */
function goDetail(work: any) {
  router.push({
    name: 'TeachingRecordsDetail',
    params: { id: work.id },
  });
}

/**
 * 分页页码切换，更新当前页后重新请求列表
 * @param page - 目标页码
 */
function handlePageChange(page: number) {
  params.current = page;
  getTeachingRecordList();
}

/**
 * 分页每页条数切换，重置到第一页后重新请求列表
 * @param size - 每页条数
 */
function handleSizeChange(size: number) {
  params.size = size;
  params.current = 1;
  getTeachingRecordList();
}

/**
 * 删除授课记录，弹出二次确认框，确认后调用删除接口并刷新列表
 * @param item - 待删除的授课记录项
 */
function handleDelete(item: TeachingRecordItem) {
  if (item.id) {
    ElMessageBox.confirm('此操作将永久删除该授课记录，是否继续？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(() => {
      deleteTeachingRecordService(item.id).then((res) => {
        if (res.code === 0) {
          getTeachingRecordList();
        }
      }).catch(console.error);
    }).catch(() => { });
  }
}

onMounted(() => {
  defaultDepartId.value = getDepartId();
  params.params.departId = defaultDepartId.value;

  getTeachingClassListService().then((res) => {
    levelList.value = res.data;
    params.params.grade = res.data[0]?.deptName || '';
    currentClassList.value = res.data[0]?.children || [];
  }).catch(() => {
    levelList.value = [];
    currentClassList.value = [];
    params.params.grade = '';
    selectedSectionId.value = '';
    params.params.dirId = '';
  }).finally(() => {
    getTeachingRecordList();
  });

});

defineOptions({
  name: 'TeachingRecordsList',
});
</script>

<style scoped lang="scss">
.course-record-list-layout {
  .filter-condition-container {
    overflow: hidden;
  }

  // 筛选按钮：小圆角样式
  :deep(.el-button) {
    border-radius: 6px;

    &:hover {
      color: #fff;
    }
  }

  // 课程筛选面板样式
  .course-section-wrapper {
    position: relative;

    .course-section-arrow {
      position: absolute;
      top: -6px;
      left: 168px; // 箭头指向录播按钮位置
      width: 12px;
      height: 12px;
      background-color: #fafafa;
      border: 1px solid #e5e7eb;
      border-right: none;
      border-bottom: none;
      transform: rotate(45deg);
    }

    .course-section-panel {
      display: flex;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 8px;
      padding: 12px 16px;
      background-color: #fafafa;
      border: 1px solid #e5e7eb;
      border-radius: 6px;

      .filter-label {
        line-height: 32px;
        flex-shrink: 0;
      }

      .section-select-content {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-wrap: wrap;
        row-gap: 8px;
        justify-content: flex-start;
      }
    }
  }

  .custom-timeline-dot {
    width: 12px;
    height: 12px;
    background-color: var(--el-color-primary); // 设计图中的深蓝色
    border-radius: 50%;
    margin-left: -2px;
    margin-top: 4px;
  }

  :deep(.el-timeline) {
    .el-timeline-item {
      &:hover:not(.is-tablet) {
        .delete-icon {
          display: inline-block !important;
        }

        .time {
          display: none;
        }
      }

      &.is-tablet {
        .delete-icon {
          display: inline-block !important;
        }
      }

      .el-timeline-item__tail {
        margin-top: 4px;
      }

      .work-item {
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          .work-name {
            color: var(--el-color-primary);
          }

          // 为封面添加一个明显的外轮廓阴影
          .work-cover {
            box-shadow: 0 0 12px 0 rgba(0, 0, 0, 0.2);
          }
        }
      }
    }

    .el-timeline-item__node {
      display: none;
    }

    .el-timeline-item__wrapper {
      padding-left: 24px;
    }

    .el-timeline-item__tail {
      border-left: 2px solid #e4e7ed;
      left: 3px;
    }
  }

  .text-primary {
    color: var(--el-color-primary);
  }

  :deep(.common-pagination-layout) {
    margin-top: 22px;
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);

    .el-pagination {
      li.is-active {
        color: #fff;
      }
    }
  }
}
</style>
