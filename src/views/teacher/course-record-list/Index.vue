<template>
  <div
    v-loading="loading"
    class="course-record-list-layout flex flex-col flex-1 p-6 bg-white hide-scrollbar rounded-2xl overflow-auto"
  >
    <!-- 筛选条件 -->
    <div class="filter-condition-container mb-6">
      <div class="filter-row flex items-center mb-4">
        <span class="filter-label text-gray-500 mr-4 shrink-0">等级：</span>
        <div class="level-select-content flex flex-wrap gap-2">
          <ElButton
            v-for="level in levelList"
            :key="level.id"
            :type="params.params.grade === level.deptName ? 'primary' : ''"
            round
            @click="handleLevelChange(level.deptName)"
          >
            {{ level.deptName }}
          </ElButton>
        </div>
      </div>
      <div class="filter-row flex items-center">
        <span class="filter-label text-gray-500 mr-4 shrink-0">班级：</span>
        <div class="class-select-content flex flex-wrap gap-2">
          <ElButton
            :type="params.params.departId === defaultDepartId || params.params.departId === '' ? 'primary' : ''"
            round
            @click="handleClassChange('', '')"
          >
            全部
          </ElButton>
          <ElButton
            v-for="cls in currentClassList"
            :key="cls.id"
            :type="params.params.departId === cls.id ? 'primary' : ''"
            round
            @click="handleClassChange(cls.id, cls.deptName)"
          >
            {{ cls.deptName }}
          </ElButton>
        </div>
      </div>
    </div>

    <!-- 授课记录列表 -->
    <div
      ref="listBodyRef"
      class="course-record-list-body flex-1 pl-2 max-h-[82%] overflow-y-auto hide-scrollbar"
    >
      <ElTimeline v-if="teachingRecordListComputed.length > 0">
        <ElTimelineItem
          hide-timestamp
          v-for="(item, index) in teachingRecordListComputed"
          :key="item.id || index"
          :class="{ 'is-tablet': isTablet }"
        >
          <!-- 自定义圆点 -->
          <template #dot>
            <div class="custom-timeline-dot"></div>
          </template>

          <div class="record-item-card mb-8">
            <!-- Header: 标题与操作 -->
            <div class="record-header flex items-center justify-between mb-2">
              <h3 class="record-title text-lg font-bold text-gray-800">{{ item.clazzName }}</h3>
              <div class="right-content flex items-center gap-4">
                <ElIcon
                  @click="handleDelete(item)"
                  class="!hidden delete-icon text-gray-400 cursor-pointer hover:text-red-500"
                >
                  <Delete />
                </ElIcon>
                <span class="time">{{ item.createTime }}</span>
              </div>
            </div>

            <!-- Meta: 授课信息 -->
            <div class="record-meta flex items-center gap-8 text-sm text-gray-500 mb-4">
              <div class="meta-info flex items-center">
                <ElIcon class="mr-1"><Memo /></ElIcon>
                <span v-if="item.departName">授课方式：班级（{{ item.departName }}）</span>
                <span v-else>授课方式：课堂号 ({{ item.classNumber }})</span>
              </div>
              <div class="meta-info flex items-center">
                <ElIcon class="mr-1"><Timer /></ElIcon>
                <span>授课时长：{{ calculateDuration(item.createTime, item.finishTime) }}</span>
              </div>
              <div class="meta-info flex items-center">
                <ElIcon class="mr-1"><Collection /></ElIcon>
                <span>练习数量：{{ item.clazzWorksList?.length || 0 }}个</span>
              </div>
            </div>

            <!-- Works: 习题列表 -->
            <div v-if="item.clazzWorksList?.length" class="works-list bg-gray-50 p-4 rounded-lg">
              <div
                v-for="work in item.clazzWorksList"
                @click="goDetail(work)"
                :key="work.id"
                class="work-item flex items-center py-4 border-b border-gray-200 last:border-0"
              >
                <!-- 封面图 -->
                <div class="work-cover w-40 h-24 rounded overflow-hidden mr-4 shrink-0">
                  <img
                    :src="work.cover || WORK_TYPE_NAME_TO_IMAGE[work.worksType].teachRecordCover"
                    class="w-full h-full object-cover"
                  />
                </div>

                <!-- 习题详情 -->
                <div class="work-info flex-1">
                  <div
                    class="work-name font-medium text-gray-700 mb-12 truncate max-w-md"
                    :title="work.practiceName"
                  >
                    {{ work.practiceName }}
                  </div>
                  <div class="work-time text-xs text-gray-400 flex items-center">
                    <ElIcon class="mr-1"><Clock /></ElIcon>
                    发布时间：{{ work.createTime }}
                  </div>
                </div>

                <!-- 统计与操作 -->
                <div class="work-stats flex items-center gap-8 mr-6 text-sm">
                  <div class="stat-item text-gray-500 flex items-center gap-2">
                    <img :src="correctIcon" alt="" class="size-4" />
                    批改：<span class="text-primary font-bold"
                      >{{ work.correctCount }}/{{ work.studentCount }}</span
                    >
                  </div>
                  <div class="stat-item text-gray-500 flex items-center gap-2">
                    <img :src="submitIcon" alt="" class="size-4" />
                    提交：<span class="text-primary font-bold"
                      >{{ work.submitCount }}/{{ work.studentCount }}</span
                    >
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
    <Pagination
      :total="total"
      :currentPage="params.current"
      :pageSize="params.size"
      @current-change="handlePageChange"
      @size-change="handleSizeChange"
    />
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import Pagination from '@/components/common/pagination/Index.vue';
import {
  getTeachingClassListService,
  getTeachingRecordService,
  deleteTeachingRecordService,
} from '@/api';
import type { GiveLessonDataType, TeachingRecordItem, ChildrenType } from '@/types/modules/api/course';
import { Delete, Memo, Timer, Collection, Clock, Message } from '@element-plus/icons-vue';
import { WORK_TYPE_NAME_TO_IMAGE } from '@/utils/statusMap';
import correctIcon from '@/assets/images/course/批改.svg';
import submitIcon from '@/assets/images/course/提交.svg';

