import { defineStore } from 'pinia';
import { uniqueId } from 'lodash-es';
import { StoreConst } from '@/utils/Const';
import QuestionIcon from '@/assets/images/teacher/icon/题库组卷.svg';
import type { MenuItem } from '@/types/modules/menu';
import { TEACHER_ROOT_PATH } from '@/router/routes';

const useMenuStore = defineStore(
  StoreConst.PREFIX + 'menu',
  () => {
    const menuList = ref<MenuItem[]>([
      {
        id: uniqueId('menu-'),
        index: 'resource-manage',
        title: '资源管理',
        icon: QuestionIcon,
        children: [
          {
            id: uniqueId('menu-'),
            title: '课件管理',
            index: 'courseware-manage',
            icon: '',
          },
          {
            id: uniqueId('menu-'),
            title: '学科工具',
            index: 'subject-tool-manage',
            icon: '',
          },
        ],
      },
      {
        id: uniqueId('menu-'),
        index: 'question-bank',
        title: '题库组卷',
        icon: QuestionIcon,
        children: [
          {
            id: uniqueId('menu-'),
            index: 'question-manage',
            title: '题库管理',
            icon: '',
          },
          {
            id: uniqueId('menu-'),
            index: 'question-group',
            title: '试题管理',
            icon: '',
          },
          {
            id: uniqueId('menu-'),
            index: 'question-paper',
            title: '试卷管理',
            icon: '',
          },
        ],
      },
      {
        id: uniqueId('menu-'),
        index: 'lesson-manage',
        title: '授课管理',
        icon: '',
        children: [
          {
            id: uniqueId('menu-'),
            index: `course-manage`,
            title: '课程管理',
            icon: '',
          },
        ],
      },
      {
        id: uniqueId('menu-'),
        index: 'role-manage',
        title: '角色管理',
        icon: QuestionIcon,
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
