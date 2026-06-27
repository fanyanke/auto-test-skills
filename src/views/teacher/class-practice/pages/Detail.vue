<template>
  <div class="class-practice-detail-layout flex flex-col flex-1 h-full overflow-hidden">
    <!-- 头部信息 -->
    <div class="detail-header mb-6">
      <div class="flex items-center gap-2 text-xl font-bold text-[#333] mb-2">
        <span>{{ classInfo?.levelName }}</span>
        <span>{{ classInfo?.name || '班级详情' }}</span>
        <span class="text-gray-400 font-normal">(班级码: {{ classInfo?.classId || '-' }})</span>
        <ElTooltip content="复制">
          <ElIcon
            @click="copyTextToClipboard(classInfo?.classId || '')"
            class="cursor-pointer text-gray-400 hover:opacity-80"
            ><CopyDocument
          /></ElIcon>
        </ElTooltip>
      </div>
      <div v-if="classInfo?.progress" class="flex items-center gap-4 text-sm text-gray-500">
        <span
          >授课周期: {{ classInfo?.startTime?.split(' ')[0] }} ——
          {{ classInfo?.endTime?.split(' ')[0] }}</span
        >
        <ElTag
          :color="CLASS_PROGRESS_BG_COLOR[classInfo?.progress || '未分班'].bg"
          class="!border-none px-3 !text-white"
        >
          <img
            class="size-4 max-w-4 max-h-4"
            :src="CLASS_PROGRESS_BG_COLOR[classInfo?.progress || '未分班'].icon"
            alt=""
          />
          <span>
            {{ classInfo?.progress || '未分班' }}
          </span>
        </ElTag>
      </div>
    </div>

    <!-- 工具栏 -->
    <div class="detail-toolbar flex items-center justify-between mb-4 pb-4">
      <!-- <ElCheckbox v-model="checkedAll" @change="handleSelectedAll" label="全选" /> -->
      <!-- 空占位 -->
      <div></div>
      <div class="flex items-center gap-4">
        <ElInput
          v-model="searchKey"
          placeholder="请输入姓名或账号"
          clearable
          style="width: 12.5rem"
        >
          <template #prefix>
            <ElIcon><Search /></ElIcon>
          </template>
        </ElInput>
        <div class="flex items-center gap-2 text-sm text-gray-500">
          <span>展示方式:</span>
          <ElSelect v-model="params.showType" size="small" class="h-8" style="width: 7.5rem">
            <ElOption label="分组视图" :value="0" />
            <ElOption label="全班视图" :value="1" />
          </ElSelect>
        </div>
        <div class="flex items-center gap-2 text-sm text-gray-500">
          <span>排序方式:</span>
          <ElSelect v-model="params.sortType" size="small" class="h-8" style="width: 7.5rem">
            <ElOption label="学号" :value="0" />
            <ElOption label="姓名" :value="1" />
            <ElOption label="小红花" :value="2" />
            <ElOption label="添加顺序" :value="3" />
          </ElSelect>
        </div>
      </div>
    </div>

    <div v-loading="loading" class="detail-content flex-1 overflow-y-auto hide-scrollbar">
      <ElCollapse
        expand-icon-position="left"
        v-model="activeGroups"
        class="group-collapse border-none"
      >
        <ElCollapseItem v-for="group in displayGroupList" :key="group.id" :name="group.id">
          <template #title>
            <div class="group-header flex items-center justify-between w-full pr-4">
              <div class="flex items-center gap-4">
                <span class="text-base font-bold text-gray-800">{{ group.deptName }}</span>
                <span class="text-sm text-gray-400">({{ group.userCount }}名)</span>
                <div class="flex items-center gap-1 text-primary">
                  <span class="text-sm font-medium">{{
                    group.studentList?.reduce((acc, cur) => acc + (cur.redFlower || 0), 0)
                  }}</span>
                  <span class="text-sm">
                    <img class="max-w-5 max-h-5" :src="RedFlowerIcon" alt="" />
                  </span>
                </div>
              </div>
              <!-- <div class="flex items-center gap-3">
                <ElIcon
                  class="text-gray-400 hover:text-primary transition-colors cursor-pointer"
                  :size="18"
                  ><EditPen
                /></ElIcon>
                <ElIcon
                  class="text-gray-400 hover:text-primary transition-colors cursor-pointer"
                  :size="18"
                  ><Share
                /></ElIcon>
                <ElIcon
                  class="text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                  :size="18"
                  ><Delete
                /></ElIcon>
              </div> -->
            </div>
          </template>

          <div class="student-list border-t border-gray-50">
            <div
              v-for="student in group.studentList"
              :key="student.id"
              class="student-row flex items-center p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-none"
            >
              <!-- <ElCheckbox
                @change="(val: CheckboxValueType) => handleStudentChecked(val as boolean, student)"
                v-model="student.checked"
                class="!mr-4"
              /> -->

              <div class="student-main flex-1 flex items-center gap-48">
                <div class="w-32 truncate text-sm">{{ student.userName }}</div>
                <div class="flex items-center gap-2 w-32 truncate">
                  <span class="text-sm font-bold">{{ student.realName }}</span>
                </div>
                <div
                  class="flex items-center gap-2 red-flower-layout w-32"
                  :class="{ 'is-tablet': isTablet() }"
                >
                  <!-- 减小红花 -->
                  <span
                    class="cursor-pointer jian select-none"
                    :class="{ 'cursor-not-allowed': student.redFlower === 0 }"
                    @click="changeRedFlower(student, -1)"
                    >-</span
                  >
                  <div class="red-flower flex items-center gap-1">
                    <span class="text-sm font-medium text-primary">{{
                      student.redFlower || 0
                    }}</span>
                    <span class="text-sm">
                      <img class="max-w-5 max-h-5" :src="RedFlowerIcon" alt="" />
                    </span>
                  </div>
                  <span class="cursor-pointer jia select-none" @click="changeRedFlower(student, 1)"
                    >+</span
                  >
                </div>
                <ElTag
                  size="small"
                  class="group-tag px-2 py-0.5 text-xs rounded !text-white min-w-14"
                >
                  {{ student.deptCode_dictText }}
                </ElTag>
              </div>
              <div class="student-actions flex items-center gap-6">
                <ElLink
                  type="primary"
                  underline="never"
                  class="text-sm"
                  @click="goToStudentPractice(student)"
                  >查看练习</ElLink
                >
                <ElLink
                  type="primary"
                  underline="never"
                  class="text-sm"
                  @click="handleSelectStudentInfo(student)"
                  >学生信息</ElLink
                >
              </div>
            </div>
          </div>
        </ElCollapseItem>
      </ElCollapse>
    </div>

    <UserInfoDialog ref="userInfoDialogRef" :studentInfo="studentInfo"> </UserInfoDialog>
  </div>
