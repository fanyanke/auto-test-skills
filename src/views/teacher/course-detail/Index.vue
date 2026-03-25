<template>
  <div class="w-full p-6 bg-white teacher-course-detail-layout rounded-2xl">
    <CoursePage @goto-give="handleGotoGive"> </CoursePage>

    <ElDialog
      top="4vh"
      class="!w-[1000px] h-[966px] max-h-[966px] overflow-y-auto !rounded-2xl hide-scrollbar give-lesson-dialog"
      :show-close="false"
      modal-class="give-lesson-dialog-modal"
      v-model="giveLessonDialogVisible"
    >
      <template #header>
        <div class="flex items-center justify-between header-layout">
          <div class="flex items-center gap-2 class-number">
            <span>课堂号：{{ classNumber }}</span>
            <ElTooltip content="复制" placement="top">
              <ElIcon
                class="cursor-pointer copy-icon"
                color="#666"
                @click="copyTextToClipboard(classNumber)"
              >
                <CopyDocument />
              </ElIcon>
            </ElTooltip>
          </div>
          <div class="flex items-center gap-2 change-class-number">
            <ElCheckbox
              v-model="usePersonalClassNumber"
              label="使用个人课堂号"
              @change="getClassNumber"
            ></ElCheckbox>

            <ElTooltip>
              <ElIcon color="#666">
                <WarningFilled />
              </ElIcon>

              <template #content>
                <div class="tooltip-content">
                  课堂号的使用方法（个人课堂号为您的专属课堂号）：
                  <br />
                  1、选择班级，班级中的学生可以通过输入课堂号登录，直接进入课堂。
                  <br />
                  2、未选择班级，将无法使用课堂号进行登录，学生需要先使用账号登录后才能使用课堂号。
                </div>
              </template>
            </ElTooltip>
          </div>
        </div>
      </template>

      <template #default>
        <div class="course-info flex flex-col gap-5">
          <div class="course-cover w-[952px] h-[536px] rounded-xl overflow-hidden">
            <img class="size-full" :src="courseInfo.courseCover" alt="" />
          </div>
          <div class="select-give-class">
            <ElCard>
              <div
                class="card-layout flex flex-col justify-between min-h-[68px] gap-1 give-class-card"
              >
                <div class="flex items-center justify-between title">
                  <span class="text-lg">选择授课班级 </span>
                  <ElSelect class="!w-40 h-9"></ElSelect>
                </div>
                <div class="class-list">
                  <ElRadioGroup class="!grid grid-cols-6 gap-y-2" v-model="selectedClass">
                    <ElRadio v-for="item in 20" :key="item" :label="item" :value="item">
                      {{ item }}
                    </ElRadio>
                  </ElRadioGroup>
                </div>
              </div>
            </ElCard>
          </div>
          <div class="class-manage">
            <ElCard>
              <div class="card-layout min-h-[68px] class-manage-card flex flex-col justify-between">
                <div class="text-lg title">课堂管理</div>
                <div class="manage-btns">
                  <ElCheckbox label="允许学生举手" />
                  <ElCheckbox label="学生屏幕锁屏" />
                </div>
              </div>
            </ElCard>
          </div>
        </div>
      </template>

      <template #footer>
        <div class="footer-layout flex items-center justify-center gap-4 mt-4">
          <ElButton
            class="w-[240px] !h-12 !rounded-xl !text-xl"
            plain
            type="primary"
            @click="giveLessonDialogVisible = false"
            >取消</ElButton
          >
          <ElButton class="w-[240px] !h-12 !rounded-xl !text-xl" type="primary" @click="startLesson"
            >开始授课</ElButton
          >
        </div>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
