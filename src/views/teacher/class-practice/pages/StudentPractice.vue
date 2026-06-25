<template>
  <div v-loading="pageLoading" class="student-practice-layout flex flex-1 h-full overflow-hidden">
    <div class="p-6 filter-layout max-w-64 h-full overflow-y-auto hide-scrollbar">
      <div class="filter-input max-h-8">
        <ElInput v-model="searchKey" placeholder="请输入姓名或账号">
          <template #prefix>
            <ElIcon><Search /></ElIcon>
          </template>
        </ElInput>
      </div>
      <!-- 折叠面板 -->
      <ElCollapse
        expand-icon-position="left"
        v-model="activeGroups"
        class="group-collapse border-none flex-1 h-[calc(100%-2rem)] overflow-y-auto hide-scrollbar"
      >
        <ElCollapseItem v-for="group in displayGroupList" :key="group.id" :name="group.id">
          <template #title>
            <div class="group-header flex items-center justify-between w-full pr-4">
              <div class="flex items-center gap-4 text-50">
                <span class="text-base font-bold">{{ group.deptName }}</span>
                <span class="text-sm">({{ group.studentList?.length }}名)</span>
              </div>
            </div>
          </template>

          <div class="student-list border-t border-gray-50">
            <div
              v-for="student in group.studentList"
              :key="student.id"
              class="student-row cursor-pointer text-100 flex items-center pl-4 pr-4 pt-2 pb-2 hover:bg-[#e6eaf5] transition-colors rounded-lg"
              :class="{ active: student.id === activeStudentId }"
              @click="handleStudentClick(student)"
            >
              <div class="student-main max-w-full flex-1 flex items-center justify-between">
                <div class="flex items-center gap-2 max-w-[70%]">
                  <span class="text-sm w-full truncate font-bold">{{ student.realName }}</span>
                </div>
                <div class="flex items-center gap-2 red-flower-layout">
                  <div class="red-flower flex items-center gap-1">
                    <span class="text-sm font-medium text-primary">{{
                      student.redFlower || 0
                    }}</span>
                    <span class="text-sm">
                      <img class="max-w-5 max-h-5" :src="RedFlowerIcon" alt="" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ElCollapseItem>
      </ElCollapse>
    </div>

    <div class="practice-content p-6 flex-1 flex flex-col">
      <div class="practive-header flex items-center justify-between gap-2">
        <div class="level-layout flex items-center">
          <span class="text-nowrap text-200">等级：</span>
          <Level :defaultValue="defaultLevel" :clickBallback="handleLevelFilter" />
        </div>
        <!-- 批改数量 -->
        <div class="correct-count flex items-center gap-4">
          <div class="correct-result text-50">
            <span class="text-nowrap">共批改：</span>
            <span class="text-nowrap">{{ correctCount || 0 }}/{{ submitCount || 0 }}</span>
          </div>
          <div class="export">
            <ElButton :disabled="downloadDisabled" type="primary" plain @click="handleExport">
              <template #icon>
                <el-icon>
                  <Download />
                </el-icon>
              </template>
              成绩导出
            </ElButton>
          </div>
        </div>
      </div>
      <div class="practive-body mt-4 flex-1 overflow-y-auto hide-scrollbar">
        <div v-if="studentWorkList.length && studentWorkList[0]?.dataList?.length" class="dir-list">
          <div class="dir-item mt-6" v-for="item in studentWorkList" :key="item.courseRefDirId">
            <div class="dir-title text-lg font-medium text-50 mb-4">{{ item.courseDirName }}</div>
            <div class="work-list flex flex-wrap gap-5">
              <div
                class="work-item w-[312px] h-[250px] mouse-hover-float-shadow"
                :class="{ 'is-tablet': isTablet() }"
                v-for="work in item.dataList"
                :key="work.id"
                @click="handleShowHomework(work)"
              >
                <div class="work-item-main h-full flex flex-col justify-between pb-2">
                  <div class="cover h-[176px] w-full flex items-center justify-center">
                    <img
                      :class="{ 'size-full': work.cover, 'size-16': !work.cover }"
                      :src="work.cover || WORK_TYPE_NAME_TO_IMAGE[work.worksType].cover"
                      alt=""
                    />
                  </div>
                  <div class="info flex items-center justify-between pl-3 pr-3">
                    <div class="left">
                      <div class="title flex items-center gap-2">
                        <ElTag size="small" class="!border-none">{{
                          WORK_TYPE_NAME_TO_IMAGE[work.worksType].name
                        }}</ElTag>
                        <span class="text-lg text-[#0A0A0A]">{{ work.practiceName }}</span>
                      </div>
                      <div class="time text-200 flex items-center gap-1">
                        <ElIcon><Timer /></ElIcon>
                        {{ work.createTime }}
                      </div>
                    </div>
                    <div class="right">
                      <div v-if="work.state === 0 || work.score" class="score size-14">
                        <img
                          class="size-full"
                          :src="SCORE_TEXT_TO_IMAGE[work.state === 0 ? '未提交' : work.score!]"
                          alt=""
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <ElEmpty class="h-full" v-else :image="EmptyImg" :image-size="300" description="暂无练习" />
      </div>
    </div>

    <HomeworkViewDialog
      v-if="homework"
      ref="homeworkViewDialogRef"
      :homework="homework"
      :studentName="homework?.studentName || ''"
      :practiceName="homework?.practiceName || ''"
      :isRefreshRedFlower="true"
      @update:refresh="handleRefresh"
    />
  </div>