</template>

<script setup lang="ts">
import {
  getClassStudentListService,
  awardRedFlowerService,
  getStudentInfoService,
} from '@/api/modules/class';
import type { GroupListType, StudentItemType, StudentDetailType } from '@/types/modules/class';
import { useRoute, useRouter } from 'vue-router';
import useRouteStore from '@/stores/route';
import useSchoolSwitchStore from '@/stores/schoolSwitch';

import { CopyDocument, Search } from '@element-plus/icons-vue';
import { CLASS_PROGRESS_BG_COLOR } from '@/utils/statusMap';
import { copyTextToClipboard } from '@/utils/comm';
import { isTablet } from '@/utils/device';
import RedFlowerIcon from '@/assets/images/course/小红花.svg';
import UserInfoDialog from '@/components/common/user-gropu-info-dialog/Index.vue';

const route = useRoute();
const router = useRouter();
const routeStore = useRouteStore();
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
}>();

const emit = defineEmits<{}>();

const userInfoDialogRef = ref<InstanceType<typeof UserInfoDialog>>();

const params = ref({
  // 班级id
  departId: props.id || '',
  // 展示类型 0:分组视图 1:全班视图
  showType: 0,
  // 排序类型 0:学号 1:姓名 2:小红花 3:添加顺序
  sortType: 0,
});
const groupList = ref<GroupListType[]>([]);
const classInfo = ref<{
  levelName: string;
  name: string;
  classId: string;
  deptCode: string;
  startTime: string;
  endTime: string;
  progress: keyof typeof CLASS_PROGRESS_BG_COLOR;
} | null>(null);

const loading = ref(false);

const activeGroups = ref<string[]>([]);
const searchKey = ref('');
// 选中的学生
const checkedStudents = ref<StudentItemType[]>([]);
const checkedAll = ref(false);

const studentInfo = ref<StudentDetailType>({
  id: '',
  userName: '',
  realName: '',
  schoolDeptCode: '',
  qualityLevel: 0,
  qualityLevelName: '',
  departs: [],
});

