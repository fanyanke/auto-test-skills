import { defineStore } from 'pinia';
import { StoreConst } from '@/utils/Const';
import type { UserInfo, TeacherSchool } from '@/types/modules/user';
import { useDepartmentStore } from './department';

const useUserStore = defineStore(
  StoreConst.PREFIX + 'user',
  () => {
    const userInfo = ref<UserInfo>();

    const token = ref<string>('');
    const unifyToken = ref<string>('');

    /** 当前学校编码 */
    const deptCode = computed(() => userInfo.value?.deptCode ?? '');

    /** 当前学校名称 */
    const school = computed(() => userInfo.value?.school ?? '');

    /** 个人课堂号 */
    const personalClassNumber = computed(() => userInfo.value?.classNumber ?? '');

    /** 教师任职学校列表 */
    const teacherSchools = computed<TeacherSchool[]>(() => userInfo.value?.teacherSchools ?? []);

    /** 已激活的等级 title 列表 */
    const activatedGradeTitles = computed<string[]>(() => {
      const ids = userInfo.value?.aiStudyGradeValueIds || [];
      if (ids.length === 0) return [];
      const departmentStore = useDepartmentStore();
      const titles: string[] = [];
      for (const item of departmentStore.courseFileList) {
        if (item.children?.some((child) => ids.includes(child.id))) {
          titles.push(item.title);
        }
      }

      return titles;
    });

    function setUserInfo(userInfoParam: UserInfo) {
      // 单独调用用户信息接口时不会有 userSig 字段，需要先从已存储的用户信息中获取
      if (!userInfoParam.userSig && userInfo.value?.userSig) {
        userInfoParam.userSig = userInfo.value.userSig;
      }
      userInfo.value = userInfoParam;
    }

    function setToken(tokenParam: string) {
      token.value = tokenParam;
      unifyToken.value = tokenParam;
    }

    function $reset() {
      userInfo.value = undefined;
      token.value = '';
      unifyToken.value = '';
    }

    return {
      userInfo,
      token,
      unifyToken,
      deptCode,
      school,
      personalClassNumber,
      teacherSchools,
      activatedGradeTitles,
      setUserInfo,
      setToken,
      $reset,
    };
  },
  {
    persist: {
      // 存储用户信息
      pick: ['userInfo', 'token', 'unifyToken'],
    },
  },
);

export default useUserStore;
