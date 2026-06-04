<template>
  <div v-loading="loading" class="w-full p-6 bg-white teacher-course-detail-layout rounded-2xl">
    <CoursePage @goto-give="handleGotoGive"> </CoursePage>

    <ElDialog
      align-center
      class="!w-[1000px] max-h-[88vh] overflow-y-auto !rounded-2xl hide-scrollbar give-lesson-dialog"
      :show-close="false"
      modal-class="give-lesson-dialog-modal"
      v-model="giveLessonDialogVisible"
    >
      <template #header>
        <div class="flex items-center justify-between header-layout">
          <div class="flex items-center gap-2 class-number">
            <span class="font-semibold">课堂号：{{ classNumber }}</span>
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
          <div class="course-cover w-full h-[536px] rounded-xl overflow-hidden">
            <img class="size-full" :src="courseInfo.courseCover || DefaultCourseCover" alt="" />
          </div>
          <div class="select-give-class">
            <ElCard>
              <div
                class="card-layout flex flex-col justify-between min-h-[68px] gap-1 give-class-card"
              >
                <div class="flex items-center justify-between title">
                  <span class="text-lg">选择授课班级 </span>
                  <ElSelect v-model="selectedProgress" class="!w-40 h-9">
                    <ElOption
                      v-for="option in progressOptions"
                      :key="option"
                      :label="option"
                      :value="option"
                    ></ElOption>
                  </ElSelect>
                </div>
                <div class="class-list flex">
                  <ElRadioGroup
                    v-if="filteredClassList.length"
                    class="!grid grid-cols-6 gap-y-2 w-full"
                    v-model="selectedClass"
                  >
                    <ElRadio
                      v-for="classInfo in filteredClassList"
                      :key="classInfo.id"
                      :label="classInfo.id"
                      :value="classInfo.id"
                    >
                      {{ classInfo.deptName }}
                    </ElRadio>
                  </ElRadioGroup>
                  <ElEmpty v-else description="暂无班级" :image-size="100" class="flex-1 !p-0" />
                </div>
              </div>
            </ElCard>
          </div>
          <div class="class-manage">
            <ElCard>
              <div class="card-layout min-h-[68px] class-manage-card flex flex-col justify-between">
                <div class="text-lg title">课堂管理</div>
                <div class="manage-btns">
                  <ElCheckbox v-model="allowHandUp" label="允许学生举手" />
                  <ElCheckbox v-model="allowScreenLock" label="学生屏幕锁屏" />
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
          <ElButton
            class="w-[240px] !h-12 !rounded-xl !text-xl"
            type="primary"
            :loading="startLessonLoading"
            @click="startLesson"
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
  startClazzService,
} from '@/api';
import useUserStore from '@/stores/user';
import { copyTextToClipboard, asyncPriority } from '@/utils/comm';
import { ClassUtil } from '@/utils/ClassUtil';
import { isAdmin, isTeacher } from '@/utils';
import { imService } from '@/utils/IM/IMService';
import { SysResourceType } from '@/utils/statusMap';
import { CompleteFileChecker } from '@/utils/FileTypeChecker';
import type { ResourceType } from '@/types/modules/department';
import type { ChildrenType } from '@/types/modules/api/course';
import DefaultCourseCover from '@/assets/images/course/课程封面@2x.png';

const route = useRoute();
const router = useRouter();

const courseStore = useCourseStore();
const userStore = useUserStore();
const { courseInfo, coursewareInfo, teachingClassList } = storeToRefs(courseStore);
const { personalClassNumber } = storeToRefs(userStore);

const loading = ref(false);
// 开始授课按钮loading
const startLessonLoading = ref(false);
// 授课弹窗
const giveLessonDialogVisible = ref(false);
// 课堂号
const classNumber = ref(personalClassNumber.value);
// 是否使用个人课堂号
const usePersonalClassNumber = ref(true);
// 选中的班级
const selectedClass = ref<string>('');
// 授课进度筛选：进行中、未开始、已完结
const selectedProgress = ref('进行中');
// 进度筛选选项
const progressOptions = ['进行中', '未开始', '已完结'];
// 允许举手
const allowHandUp = ref(true);
// 学生屏幕锁屏
const allowScreenLock = ref(false);
// 当前授课的课件
const currentCourseware = ref<ResourceType | null>(null);

// 按课程等级筛选班级，再按 progress 过滤
const filteredClassList = computed(() => {
  const allChildren: ChildrenType[] = [];
  teachingClassList.value?.forEach((item) => {
    if (item.deptName !== courseInfo.value.grade) return;
    if (item.children?.length) {
      allChildren.push(...item.children);
    }
  });
  return allChildren.filter((child) => child.progress === selectedProgress.value);
});

// 切换进度筛选时重置选中的班级
watch(selectedProgress, () => {
  const firstClass = filteredClassList.value[0];
  selectedClass.value = firstClass?.id || '';
});