/**
 * 过滤后的展示列表
 */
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

watch(
  () => params.value,

  () => {
    getStudentList();
  },
  {
    deep: true,
    immediate: true,
  },
);

function getStudentList() {
  if (!props.id && !params.value.departId) return;
  loading.value = true;
  getClassStudentListService(params.value)
    .then((res) => {
      if (res.code === 0 && res.data) {
        groupList.value = res.data.groupList;
        activeGroups.value = res.data.groupList.map((g) => g.id);
        // 循环添加学生的选中字段
        groupList.value.forEach((group) => {
          group.studentList.forEach((student) => {
            student.checked = false;
          });
        });
      }
    })
    .finally(() => {
      loading.value = false;
    });
}

function changeRedFlower(student: StudentItemType, type: 1 | -1) {
  // 如果是减小红花，并且红花数量为0，则不进行操作
  if (type === -1 && student.redFlower === 0) {
    return;
  }

  // 调接口
  awardRedFlowerService({
    studentIds: [student.id],
    amount: type,
  }).then((res) => {
    if (res.code === 0) {
      student.redFlower += type;
    }
  });
}

function handleSelectedAll() {
  // 全选
  groupList.value.forEach((group) => {
    group.studentList.forEach((student) => {
      student.checked = checkedAll.value;
      if (checkedAll.value) {
        checkedStudents.value.push(student);
      } else {
        checkedStudents.value = [];
      }
    });
  });
}

function handleStudentChecked(val: boolean, student: StudentItemType) {
  // 检查是否已经存在
  const index = checkedStudents.value.findIndex((s) => s.id === student.id);
  if (val) {
    if (index === -1) {
      checkedStudents.value.push(student);
    }
  } else {
    if (index !== -1) {
      checkedStudents.value.splice(index, 1);
    }
  }
}

function goToStudentPractice(student: StudentItemType) {
  // 添加当前路径到面包屑，保留参数用于回显
  routeStore.setExtraBreadcrumbs([
    {
      name: classInfo.value?.name || '班级详情',
      path: route.fullPath,
      state: window.history.state,
      clickable: true,
    },
  ]);

  router.push({
    name: 'StudentPractice',
    params: {
      id: props.id,
      studentId: student.id,
    },
    query: {
      showType: params.value.showType,
      deptCode: classInfo.value?.deptCode || '',
    },
  });
}

function handleSelectStudentInfo(student: StudentItemType) {
  getStudentInfoService(student.id).then((res) => {
    if (res.code === 0 && res.data) {
      studentInfo.value = res.data;
    }
  });
  nextTick(() => {
    userInfoDialogRef.value?.changeDialogVisible();
  });
}

onMounted(() => {
  const historyState = window.history.state;
  if (historyState && historyState.name) {
    classInfo.value = {
      levelName: historyState.levelName,
      name: historyState.name,
      classId: historyState.classId,
      deptCode: historyState.deptCode || historyState.classId,
      startTime: historyState.startTime,
      endTime: historyState.endTime,
      progress: historyState.progress || '',
    };
  }
});

defineOptions({
  name: 'ClassPracticeDetail',
});
</script>

<style scoped lang="scss">
.class-practice-detail-layout {
  .detail-header {
    :deep(.el-tag) {
      .el-tag__content {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }
  }
}

.group-collapse {
  :deep(.el-collapse-item__header) {
    height: 56px;
    line-height: 56px;
    padding-left: 12px;
    border-radius: 4px;
    border-bottom: none;
    &.is-active {
      border-radius: 4px 4px 0 0;
      margin-bottom: 0;
    }
  }
  :deep(.el-collapse-item__wrap) {
    border-bottom: none;
    margin-bottom: 8px;
    border-radius: 0 0 4px 4px;
    border-top: none;
  }
  :deep(.el-collapse-item__content) {
    padding-bottom: 0;
  }
}

.detail-toolbar {
  .el-select {
    :deep(.el-select__wrapper) {
      height: 100%;
    }
  }
}

.student-row {
  &:last-child {
    border-bottom: none;
  }

  .red-flower-layout {
    &:hover:not(.is-tablet) {
      .jian,
      .jia {
        opacity: 1;
      }
    }

    &.is-tablet {
      .jian,
      .jia {
        opacity: 1;
      }
    }
  }

  .jian,
  .jia {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 1px solid var(--el-color-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--el-color-primary);
    font-size: 18px;
    opacity: 0;
    transition: opacity 0.3s;
  }
}
</style>