</template>
<script setup lang="ts">
import { Search, Timer, Download } from '@element-plus/icons-vue';
import {
  getClassStudentListService,
  getVolumeIdByClassIdService,
  getStudentPracticeService,
  getStudentPracticeHomeworkService,
} from '@/api/modules/class';
import { exportUserWorksService } from '@/api/modules/course';
import Level from '@/components/common/level/Index.vue';
import type {
  GroupListType,
  StudentItemType,
  CourseDirsType,
  StudentPracticeHomeworkType,
  StudentWorkItemType,
} from '@/types/modules/class';
import type { LevelItem } from '@/types/modules/level';
import { SCORE_TEXT_TO_IMAGE, WORK_TYPE_NAME_TO_IMAGE } from '@/utils/statusMap';
import RedFlowerIcon from '@/assets/images/course/小红花.svg';
import EmptyImg from '@/assets/images/course/暂无练习.png';
import HomeworkViewDialog from '@/components/common/homework-view-dialog/Index.vue';
import { smartDownload } from '@/utils/comm';
import { isTablet } from '@/utils/device';
import useSchoolSwitchStore from '@/stores/schoolSwitch';

const route = useRoute();
const router = useRouter();
const schoolSwitchStore = useSchoolSwitchStore();

/**
 * 切换学校后返回课堂练习列表页，避免详情页数据与学校不匹配
 */
watch(
  () => schoolSwitchStore.switchTick,
  () => {
    router.push({ name: 'ClassPracticeList' });
  },
);

const props = defineProps<{
  id: string;
  studentId?: string;
}>();

const emit = defineEmits<{}>();

/**---------- ref组件 ----------*/
const homeworkViewDialogRef = ref<InstanceType<typeof HomeworkViewDialog>>();

/**---------- ref状态 ----------*/
const searchKey = ref('');
const groupList = ref<GroupListType[]>([]);
const defaultLevel = ref<number>(1);
const defaultLevelValue = ref<string>('');

const studentWorkList = ref<CourseDirsType[]>([]);

const params = reactive({
  departId: props.id,
  showType: Number(route.query.showType || 0),
  sortType: 0,
});

const activeGroups = ref<string[]>([]);
const activeStudentId = ref<string>('');
const volumeId = ref<string>('');
// 批改数量
const correctCount = ref<number>(0);
// 提交数量
const submitCount = ref<number>(0);
// 导出按钮禁用状态
const downloadDisabled = ref<boolean>(false);

// 页面loading
const pageLoading = ref<boolean>(false);

const homework = ref<StudentPracticeHomeworkType>();

const displayGroupList = computed(() => {
  if (!searchKey.value?.trim()) return groupList.value;

  const keyword = searchKey.value.trim().toLowerCase();
  return groupList.value
    .map((group) => {
      const filteredStudents =
        group.studentList?.filter((student) => {
          return (
            student.realName?.toLowerCase().includes(keyword) ||
            student.userName?.toLowerCase().includes(keyword)
          );
        }) || [];
      return {
        ...group,
        studentList: filteredStudents,
      };
    })
    .filter((group) => group.studentList.length > 0);
});

// 始终取班级级别的 deptCode，优先从路由参数获取
const deptCode = computed(() => {
  return (route.query.deptCode as string) || groupList.value[0]?.deptCode || '';
});

// 监听选中学生和选中等级，任意一个变化就重新获取学生随堂练
watch(
  () => [activeStudentId.value, defaultLevelValue.value],
  async (newList, oldList) => {
    // 如果两个值都相等，说明没有变化，直接返回
    if (newList[0] === oldList[0] && newList[1] === oldList[1]) return;

    // 如果有任意一方是空值，说明参数还不完善，直接返回
    if (!newList[0] || !newList[1]) return;

    getStudentPractice(newList[1]);
  },
);

