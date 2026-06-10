import { defineStore } from 'pinia';
import { uniqueId } from 'lodash-es';
import { StoreConst } from '@/utils/Const';

import UserManage from '@/assets/images/menu/用户管理.svg';
import ReourceManage from '@/assets/images/menu/课堂练习.svg';
import CourseManage from '@/assets/images/menu/课程管理.svg';
import QuestionManage from '@/assets/images/menu/题库组卷.svg';
import ExamManage from '@/assets/images/menu/考试中心.svg';

import type { MenuItem } from '@/types/modules/menu';

const useMenuStore = defineStore(
  StoreConst.PREFIX + 'menu',
  () => {
    const menuList = ref<MenuItem[]>([
      {
        id: uniqueId('menu-'),
        index: 'resource-manage',
        title: '资源管理',
        icon: CourseManage,
        children: [
          {
            id: uniqueId('menu-'),
            title: '课件管理',
            index: 'courseware-manage',
            name: 'CoursewareManage',
            icon: '',
            roles: ['admin'],
          },
          {
            id: uniqueId('menu-'),
            title: '学科工具',
            index: 'subject-tool-manage',
            name: 'SubjectToolManage',
            icon: '',
            roles: ['admin'],
          },
          {
            id: uniqueId('menu-'),
            title: '实验任务单',
            index: 'experimental-form',
            name: 'ExperimentalForm',
            icon: '',
          },
        ],
      },
      {
        id: uniqueId('menu-'),
        index: 'question-bank',
        title: '题库组卷',
        icon: QuestionManage,
        children: [
          {
            id: uniqueId('menu-'),
            index: 'question-manage',
            title: '题库管理',
            name: 'QuestionManage',
            icon: '',
          },
          {
            id: uniqueId('menu-'),
            index: 'question-group',
            title: '试题管理',
            name: 'QuestionGroup',
            icon: '',
          },
          {
            id: uniqueId('menu-'),
            index: 'question-paper',
            title: '试卷管理',
            name: 'QuestionPaper',
            icon: '',
          },
        ],
      },
      {
        id: uniqueId('menu-'),
        index: 'lesson-manage',
        title: '授课管理',
        icon: CourseManage,
        children: [
          {
            id: uniqueId('menu-'),
            index: `course-manage`,
            title: '课程管理',
            name: 'CourseManage',
            icon: '',
          },
          {
            id: uniqueId('menu-'),
            index: `course-record`,
            title: '授课记录',
            name: 'CourseRecord',
            icon: '',
            roles: ['teacher'],
          },
          {
            id: uniqueId('menu-'),
            index: `class-practice`,
            title: '课堂练习',
            name: 'ClassPractice',
            icon: '',
            roles: ['teacher'],
          },
        ],
      },

      {
        id: uniqueId('menu-'),
        index: 'exam-manage',
        title: '组织考试',
        icon: ExamManage,
        children: [
          {
            id: uniqueId('menu-'),
            index: 'offline-exam',
            title: '线下考试',
            name: 'OfflineExam',
            icon: '',
          },
          {
            id: uniqueId('menu-'),
            index: 'exam-arrange',
            title: '考试编排',
            name: 'ExamArrange',
            icon: '',
          },
          {
            id: uniqueId('menu-'),
            index: 'exam-site',
            title: '考点考场',
            name: 'ExamSite',
            icon: '',
          },
        ],
      },
      {
        id: uniqueId('menu-'),
        index: 'exam-score',
        title: '考试评分',
        icon: ExamManage,
        children: [
          {
            id: uniqueId('menu-'),
            index: 'marking-manage',
            title: '阅卷管理',
            name: 'MarkingManage',
            icon: '',
          },
          {
            id: uniqueId('menu-'),
            index: 'exam-record',
            title: '考试记录',
            name: 'ExamRecord',
            icon: '',
          },
          {
            id: uniqueId('menu-'),
            index: 'exam-statistics',
            title: '考试统计',
            name: 'ExamStatistics',
            icon: '',
          },
        ],
      },
      {
        id: uniqueId('menu-'),
        index: 'mall-manage',
        title: '课程激活码',
        icon: CourseManage,
        roles: ['admin'],
        children: [
          {
            id: uniqueId('menu-'),
            index: 'mall-code',
            title: '课程激活码管理',
            name: 'MallCode',
            icon: '',
            roles: ['admin'],
          },
          {
            id: uniqueId('menu-'),
            index: 'mall-query',
            title: '课程激活码查询',
            name: 'MallQuery',
            icon: '',
            roles: ['admin'],
          },
        ],
      },
      {
        id: uniqueId('menu-'),
        index: 'role-manage',
        title: '角色管理',
        name: 'RoleManage',
        icon: UserManage,
        roles: ['admin'],
      },
    ]);

    const activeMenuIndex = ref<string>(menuList.value?.[0]?.children?.[0]?.index || '');

    const reloadSignal = ref<number>(0);

    return {
      menuList,
      activeMenuIndex,
      reloadSignal,
    };
  },
  {
    persist: {
      pick: ['activeMenuIndex'],
    },
  },
);

export { useMenuStore };