import { WarningFilled, CopyDocument } from '@element-plus/icons-vue';
import { useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import CoursePage from '@/components/common/course/CoursePage.vue';
import { useCourseStore } from '@/stores';
import {
  getCourseDetailService,
  getTeachingClassListService,
  getRandomClassNumberService,
  findStartingClazzService,
  endClazzService,
} from '@/api';
import useUserStore from '@/stores/user';
import { copyTextToClipboard, asyncPriority } from '@/utils/comm';
import { imService } from '@/utils/IM/IMService';

const route = useRoute();
const router = useRouter();

const courseStore = useCourseStore();
const userStore = useUserStore();
const { courseInfo, coursewareInfo, teachingClassList } = storeToRefs(courseStore);
const { personalClassNumber } = storeToRefs(userStore);

const loading = ref(false);
// 授课弹窗
const giveLessonDialogVisible = ref(false);
// 课堂号
const classNumber = ref(personalClassNumber.value);
// 是否使用个人课堂号
const usePersonalClassNumber = ref(true);
// 选中的班级
const selectedClass = ref<string>('');

function getClassNumber() {
  if (usePersonalClassNumber.value) {
    classNumber.value = personalClassNumber.value;
    return;
  }
  getRandomClassNumberService()
    .then(res => {
      if (res.code === 0) {
        classNumber.value = res.data || personalClassNumber.value;
      }
    })
    .catch(() => {
      classNumber.value = personalClassNumber.value;
    });
}

function startLesson() {
  giveLessonDialogVisible.value = true;
}

/**
 * 获取群成员列表
 * @param classNumer 课堂号
 */
function getImGroupMemberList(classNumer: string) {
  if (imService.chat) {
    return imService.chat.getGroupMemberList({
      groupID: classNumer,
      role: 'Member',
      count: 100,
      offset: 0,
    });
  } else {
    return new Promise((resolve, reject) => {
      resolve(null);
    });
  }
}

async function handleGotoGive(courseware: any) {
  // 检查是否有正在授课
  const resp = await findStartingClazzService();
  if (resp.code === 0 && resp.data) {
    // 有正在授课打开提示弹窗
    ElMessageBox.confirm(`您正在「${resp.data.clazzName}」课堂中，是否下课或回到课堂？`, '提示', {
      confirmButtonText: '下课并开始新授课',
      cancelButtonText: '回到课堂',
      type: 'warning',
    })
      .then(async () => {
        let leaveStudentIds = [];
        const memberList = await asyncPriority(getImGroupMemberList(resp.data.classNumber));
        console.log(memberList, '成员列表');
        if (memberList === null) {
          console.warn('Error: Get group member list failed, timeout out.');
        } else {
          leaveStudentIds = memberList
            ?.filter((item: any) => !item.isOnline)
            .map((item: any) => item.userID);
        }

        // 下课并开始新授课
        const endResp = await endClazzService({
          clazzId: resp.data.id,
          leaveStudentIds,
        });

        if (endResp.code === 0) {
          ElMessage.success('已结束之前的授课');
          giveLessonDialogVisible.value = true;
        } else {
          ElMessage.error(endResp.msg);
        }
      })
      .catch(() => {
        // 回到课堂
      });
    return;
  }

  console.log(courseware, 'courseware');
  giveLessonDialogVisible.value = true;
}

onMounted(() => {
  loading.value = true;
  // 优先检查courseInfo中的id是否与路由中params的id一致
  if (courseInfo.value.id === route.params.id || route.params.id === 'createId') {
    loading.value = false;
  } else {
    if (!route.params.id) {
      // 没有参数调回课程列表
      router.push({ name: 'CourseManage' });
      return;
    }
    const id = route.params.id as string;
    getCourseDetailService({ id })
      .then(res => {
        if (res.code === 0) {
          if (res.data) {
            courseStore.convertInterfaceToCourseInfo(res.data);
          }
        }
      })
      .finally(() => {
        loading.value = false;
      });
  }

  getTeachingClassListService().then(res => {
    if (res.code === 0) {
      teachingClassList.value = res.data;
    }
  });

  getClassNumber();
});
</script>

<style scoped lang="scss">
.teacher-course-detail-layout {
  :deep(.course-page-layout) {
    .cover {
      min-width: 425px;
    }
  }

  .copy-icon {
    &:hover {
      color: var(--el-color-primary);
    }
  }

  :deep(.give-lesson-dialog-modal) {
    .el-overlay-dialog {
      overflow: hidden;
    }
  }
}
</style>