function getStudentList() {
  getClassStudentListService(params).then((res) => {
    groupList.value = res.data?.groupList || [];
    activeGroups.value = res.data?.groupList.map((item) => item.id) || [];
    // 默认选中路由传参的学生，如果没有则选中第一个学生
    activeStudentId.value = props.studentId || groupList.value[0]?.studentList?.[0]?.id || '';
  });
}

function handleStudentClick(student: StudentItemType) {
  activeStudentId.value = student.id;
}

function handleLevelFilter(level: LevelItem) {
  if (level.value) {
    defaultLevelValue.value = level.value;
  }
}

function getStudentPractice(levelValue: string) {
  if (!levelValue) return;
  pageLoading.value = true;
  getVolumeIdByClassIdService(levelValue)
    .then((res) => {
      if (res.code === 0 && res.data) {
        const volume = res.data[0]?.id || '';
        volumeId.value = volume;
        getStudentPracticeService({
          volumeId: volume,
          userId: activeStudentId.value,
        })
          .then((res) => {
            if (res.code === 0 && res.data) {
              studentWorkList.value = res.data?.courseDirs || [];
              correctCount.value = res.data?.checkCount || 0;
              submitCount.value = res.data?.submitCount || 0;
            }
          })
          .finally(() => {
            nextTick(() => {
              pageLoading.value = false;
            });
          });
      }
    })
    .finally(() => {
      nextTick(() => {
        pageLoading.value = false;
      });
    });
}

function handleShowHomework(work: StudentWorkItemType) {
  if (!work.id) return;

  if (work.state === 0) {
    ElMessage.error('该同学未提交作业!');
    return;
  }

  getStudentPracticeHomeworkService(work.id).then((res) => {
    if (res.code === 0 && res.data) {
      homework.value = res.data;
      nextTick(() => {
        homeworkViewDialogRef.value?.changeDialogVisible();
      });
    }
  });
}

function handleRefresh() {
  getStudentPractice(defaultLevelValue.value);
  getStudentList();
}

function handleExport() {
  // 平板设备不支持导出
  if (isTablet()) {
    ElMessage.warning('请到PC端进行导出');
    return;
  }

  // 如果任意一个参数没值就不执行
  if (!deptCode.value || !defaultLevelValue.value || !activeStudentId.value || !volumeId.value) {
    ElMessage.error('请选择年级和学生');
    return;
  }

  downloadDisabled.value = true;

  exportUserWorksService({
    deptCode: deptCode.value,
    gradeId: defaultLevelValue.value,
    studentId: activeStudentId.value,
    volumeId: volumeId.value,
  })
    .then((res) => {
      if (res.code === 0 && res.data) {
        smartDownload(res.data, '学生成绩表.xlsx');
      } else {
        ElMessage.error(res.msg || '导出失败');
      }
    })
    .finally(() => {
      nextTick(() => {
        downloadDisabled.value = false;
      });
    });
}

onMounted(() => {
  getStudentList();
});
</script>
<style scoped lang="scss">
.student-practice-layout {
  :deep(.el-collapse-item__content) {
    padding-bottom: 0;
  }

  .filter-layout {
    background-color: #f7f9ff;

    :deep(.el-input__wrapper),
    :deep(.el-collapse-item__header),
    :deep(.el-collapse-item__wrap) {
      background-color: transparent;
    }
  }

  .practice-content {
    :deep(.level-layout) {
      .el-button:first-child {
        display: none;
      }
      .el-button {
        background-color: transparent;
        margin-left: 0;
        color: var(--text-200);
      }
      .el-button--primary {
        color: var(--el-color-primary);
      }
    }

    .correct-count {
      .el-button.is-disabled {
        color: #fff;
      }
    }

    .work-item {
      border: 1px solid #f5f5f5;
      border-radius: 8px;
      box-shadow: 0 2px 7px 0 rgba(0, 79, 77, 0.08);
      overflow: hidden;
    }

    .work-item-main {
      .cover {
        background-image: url('@/assets/images/course/homework-bg.png');
        background-repeat: no-repeat;
        background-position: center;
        background-size: cover;
      }
      .el-tag {
        background-color: var(--bg-tagBg);
      }
    }
  }
}

.student-row {
  &.active {
    background-color: #e6eaf5;
    color: var(--el-color-primary);
  }
}
</style>