function getClassNumber() {
  if (usePersonalClassNumber.value) {
    classNumber.value = personalClassNumber.value;
    return;
  }
  getRandomClassNumberService()
    .then((res) => {
      if (res.code === 0) {
        classNumber.value = res.data || personalClassNumber.value;
      }
    })
    .catch(() => {
      classNumber.value = personalClassNumber.value;
    });
}

async function startLesson() {
  if (!currentCourseware.value) {
    ElMessage.error('请选择要授课的课件');
    return;
  }

  // currentCourseware 已经是用户选中的具体资源（BC 或 PPT）
  const selectedResource = currentCourseware.value;
  const isPPT = CompleteFileChecker.isPPTFile(selectedResource);
  const isBC = selectedResource.fileType === SysResourceType.BC;

  if (!isPPT && !isBC) {
    ElMessage.error('课件格式不支持授课');
    return;
  }

  startLessonLoading.value = true;
  try {
    // 发起开始授课请求
    const resp = await startClazzService({
      classNumber: classNumber.value,
      courseRefFileId: selectedResource.id || '',
      departId: selectedClass.value,
      hand: allowHandUp.value,
      practice: allowScreenLock.value,
    });

    if (resp.code === 0 && resp.data) {
      // 成功
      ElMessage.success('进入课堂中，请稍候');
      setTimeout(() => {
        if (isPPT) {
          ClassUtil.gotoPPTGiveClass(
            selectedResource,
            resp.data as string,
            classNumber.value ?? '',
          );
        } else {
          ClassUtil.gotoBCGiveClass(selectedResource, resp.data as string, classNumber.value ?? '');
        }
      }, 1000);
    } else {
      // 失败
      ElMessage.error(resp.msg || '开始授课失败，请稍后重试或联系管理员');
    }
  } catch (error) {
    ElMessage.error('开始授课失败，请稍后重试或联系管理员');
  } finally {
    setTimeout(() => {
      startLessonLoading.value = false;
    }, 1500);
  }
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

async function handleGotoGive(courseware: ResourceType) {
  // 非教师不处理授课
  if (!isTeacher()) return;

  // 检查是否有正在授课
  const resp = await findStartingClazzService();
  if (resp.code === 0 && resp.data) {
    // 有正在授课打开提示弹窗
    ElMessageBox.confirm(`您正在「${resp.data.clazzName}」课堂中，是否下课或回到课堂？`, '提示', {
      confirmButtonText: '下课并开始新授课',
      cancelButtonText: '回到课堂',
      type: 'warning',
      distinguishCancelAndClose: true,
    })
      .then(async () => {
        let leaveStudentIds = [];
        const memberList = await asyncPriority([getImGroupMemberList(resp.data.classNumber)]);
        if (memberList === null) {
          console.warn('Error: Get group member list failed, timeout out.');
        } else {
          leaveStudentIds = memberList?.data?.memberList
            ?.filter((item: any) => !item.isOnline)
            .map((item: any) => item.userID);
        }

        // 下课并开始新授课
        const endResp = await endClazzService({
          clazzId: resp.data.id,
          leaveStudentIds,
        });

        if (endResp.code === 0) {
          currentCourseware.value = courseware;

          ElMessage.success('已结束之前的授课');
          giveLessonDialogVisible.value = true;
        } else {
          ElMessage.error(endResp.msg);
        }
      })
      .catch((action: 'close' | 'cancel') => {
        // 点击取消按钮回到课堂
        if (action === 'cancel') {
          // 判断是否为 PPT 课件
          const pptCourseware = courseStore.findPPTCourseware(courseware);
          if (pptCourseware) {
            ClassUtil.gotoPPTGiveClass(resp.data, resp.data?.id, resp.data?.classNumber ?? '');
          } else {
            ClassUtil.gotoBCGiveClass(resp.data, resp.data?.id, resp.data?.classNumber ?? '');
          }
        }
      });
  } else {
    currentCourseware.value = courseware;

    giveLessonDialogVisible.value = true;
  }
}

onMounted(async () => {
  loading.value = true;
  // 优先检查courseInfo中的id是否与路由中params的id一致
  if (courseInfo.value.id === route.params.id || route.params.id === 'createId') {
    loading.value = false;
    // 如果当前课程和路由 id 一致 或路由 id 为 createId，说明是预览，不再请求课程详情
    return;
  } else {
    if (!route.params.id) {
      // 没有参数调回课程列表
      router.push({ name: 'CourseManage' });
      return;
    }
    const id = route.params.id as string;
    try {
      const res = await getCourseDetailService({ id });
      if (res.code === 0 && res.data) {
        await courseStore.convertInterfaceToCourseInfo(res.data);
      }
    } finally {
      loading.value = false;
    }
  }

  // 课程详情加载完成后获取班级列表（依赖 courseInfo.grade 做过滤）
  if (!isAdmin()) {
    getTeachingClassListService().then((res) => {
      if (res.code === 0 && res.data.length > 0) {
        teachingClassList.value = res.data;
      }
    });
  }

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
