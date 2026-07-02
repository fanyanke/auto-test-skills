<template>
  <div class="home-layout">
    <!-- 首屏跳转list列表 -->
    <div class="flex flex-row justify-center home-list">
      <div
        @click="gotoMoreClickPathFunc(item.path as keyof typeof gotoMoreClickMap)"
        class="flex flex-col items-center justify-center gap-4 text-xl item mouse-hover-float"
        :class="{
          '!cursor-not-allowed': notOpenRouteList.includes(item.path),
          'is-tablet': isTablet(),
        }"
        v-for="item in list"
        :key="item.path"
      >
        <img class="size-24" :src="item.icon" alt="" />
        <span>{{ item.title }}</span>
      </div>
    </div>

    <!-- 课程 -->
    <div
      class="home-content main-center-width"
      :class="{
        '!pb-14': !hasExam && papersList.length === 0,
      }"
    >
      <div class="flex flex-col gap-8 course-layout">
        <div class="flex items-center justify-between title">
          <span class="text-50">课程</span>
          <img
            @click="gotoMoreClickPathFunc('/course')"
            class="cursor-pointer size-7"
            :src="MoreIcon"
            alt=""
          />
        </div>

        <Course :CourseCover="CourseCover" :courseInfoCardList="courseInfoCardList" />
      </div>

      <div v-if="hasExam || papersList.length" class="bottom-bg-img-layout">
        <!-- 渐变分割矩形 -->
        <div class="relative mt-20 rectangle -z-10"></div>

        <!-- 考试中心、题库训练 -->
        <div class="exam-question-layout !-mt-40 flex gap-6 main-center-width">
          <template v-if="hasExam">
            <div class="relative p-6 exam-layout">
              <div class="flex items-center justify-between mb-4 title">
                <span class="text-50">考试中心</span>
                <img
                  @click="gotoMoreClickPathFunc('/exam-center')"
                  class="cursor-pointer size-6"
                  :src="MoreIcon"
                  alt=""
                />
              </div>
              <hr class="mb-6" />
              <div class="content">
                <img
                  class="mb-5 exam-cover"
                  :src="examData?.examCategory.cover || ExamCover"
                  alt=""
                />
                <div class="info">
                  <div class="flex items-center gap-2 mb-4 info-title">
                    <div class="h-6 px-2 text-sm custom-tag">
                      {{ examData?.exam.examType === '1' ? '正式考试' : '模拟考试' }}
                    </div>
                    <div class="text-xl exam-title text-50">{{ examData?.exam.title }}</div>
                  </div>
                  <div class="flex flex-col gap-2 info-list">
                    <div
                      class="flex items-center gap-2 info-item"
                      v-for="item in examInfoList"
                      :key="item.title"
                    >
                      <div class="flex items-center gap-2 text-base icon-layout text-200">
                        <img class="size-4" :src="item.icon" alt="" />
                        <span class="">{{ item.title + ':' }}</span>
                        <span>{{ item.content }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <ElButton
                  @click="gotoMoreClickPathFunc('/exam-center', examData?.exam.id)"
                  class="absolute h-9 bottom-6 right-6"
                  type="primary"
                  >进入考试</ElButton
                >
              </div>
            </div>
          </template>
          <div class="p-6 question-layout" :class="{ 'flex-1': !hasExam }">
            <div class="flex items-center justify-between mb-4 title">
              <span class="text-50">题库训练</span>
              <img
                @click="gotoMoreClickPathFunc('/question-bank-training')"
                class="cursor-pointer size-6"
                :src="MoreIcon"
                alt=""
              />
            </div>
            <hr class="mb-6" />
            <div class="content">
              <div class="flex flex-col gap-5 question-list">
                <div
                  v-if="papersList.length"
                  class="relative p-5 bg-white rounded-lg overflow-hidden question-item mouse-hover-float-shadow"
                  :class="{ 'is-tablet': isTablet() }"
                  v-for="(item, index) in papersList"
                  :key="index"
                >
                  <span v-if="item.isFree" class="is-free-tag">免费</span>
                  <span v-else-if="item.isActive" class="is-free-tag active">已激活</span>
                  <span v-else class="is-free-tag not-active">未激活</span>
                  <div
                    class="flex items-center gap-2 mb-4 text-xl font-medium question-title text-50"
                  >
                    <span>{{ item.title }}</span>
                    <div v-if="item.isLast" class="h-6 px-2 text-sm custom-tag">上次训练</div>
                    <div v-if="item.grade" class="h-6 px-2 text-sm custom-tag grade-tag">{{ item.grade }}</div>
                  </div>
                  <div class="flex flex-col gap-2 info-list">
                    <div v-for="(info, idx) in getQuestionInfoList(item)" :key="idx" class="flex">
                      <div class="flex items-center gap-2 text-base icon-layout text-200">
                        <img class="size-4" :src="info.icon" alt="" />
                        <span>{{ info.label }}：{{ info.value }}</span>
                      </div>
                    </div>
                  </div>
                  <ElButton
                    class="absolute h-9 right-5 bottom-5"
                    type="primary"
                    @click="conTrain(item, 13)"
                    >{{ item.isLast ? '继续训练' : '开始训练' }}</ElButton
                  >
                </div>

                <ElEmpty v-else class="mt-[16%]" description="暂无数据" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { getUnifyToken } from '@/utils/storage';
import { isTablet } from '@/utils';
import { getQuestionBankPaging, checkProcess, getExamListService } from '@/api/modules/list';
import type { MyExamItem } from '@/types/modules/api/exam';
import { getHomeCourseService } from '@/api/modules/course';
import { useCourseStore } from '@/stores';
import useUserStore from '@/stores/user';

import Course from '@/components/common/course/Index.vue';

// 导入list所需的Icon图标，【课程、考试中心、题库训练、AI工具、训练中心、错题本、我的学习、素养课程】
import CourseIcon from '@/assets/images/home/icon/课程.svg';
import ExamCenterIcon from '@/assets/images/home/icon/考试中心.svg';
import QuestionBankTrainingIcon from '@/assets/images/home/icon/题库训练.svg';
import AIToolsIcon from '@/assets/images/home/icon/AI工具.svg';
import TrainingCenterIcon from '@/assets/images/home/icon/训练中心.svg';
import MistakeBookIcon from '@/assets/images/home/icon/错题本.svg';
import MyLearningIcon from '@/assets/images/home/icon/我的学习.svg';
import MoralEducationIcon from '@/assets/images/home/icon/素养平台.svg';

import MoreIcon from '@/assets/images/home/icon/更多.svg';
import { useLayoutStore } from '@/stores/layout';
import CourseCover from '@/assets/images/home/课程封面.png';
import ExamCover from '@/assets/images/home/考试封面.png';

// 课程Icon图标，【课件数、课时数、参与人数、完成度】
import CourseCountIcon from '@/assets/images/home/icon/课件数.svg';
import CourseTimeIcon from '@/assets/images/home/icon/课时数.svg';
import CourseParticipantIcon from '@/assets/images/home/icon/参与人数.svg';
import CourseCompletionIcon from '@/assets/images/home/icon/完成度.svg';

// 考试Icon图标，【测试周期、作答次数】
import ExamTextIcon from '@/assets/images/home/icon/icon-测试周期.svg';
import ExamAnswerIcon from '@/assets/images/home/icon/icon-作答次数.svg';

// 题库训练Icon图标，【试题数量、创建时间】
import QuestionBankTrainingCountIcon from '@/assets/images/home/icon/icon-试题数量.svg';
import QuestionBankTrainingTimeIcon from '@/assets/images/home/icon/icon-创建时间.svg';

// 公共Icon图标，【更新时间--考试时长】
import TimeIcon from '@/assets/images/home/icon/icon-更新时间.svg';

const isDev = import.meta.env.DEV;

const router = useRouter();
const layoutStore = useLayoutStore();
const courseStore = useCourseStore();
const userStore = useUserStore();

// 暂时不开放的路由
const notOpenRouteList = ['/mistake-book', '/my-learning'];
const state = reactive({
  questionBankParams: {
    current: 1,
    size: 3,
    params: {
      dataType: 1,
      isTrain: true,
    },
  },
});
const gotoMoreClickMap = {
  '/course': () => {
    router.push('/course');
  },
  '/exam-center': (examId?: number | string) => {
    if (examId) {
      router.push(`/exam-center?examId=${examId}`);
    } else {
      router.push('/exam-center');
    }
  },
  '/question-bank-training': (repoId?: number | string) => {
    if (repoId) {
      router.push(`/question-bank-training?repoId=${repoId}`);
    } else {
      router.push('/question-bank-training');
    }
  },
  '/ai-tools': () => {
    router.push('/ai-tools');
  },
  '/training-center': () => {
    router.push('/training-center');
  },
  '/mistake-book': () => {
    ElMessage.warning('错题本正在开发中，敬请期待');
  },
  '/my-learning': () => {
    ElMessage.warning('我的学习正在开发中，敬请期待');
  },
  '/moral-education': () => {
    const token = getUnifyToken();
    const userSig = userStore.userInfo?.userSig;
    let url = import.meta.env.VITE_AIQP_BASE_URL;
    // let url = 'http://localhost:288/aiqp/auth';
    if (token && userSig) {
      const separator = url.includes('?') ? '&' : '?';
      url = `${url}${separator}token=${token}&userSig=${userSig}`;
    }
    window.open(url);
  },
};

const list = [
  {
    icon: CourseIcon,
    title: '课程',
    path: '/course',
  },
  {
    icon: ExamCenterIcon,
    title: '考试中心',
    path: '/exam-center',
  },
  {
    icon: QuestionBankTrainingIcon,
    title: '题库训练',
    path: '/question-bank-training',
  },
  {
    icon: AIToolsIcon,
    title: 'AI工具',
    path: '/ai-tools',
  },
  {
    icon: TrainingCenterIcon,
    title: '训练中心',
    path: '/training-center',
  },
  {
    icon: MistakeBookIcon,
    title: '错题本',
    path: '/mistake-book',
  },
  {
    icon: MyLearningIcon,
    title: '我的学习',
    path: '/my-learning',
  },
  {
    icon: MoralEducationIcon,
    title: '素养课程',
    path: '/moral-education',
  },
];

const courseInfoCardList = ref([
  {
    icon: CourseTimeIcon,
    title: '课时数',
    content: '24',
  },
  {
    icon: CourseCountIcon,
    title: '资源数',
    content: '30',
  },
  {
    icon: CourseParticipantIcon,
    title: '参与人数',
    content: '100',
  },
  {
    icon: CourseCompletionIcon,
    title: '完成度',
    content: '20%',
  },
]);

const examInfoList = computed(() => {
  if (!examData.value) return [];
  const exam = examData.value.exam;
  return [
    {
      icon: ExamTextIcon,
      title: '测试周期',
      content: `${exam.startTime} 至 ${exam.endTime}`,
    },
    {
      icon: TimeIcon,
      title: '考试时长',
      content: exam.totalTime ? `${exam.totalTime}分钟` : '—',
    },
    {
      icon: ExamAnswerIcon,
      title: '作答次数',
      content: exam.chance ? `${exam.chance}次` : '不限',
    },
  ];
});
const papersList = ref<any[]>([]);
const trainData = ref();
const examData = ref<MyExamItem | null>(null);
const hasExam = computed(() => !!examData.value);
const getQuestionInfoList = (item: any) => [
  {
    icon: QuestionBankTrainingCountIcon,
    label: '试题数量',
    value: item.quCount,
  },
  {
    icon: QuestionBankTrainingTimeIcon,
    label: '创建时间',
    value: item.createTime,
  },
  {
    icon: TimeIcon,
    label: '更新时间',
    value: item.updateTime,
  },
];

function gotoMoreClickPathFunc(type: keyof typeof gotoMoreClickMap, repoId?: number | string) {
  gotoMoreClickMap[type]?.(repoId);
}
const getQuestionBankFun = () => {
  getQuestionBankPaging(state.questionBankParams).then((resp) => {
    if (resp.code === 0 && resp.data && resp.data.records) {
      papersList.value = resp.data.records;
    }
  });
};

/**
 * 获取最近一场考试（正式+模拟）
 * 根据 startTime 筛选最近且未结束的考试
 */
function getExamList() {
  Promise.all([getExamListService(1), getExamListService(2)]).then(([formalResp, mockResp]) => {
    const allExams: MyExamItem[] = [];
    if (formalResp.code === 0 && formalResp.data?.length) {
      allExams.push(...formalResp.data);
    }
    if (mockResp.code === 0 && mockResp.data?.length) {
      allExams.push(...mockResp.data);
    }

    // 过滤掉已完成的考试（examStatus === 0 表示已考完）
    const unfinished = allExams.filter((e) => e.examStatus !== 0);
    if (!unfinished.length) {
      examData.value = null;
      return;
    }

    // 按 startTime 降序排序，取最近一条
    unfinished.sort((a, b) => {
      const aTime = new Date(a.exam.startTime).getTime();
      const bTime = new Date(b.exam.startTime).getTime();
      return bTime - aTime;
    });
    examData.value = unfinished[0] || null;
  });
}

// 获取训练状态
const getCheckProcess = () => {
  checkProcess().then((resp) => {
    if (resp.code === 0 && resp.data) {
      trainData.value = resp.data;
    }
  });
};

const conTrain = (item: any, mode: number) => {
  if (!item.isFree && !item.isActive) {
    layoutStore.activeCodeDialogVisible = true;
    return;
  }
  gotoMoreClickPathFunc('/question-bank-training', item.id);
};

function getHomeCourse() {
  getHomeCourseService().then((resp) => {
    const { code, data, msg } = resp;
    if (code === 0 && data?.id) {
      const firstCourse = data;
      if (firstCourse) {
        courseStore.convertInterfaceToCourseInfo(firstCourse);
      }
    } else {
      console.warn('获取首页课程失败: ', msg);
    }
  });
}

onMounted(() => {
  getExamList();
  getQuestionBankFun();
  getHomeCourse();

  if (isTablet()) {
    // 移除素养课程
    list.pop();
  }
});

// 监听激活成功，刷新题库列表
watch(
  () => layoutStore.activationSuccess,
  (val) => {
    if (val) {
      layoutStore.activationSuccess = false;
      getQuestionBankFun();
    }
  },
);
</script>

<style scoped lang="scss">
.home-layout {
  .home-list {
    margin-top: 502px;
    gap: 92px;
  }

  .home-content {
    margin-top: 85.6px;
    padding-top: 80px;
    padding-bottom: 0;

    .course-layout {
      .title {
        font-size: 32px;
      }

      :deep(.content) {
        background: rgba(255, 255, 255, 0.4);
        border-radius: 12px;
        box-shadow: 0px 0px 7px 0px rgba(255, 255, 255, 0.4) inset;
        backdrop-filter: blur(8px);

        .cover {
          width: 425px;
          height: 240px;
          opacity: 0.8;
        }

        .info {
          .msg {
            // max-width: 659px;
          }
        }

        /* .info-item {
          width: 164px;
          height: 80px;
        } */
      }
    }

    .bottom-bg-img-layout {
      width: 100vw;
      background-image: url('@/assets/images/home/首页bg.png');
      background-size: cover;
      background-position: center;
      padding-bottom: 80px;
      margin-left: -160px;
    }

    .rectangle {
      width: 100vw;
      height: 240px;
      background: linear-gradient(179deg, #edf3ff 0%, rgba(237, 243, 255, 0) 100%);
    }

    .exam-question-layout {
      height: 710px;

      .title {
        font-size: 32px;
      }

      hr {
        height: 1px;
        background-color: var(--text-50);
      }

      .exam-layout,
      .question-layout {
        height: 100%;
        border-radius: 16px;
        backdrop-filter: blur(8px);
        background: rgba(255, 255, 255, 0.4);
        box-shadow: 0 0 7px 0 rgba(255, 255, 255, 0.4) inset;
      }

      .exam-layout {
        width: 788px;
        flex-shrink: 0;

        .exam-cover {
          width: 740px;
          height: 417px;
        }
      }

      .question-layout {
        width: 788px;

        &.flex-1 {
          width: 100%;
        }

        .question-item {
          height: 182px;
        }
      }
    }

    .custom-tag {
      width: 72px;
      background-color: var(--bg-tagBg);
      color: var(--el-color-primary);
      padding-top: 2px;
      padding-bottom: 2px;
      border-radius: 4px;
    }

    .grade-tag {
      width: auto;
      padding-left: 8px;
      padding-right: 8px;
    }

    .is-free-tag {
      position: absolute;
      top: 5px;
      right: -20px;
      transform: rotate(45deg);
      height: 20px;
      width: 70px;
      background-color: #fdebb3;
      color: #ffc24b;
      font-size: 12px;
      text-align: center;
      line-height: 20px;
      z-index: 1;

      &.not-active {
        color: #fff;
        background-color: #ccc;
        font-size: 10px;
      }

      &.active {
        color: #67c23a;
        background-color: #e1f3d8;
        font-size: 10px;
      }
    }
  }
}
</style>