import { getUserInfo } from '@/utils';
import { isTablet } from '@/utils/device';
import useSchoolSwitchStore from '@/stores/schoolSwitch';

import dayjs from 'dayjs';

const router = useRouter();
const schoolSwitchStore = useSchoolSwitchStore();

/** 接口请求参数：分页 + 筛选条件 */
const params = reactive({
  current: 1,
  size: 10,
  params: {
    clazzName: '',
    departId: '',
    grade: '',
  },
  t: new Date().getTime(),
});
/** 列表加载状态 */
const loading = ref(false);
/** 数据总数（分页用） */
const total = ref(0);

/** 可筛选的等级列表 */
const levelList = ref<GiveLessonDataType[]>([]);
/** 当前等级下的班级列表 */
const currentClassList = ref<ChildrenType[]>([]);
/** 默认部门 id（缓存 getDepartId 结果，避免重复调用） */
const defaultDepartId = ref('');
/** 授课记录列表 */
const teachingRecordList = ref<TeachingRecordItem[]>([]);

/**
 * 学校切换后重置筛选条件并刷新授课记录列表
 * 监听 schoolSwitchStore.switchTick，切换后重新获取新学校的 departId 和等级
 */
watch(
  () => schoolSwitchStore.switchTick,
  () => {
    // 学校切换时重新获取默认部门 id 并缓存
    defaultDepartId.value = getDepartId();
    params.params.departId = defaultDepartId.value;
    params.current = 1;

    getTeachingClassListService().then((res) => {
      levelList.value = res.data;
      params.params.grade = res.data[0]?.deptName || '';
      // 同步更新当前等级下的班级列表
      currentClassList.value = res.data[0]?.children || [];
    });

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
 * 等级筛选切换，点击相同等级取消筛选，切换后重置分页并刷新列表
 * @param grade - 筛选的等级名称
 */
function handleLevelChange(grade: string) {
  if (params.params.grade === grade) {
    params.params.grade = '';
    currentClassList.value = [];
  } else {
    params.params.grade = grade;
    // 根据选中的等级匹配该等级下的所有班级
    const selectedLevel = levelList.value.find((level) => level.deptName === grade);
    currentClassList.value = selectedLevel?.children || [];
  }
  // 切换等级时默认选中"全部"，重置部门 id 为默认学校 id
  params.params.departId = defaultDepartId.value;
  params.current = 1;
  getTeachingRecordList();
}

/**
 * 班级筛选切换，更新部门 id 并刷新列表
 * @param departId - 选中班级的 id，空字符串表示全部（使用缓存的 defaultDepartId）
 * @param deptName - 选中班级的名称（暂未使用，预留扩展）
 */
function handleClassChange(departId: string, _deptName: string) {
  // 选中"全部"时使用缓存的默认学校 id，否则使用选中班级的 id
  params.params.departId = departId || defaultDepartId.value;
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
      }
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
      });
    });
  }
}

onMounted(() => {
  // 首次加载时缓存默认部门 id，并默认选中"全部"班级
  defaultDepartId.value = getDepartId();
  params.params.departId = defaultDepartId.value;

  getTeachingClassListService().then((res) => {
    levelList.value = res.data;
    // 默认选中第一个等级
    params.params.grade = res.data[0]?.deptName || '';
    // 初始化当前等级下的班级列表
    currentClassList.value = res.data[0]?.children || [];

    getTeachingRecordList();
  }).catch((error) => {
    console.log(error);
  });

});

defineOptions({
  name: 'TeachingRecordsList',
});
</script>

<style scoped lang="scss">
.course-record-list-layout {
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
  }
}
</style>
