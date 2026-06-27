import { type RouteRecordRaw } from 'vue-router';

export const TEACHER_ROOT_PATH = '/teacher';

// 路由配置
export const routes: RouteRecordRaw[] = [
  /**    教师学生身份共有路由    */
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/Index.vue'),
    meta: {
      title: '登录',
    },
  },
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/home/Index.vue'),
    meta: {
      title: '首页',
    },
  },
  {
    path: '/user',
    name: 'User',
    component: () => import('@/views/user/Index.vue'),
    meta: {
      title: '个人中心',
    },
  },
  {
    path: '/course',
    name: 'Course',
    component: () => import('@/views/course/Index.vue'),
    meta: {
      title: '课程管理',
    },
    children: [
      {
        path: ':id',
        name: 'CourseDetail',
        component: () => import('@/views/course-detail/Index.vue'),
        meta: {
          title: '课程详情',
        },
        props: true,
      },
      {
        path: ':id/review',
        name: 'CourseReview',
        component: () => import('@/views/course-review/Index.vue'),
        meta: {
          title: '课程回顾',
        },
        props: true,
      },
    ],
  },
  {
    path: '/exam-center',
    name: 'ExamCenter',
    component: () => import('@/views/exam-center/Index.vue'),
    meta: {
      title: '考试中心',
    },
  },
  {
    path: '/question-bank-training',
    name: 'QuestionBankTraining',
    component: () => import('@/views/question-bank-training/Index.vue'),
    meta: {
      title: '题库训练',
    },
  },
  {
    path: '/ai-tools',
    name: 'AITools',
    component: () => import('@/views/ai-tools/Index.vue'),
    meta: {
      title: 'AI工具',
    },
    children: [
      {
        path: 'view-iframe',
        name: 'AiToolViewIframe',
        component: () => import('@/components/common/ai-tool-iframe-view/Index.vue'),
        meta: {
          title: '',
        },
      },
    ],
  },
  {
    path: '/training-center',
    name: 'TrainingCenter',
    component: () => import('@/views/training-center/Index.vue'),
    meta: {
      title: '训练中心',
    },
    children: [
      {
        path: 'view-iframe',
        name: 'ViewIframe',
        component: () => import('@/components/common/training-center-iframe-view/Index.vue'),
        meta: {
          title: '',
        },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/404.vue'),
    meta: {
      title: '页面不存在',
    },
  },

  /**    教师专属路由    */
  {
    path: TEACHER_ROOT_PATH,
    name: 'TeacherHome',
    redirect: `${TEACHER_ROOT_PATH}/course-manage`,
    component: () => import('@/views/teacher/home/Index.vue'),
    meta: {
      title: '教学管理首页',
      roles: ['teacher', 'admin'],
    },
    children: [
      {
        path: 'question-manage',
        name: 'QuestionManage',
        component: () => import('@/views/teacher/question-manage/Index.vue'),
        meta: {
          title: '题库管理',
          roles: ['teacher', 'admin'],
          menuActiveIndex: 'question-manage',
        },
      },
      {
        path: 'question-group',
        name: 'QuestionGroup',
        component: () => import('@/views/teacher/question-group/Index.vue'),
        meta: {
          title: '试题管理',
          roles: ['teacher', 'admin'],
          menuActiveIndex: 'question-group',
        },
      },
      {
        path: 'question-paper',
        name: 'QuestionPaper',
        component: () => import('@/views/teacher/question-paper/Index.vue'),
        meta: {
          title: '试题管理',
          roles: ['teacher', 'admin'],
          menuActiveIndex: 'question-paper',
        },
      },

      {
        path: 'courseware-manage',
        name: 'CoursewareManage',
        component: () => import('@/views/teacher/courseware-manage/Index.vue'),
        meta: {
          title: '课件管理',
          roles: ['admin'],
          menuActiveIndex: 'courseware-manage',
        },
      },

      {
        path: 'subject-tool-manage',
        name: 'SubjectToolManage',
        component: () => import('@/views/teacher/subject-tool-manage/Index.vue'),
        meta: {
          title: '学科工具',
          roles: ['admin'],
          menuActiveIndex: 'subject-tool-manage',
        },
      },
      {
        path: 'experimental-form',
        name: 'ExperimentalForm',
        component: () => import('@/views/teacher/experimental-form/Index.vue'),
        meta: {
          title: '实验任务单',
          roles: ['teacher', 'admin'],
          menuActiveIndex: 'experimental-form',
        },
      },

      {
        path: 'course-manage',
        name: 'CourseManage',
        component: () => import('@/views/teacher/course-manage/Index.vue'),
        meta: {
          title: '课程管理',
          roles: ['teacher', 'admin'],
          // 是否内部路由组件
          internal: true,
          // 用于菜单激活状态匹配
          menuActiveIndex: 'course-manage',
        },
        children: [
          {
            path: 'create-course/:id?',
            name: 'CreateCourse',
            component: () => import('@/views/teacher/create-course/Index.vue'),
            meta: {
              title: '创建课程',
              roles: ['teacher', 'admin'],
              // 是否内部路由组件
              internal: true,
              menuActiveIndex: 'course-manage',
            },
          },
          {
            path: 'courseware-setting',
            name: 'CoursewareSetting',
            component: () => import('@/views/teacher/create-course/CoursewareSetting.vue'),
            meta: {
              title: '课件设置',
              roles: ['teacher', 'admin'],
              // 是否内部路由组件
              internal: true,
              menuActiveIndex: 'course-manage',
            },
          },
          {
            path: 'course-detail/:id?',
            name: 'TeacherCourseDetail',
            component: () => import('@/views/teacher/course-detail/Index.vue'),
            meta: {
              title: '课程详情',
              roles: ['teacher', 'admin'],
              // 是否内部路由组件
              internal: true,
              menuActiveIndex: 'course-manage',
            },
          },
        ],
      },

      {
        path: 'course-record',
        name: 'CourseRecord',
        component: () => import('@/views/teacher/course-record/Index.vue'),
        redirect: { name: 'TeachingRecordsList' },
        meta: {
          title: '授课记录',
          roles: ['teacher'],
          // 是否内部路由组件
          internal: true,
          menuActiveIndex: 'course-record',
        },
        children: [
          {
            path: '', // 默认访问父路径时显示列表
            name: 'TeachingRecordsList',
            component: () => import('@/views/teacher/course-record-list/Index.vue'),
            meta: { title: '授课记录', breadcrumb: false, menuActiveIndex: 'course-record' }, // 列表页自己通常不重复出现在面包屑末尾
          },
          {
            path: 'detail/:id',
            name: 'TeachingRecordsDetail',
            component: () => import('@/views/teacher/course-record-detail/Index.vue'),
            meta: { title: '查看作业', menuActiveIndex: 'course-record' },
            props: true,
          },
        ],
      },

      {
        path: 'class-practice',
        name: 'ClassPractice',
        component: () => import('@/views/teacher/class-practice/Index.vue'),
        redirect: { name: 'ClassPracticeListRoot' },
        meta: {
          title: '课堂练习',
          roles: ['teacher'],
          // 是否内部路由组件
          internal: true,
          menuActiveIndex: 'class-practice',
        },

        children: [
          {
            path: '',
            name: 'ClassPracticeListRoot',
            component: () => import('@/views/teacher/class-practice/pages/Index.vue'),
            meta: { title: '课堂练习', breadcrumb: false, menuActiveIndex: 'class-practice' },
            redirect: { name: 'ClassPracticeList' },
            children: [
              {
                path: '',
                name: 'ClassPracticeList',
                component: () => import('@/views/teacher/class-practice/pages/List.vue'),
                meta: { title: '课堂练习', breadcrumb: false, menuActiveIndex: 'class-practice' },
              },
              {
                path: ':id',
                name: 'ClassPracticeDetail',
                component: () => import('@/views/teacher/class-practice/pages/Detail.vue'),
                meta: { title: '班级详情', breadcrumb: true, menuActiveIndex: 'class-practice' },
                props: true,
              },
              {
                path: ':id/student-practice/:studentId?',
                name: 'StudentPractice',
                component: () => import('@/views/teacher/class-practice/pages/StudentPractice.vue'),
                meta: { title: '学生练习', breadcrumb: true, menuActiveIndex: 'class-practice' },
                props: true,
              },
            ],
          },
        ],
      },

      {
        path: 'offline-exam',
        name: 'OfflineExam',
        component: () => import('@/views/teacher/offline-exam/Index.vue'),
        meta: {
          title: '线下考试',
          roles: ['teacher', 'admin'],
          menuActiveIndex: 'offline-exam',
        },
      },
      {
        path: 'exam-arrange',
        name: 'ExamArrange',
        component: () => import('@/views/teacher/exam-arrange/Index.vue'),
        meta: {
          title: '考试编排',
          roles: ['teacher', 'admin'],
          menuActiveIndex: 'exam-arrange',
        },
      },
      {
        path: 'exam-site',
        name: 'ExamSite',
        component: () => import('@/views/teacher/exam-site/Index.vue'),
        meta: {
          title: '考点考场',
          roles: ['teacher', 'admin'],
          menuActiveIndex: 'exam-site',
        },
      },
      {
        path: 'marking-manage',
        name: 'MarkingManage',
        component: () => import('@/views/teacher/marking-manage/Index.vue'),
        meta: {
          title: '阅卷管理',
          roles: ['teacher', 'admin'],
          menuActiveIndex: 'marking-manage',
        },
      },
      {
        path: 'exam-record',
        name: 'ExamRecord',
        component: () => import('@/views/teacher/exam-record/Index.vue'),
        meta: {
          title: '考试记录',
          roles: ['teacher', 'admin'],
          menuActiveIndex: 'exam-record',
        },
      },
      {
        path: 'exam-statistics',
        name: 'ExamStatistics',
        component: () => import('@/views/teacher/exam-statistics/Index.vue'),
        meta: {
          title: '考试统计',
          roles: ['teacher', 'admin'],
          menuActiveIndex: 'exam-statistics',
        },
      },
      {
        path: 'mall-code',
        name: 'MallCode',
        component: () => import('@/views/teacher/mall/code/Index.vue'),
        meta: {
          title: '课程激活码管理',
          roles: ['admin'],
          menuActiveIndex: 'mall-code',
        },
      },
      {
        path: 'mall-query',
        name: 'MallQuery',
        component: () => import('@/views/teacher/mall/query/Index.vue'),
        meta: {
          title: '课程激活码查询',
          roles: ['admin'],
          menuActiveIndex: 'mall-query',
        },
      },
      {
        path: 'role-manage',
        name: 'RoleManage',
        component: () => import('@/views/teacher/role-manage/Index.vue'),
        meta: {
          title: '角色管理',
          roles: ['admin'],
          menuActiveIndex: 'role-manage',
        },
      },
    ],
  },
];
