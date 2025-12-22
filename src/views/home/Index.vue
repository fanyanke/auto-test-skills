<template>
  <div class="home-layout">
    <!-- 首屏跳转list列表 -->
    <div class="home-list flex flex-row justify-center">
      <div
        @click="gotoMoreClickPathFunc(item.path as keyof typeof gotoMoreClickMap)"
        class="item flex flex-col items-center justify-center gap-4 text-xl mouse-hover-float"
        :class="{ '!cursor-not-allowed': notOpenRouteList.includes(item.path) }"
        v-for="item in list"
        :key="item.path"
      >
        <img class="size-24" :src="item.icon" alt="" />
        <span>{{ item.title }}</span>
      </div>
    </div>

    <!-- 课程 -->
    <div class="home-content main-center-width">
      <div class="course-layout flex flex-col gap-8">
        <div class="title flex items-center justify-between">
          <span class="text-50">课程</span>
          <img
            @click="gotoMoreClickPathFunc('/course')"
            class="size-7 cursor-pointer"
            :src="MoreIcon"
            alt=""
          />
        </div>
        <div class="content p-6 flex flex-row gap-5">
          <img class="cover" :src="CourseCover" alt="" />
          <div class="info flex flex-col justify-between">
            <div class="title mb-4 font-medium text-xl text-50">人工智能课程</div>
            <div class="msg mb-3 text-base text-100">
              想亲手搭建智能机器人？想让代码实现人脸识别、自动驾驶模拟？来解锁青少年人工智能趣味课堂！告别枯燥理论，从积木式编程入门，到
              AI
              模型训练实操，沉浸式玩转图像识别、语音交互、智能小车等趣味项目。专业导师手把手指导，将抽象算法转化为看得见的创意成果……
            </div>
            <!-- 课程有效期 -->
            <div class="validity-time text-200 mb-4 text-sm">有效期至2025-12-17</div>
            <div class="course-info-card grid grid-cols-4 gap-4">
              <div
                class="info-item bg-white rounded-lg p-3 gap-1 flex flex-col mouse-hover-float-shadow"
                v-for="item in courseInfoCardList"
                :key="item.content"
              >
                <div class="icon-layout text-100 flex items-center gap-2">
                  <img class="size-5" :src="item.icon" alt="" />
                  <span class="text-100">{{ item.title }}</span>
                </div>
                <span class="content text-50 font-medium leading-7">{{ item.content }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="bottom-bg-img-layout">
        <!-- 渐变分割矩形 -->
        <div class="rectangle mt-20 relative -z-10"></div>

        <!-- 考试中心、题库训练 -->
        <div class="exam-question-layout !-mt-40 flex gap-6 main-center-width">
          <div class="p-6 exam-layout relative">
            <div class="title flex items-center justify-between mb-4">
              <span class="text-50">考试中心</span>
              <img
                @click="gotoMoreClickPathFunc('/exam-center')"
                class="size-6 cursor-pointer"
                :src="MoreIcon"
                alt=""
              />
            </div>
            <hr class="mb-6" />
            <div class="content">
              <img class="exam-cover mb-5" :src="ExamCover" alt="" />
              <div class="info">
                <div class="info-title flex items-center gap-2 mb-4">
                  <div class="custom-tag h-6 text-sm px-2">模拟考试</div>
                  <div class="exam-title text-50 text-xl">人工智能课程模拟考试A</div>
                </div>
                <div class="info-list flex flex-col gap-2">
                  <div
                    class="info-item flex items-center gap-2"
                    v-for="item in examInfoList"
                    :key="item.title"
                  >
                    <div class="icon-layout text-200 flex items-center gap-2 text-base">
                      <img class="size-4" :src="item.icon" alt="" />
                      <span class="">{{ item.title + ':' }}</span>
                      <span>{{ item.content }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <ElButton
                @click="gotoMoreClickPathFunc('/exam-center')"
                class="h-9 absolute bottom-6 right-6"
                type="primary"
                >进入考试</ElButton
              >
            </div>
          </div>
          <div class="question-layout p-6">
            <div class="title flex items-center justify-between mb-4">
              <span class="text-50">题库训练</span>
              <img
                @click="gotoMoreClickPathFunc('/question-bank-training')"
                class="size-6 cursor-pointer"
                :src="MoreIcon"
                alt=""
              />
            </div>
            <hr class="mb-6" />
            <div class="content">
              <div class="question-list flex flex-col gap-5">
                <div
                  class="relative question-item p-5 bg-white rounded-lg mouse-hover-float-shadow"
                  v-for="item in papersList"
                  :key="item.title"
                >
                  <div
                    class="flex items-center gap-2 question-title text-xl text-50 mb-4 font-medium"
                  >
                    <span>{{ item.title }}</span>
                    <div v-if="item.isLast" class="custom-tag h-6 text-sm px-2">上次训练</div>
                  </div>
                  <div class="info-list flex flex-col gap-2">
                    <div
                      class="info-item flex items-center"
                      v-for="infoItem in item.infoList"
                      :key="infoItem.title"
                    >
                      <div class="icon-layout text-200 flex items-center gap-2 text-base">
                        <img class="size-4" :src="infoItem.icon" alt="" />
                        <span class="">{{ infoItem.title + ':' }}</span>
                        <span>{{ infoItem.content }}</span>
                      </div>
                    </div>
                  </div>
                  <ElButton class="h-9 absolute right-5 bottom-5" type="primary">{{
                    item.isLast ? '继续训练' : '开始训练'
                  }}</ElButton>
                </div>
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
import { getQuestionBankPaging } from '@/api/modules/list';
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

// 暂时不开放的路由
const notOpenRouteList = ['/course', '/exam-center', '/mistake-book', '/my-learning'];

const gotoMoreClickMap = {
  '/course': () => {
    ElMessage.warning('课程正在开发中，敬请期待');
  },
  '/exam-center': () => {
    ElMessage.warning('考试中心正在开发中，敬请期待');
  },
  '/question-bank-training': () => {
    router.push('/question-bank-training');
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
    const url = isDev ? '/aiqp' : import.meta.env.VITE_AIQP_BASE_URL;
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
    title: '课件数',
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

const examInfoList = ref([
  {
    icon: ExamTextIcon,
    title: '测试周期',
    content: '2025-11-17 12:00 至 2025-12-17 12:00',
  },
  {
    icon: TimeIcon,
    title: '考试时长',
    content: '30分钟',
  },
  {
    icon: ExamAnswerIcon,
    title: '作答次数',
    content: 'x次/不限',
  },
]);

const papersList = ref([
  {
    // 是否为上次训练
    isLast: true,
    title: '信息科技模拟卷A',
    infoList: [
      {
        icon: QuestionBankTrainingCountIcon,
        title: '试题数量',
        content: '20',
      },
      {
        icon: QuestionBankTrainingTimeIcon,
        title: '创建时间',
        content: '2025-11-17 12:00:00',
      },
      {
        icon: TimeIcon,
        title: '更新时间',
        content: '2025-11-17 12:00:00',
      },
    ],
  },
  {
    // 是否为上次训练
    isLast: false,
    title: '信息科技模拟卷B',
    infoList: [
      {
        icon: QuestionBankTrainingCountIcon,
        title: '试题数量',
        content: '20',
      },
      {
        icon: QuestionBankTrainingTimeIcon,
        title: '创建时间',
        content: '2025-11-17 12:00:00',
      },
      {
        icon: TimeIcon,
        title: '更新时间',
        content: '2025-11-17 12:00:00',
      },
    ],
  },
  {
    // 是否为上次训练
    isLast: false,
    title: '信息科技模拟卷C',
    infoList: [
      {
        icon: QuestionBankTrainingCountIcon,
        title: '试题数量',
        content: '20',
      },
      {
        icon: QuestionBankTrainingTimeIcon,
        title: '创建时间',
        content: '2025-11-17 12:00:00',
      },
      {
        icon: TimeIcon,
        title: '更新时间',
        content: '2025-11-17 12:00:00',
      },
    ],
  },
]);

function gotoMoreClickPathFunc(type: keyof typeof gotoMoreClickMap) {
  gotoMoreClickMap[type]?.();
}
// const 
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

      .content {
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
        width: 788px;
        height: 100%;
        border-radius: 16px;
        backdrop-filter: blur(8px);
        background: rgba(255, 255, 255, 0.4);
        box-shadow: 0 0 7px 0 rgba(255, 255, 255, 0.4) inset;
      }
      .exam-layout {
        .exam-cover {
          width: 740px;
          height: 417px;
        }
      }

      .question-layout {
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
  }
}
</style>
