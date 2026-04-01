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
          },
          {
            id: uniqueId('menu-'),
            title: '学科工具',
            index: 'subject-tool-manage',
            name: 'SubjectToolManage',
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
          },
          {
            id: uniqueId('menu-'),
            index: `class-practice`,
            title: '课堂练习',
            name: 'ClassPractice',
            icon: '',
          },
        ],
      },

      {
        id: uniqueId('menu-'),
        index: 'role-manage',
        title: '角色管理',
        name: 'RoleManage',
        icon: UserManage,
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
