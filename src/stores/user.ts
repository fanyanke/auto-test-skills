import { defineStore } from 'pinia';
import { StoreConst } from '@/utils/Const';
import type { UserInfo, TeacherSchool } from '@/types/modules/user';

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

    function setUserInfo(userInfoParam: UserInfo) {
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
