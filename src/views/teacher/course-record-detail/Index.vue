<template>
  <div
    v-loading="loading"
    class="course-record-detail-layout flex flex-col flex-1 p-6 bg-white rounded-2xl"
  >
    <div class="course-record-detail-header flex items-center justify-between mb-6">
      <div class="flex items-center gap-6">
        <div class="course-record-detail-header-title text-xl font-bold">
          {{ teachingRecordDetail?.practiceName || '' }}
        </div>
        <div class="flex items-center gap-4 text-sm text-gray-400">
          <span>{{ teachingRecordDetail?.departName }}</span>
          <span
            >提交：{{ teachingRecordDetail?.submitCount }}/{{
              teachingRecordDetail?.studentCount
            }}</span
          >
          <span
            >批改：{{ teachingRecordDetail?.correctCount }}/{{
              teachingRecordDetail?.studentCount
            }}</span
          >
        </div>
      </div>
      <div class="course-record-detail-header-filter">
        <ElSelect
          v-model="studentFilter"
          placeholder="全部学生"
          size="default"
          style="width: 120px"
          @change="handleFilterChange"
        >
          <ElOption label="全部学生" value="all" />
          <ElOption label="未提交" value="0" />
          <ElOption label="优秀" value="1" />
          <ElOption label="良好" value="2" />
          <ElOption label="中等" value="3" />
        </ElSelect>
      </div>
    </div>

    <div class="course-record-detail-content flex-1 overflow-auto">
      <div v-for="group in filteredDepartList" :key="group.id" class="mb-8">
        <div class="group-title text-base font-bold mb-4 text-200">{{ group.deptName }}</div>
        <div class="student-list flex flex-wrap gap-4">
          <div
            v-for="student in group.clazzUserWorksList"
            :key="student.id"
            @click="handleShowHomework(student)"
            :class="[
              'student-card mouse-hover-float-shadow cursor-pointer flex items-center justify-between p-3 rounded-[4px] border-l-4 w-[180px] h-[68px] relative overflow-hidden',
              student.state === 0 ? 'student-card--unsubmitted' : 'student-card--submitted',
              { 'is-tablet': isTablet() },
            ]"
          >
            <div class="student-info">
              <div class="student-name text-sm mb-1 font-bold">
                {{ student.studentName }}
              </div>
              <div class="create-time text-[12px] text-100">
                {{ formatTime(student.createTime) }}
              </div>
            </div>
            <div class="score-seal">
              <!-- 只有学生已提交且有分数或者未提交才展示图片 -->
              <img
                v-if="student.state === 0 || (student.state !== 0 && student.score)"
                class="size-full"
                :src="SCORE_TEXT_TO_IMAGE[student.state === 0 ? '未提交' : student.score]"
                alt=""
              />
            </div>
          </div>
        </div>
      </div>

      <ElEmpty class="h-full" v-if="filteredDepartList.length === 0" description="暂无数据" />
    </div>

    <HomeworkViewDialog
      v-if="homework"
      ref="homeworkViewDialogRef"
      :studentName="homework?.studentName || ''"
      :practiceName="homework?.practiceName || ''"
      :homework="homework!"
      :showNextStudent="true"
      @handleNext="handleNextStudent"
      @update:refresh="handleRefresh"
    />
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { getTeachingRecordDetailService, getStudentPracticeHomeworkService } from '@/api';
import type { TeachingRecordDetailType } from '@/types/modules/course';
import type { StudentPracticeHomeworkType } from '@/types/modules/class';
import HomeworkViewDialog from '@/components/common/homework-view-dialog/Index.vue';
import useSchoolSwitchStore from '@/stores/schoolSwitch';
import dayjs from 'dayjs';
import { SCORE_TEXT_TO_IMAGE } from '@/utils/statusMap';
import { isTablet } from '@/utils/device';

const router = useRouter();
const schoolSwitchStore = useSchoolSwitchStore();

const props = defineProps<{
  id: string;
}>();

const homeworkViewDialogRef = ref();

const teachingRecordDetail = ref<TeachingRecordDetailType | null>(null);
const studentFilter = ref('all');
const loading = ref(false);
const homework = ref<StudentPracticeHomeworkType>();

/**
 * 切换学校后返回授课记录列表页，避免详情页数据与学校不匹配
 */
watch(
  () => schoolSwitchStore.switchTick,
  () => {
    router.push({ name: 'TeachingRecordsList' });
  },
);

/**
 * 根据id获取授课记录
 */
async function getTeachingRecordDetail() {
  if (!props.id) return;
  loading.value = true;
  const res = await getTeachingRecordDetailService(props.id);
  if (res.code === 0 && res.data) {
    teachingRecordDetail.value = res.data;
  }
  loading.value = false;
}

/**
 * 格式化显示时间
 */
function formatTime(time: string) {
  if (!time) return '';
  return dayjs(time).format('MM-DD HH:mm');
}

/**
 * 过滤后的部门及学生列表
 */
const filteredDepartList = computed(() => {
  if (!teachingRecordDetail.value?.departList) return [];
  if (studentFilter.value === 'all') return teachingRecordDetail.value.departList;

  return teachingRecordDetail.value.departList
    .map((depart) => {
      // 深度拷贝或解构，避免修改原数据
      const filteredWorks = depart.clazzUserWorksList.filter((student) => {
        switch (studentFilter.value) {
          case '0': // 未提交
            return student.state === 0;
          case '1': // 优秀
            return student.score === '优';
          case '2': // 良好
            return student.score === '良';
          case '3': // 中等
            return student.score === '中';
          default:
            return true;
        }
      });
      return {
        ...depart,
        clazzUserWorksList: filteredWorks,
      };
    })
    .filter((depart) => depart.clazzUserWorksList.length > 0); // 过滤掉空分组
});

/**
 * 扁平化所有学生列表
 */
const flatStudentList = computed(() => {
  if (!filteredDepartList.value) return [];
  return filteredDepartList.value.flatMap((depart) => depart.clazzUserWorksList);
});

function handleFilterChange(value: string) {
  studentFilter.value = value;
}

function handleShowHomework(student: { id: string; state: number }) {
  if (!student?.id) return;

  if (student.state === 0) {
    ElMessage.error('该同学未提交作业!');
    return;
  }

  getStudentPracticeHomeworkService(student.id).then((res) => {
    if (res.code === 0 && res.data) {
      homework.value = res.data;
      nextTick(() => {
        homeworkViewDialogRef.value?.changeDialogVisible();
      });
    }
  });
}

function handleNextStudent() {
  const list = flatStudentList.value;
  const currentIndex = list.findIndex((student) => student.id === homework.value?.id);
  if (currentIndex === -1) return;

  // 跳过未提交的学生，查找下一个已提交的
  for (let i = currentIndex + 1; i < list.length; i++) {
    if (list[i]!.state !== 0) {
      handleShowHomework(list[i]!);
      return;
    }
  }

  ElMessage.warning('没有更多学生了!');
}

function handleRefresh() {
  // 更新授课记录详情
  getTeachingRecordDetail();
}

onMounted(() => {
  getTeachingRecordDetail();
});
</script>

<style scoped lang="scss">
.course-record-detail-layout {
  height: 100%;
}

.student-card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  transition: all 0.3s ease;
  border-color: var(--el-color-primary);
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  }

  .student-name {
    color: var(--el-color-primary);
  }

  &--submitted {
    background-color: #f0f9f9;
  }

  &--unsubmitted {
    background-color: #fef2f2;
    border-color: #ef4444;
  }
}

.score-seal {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  font-size: 16px;
  font-weight: bold;
}
</style>
