import { defineStore } from 'pinia';
import { StoreConst } from '@/utils/Const';
import type { UserInfo } from '@/types/modules/user';

const useUserStore = defineStore(
  StoreConst.PREFIX + 'user',
  () => {
    const userInfo = ref<UserInfo>();

    const token = ref<string>('');
    const unifyToken = ref<string>('');

    function setUserInfo(userInfoParam: UserInfo) {
      userInfo.value = userInfoParam;
    }

    function setToken(tokenParam: string) {
      token.value = tokenParam;
      unifyToken.value = tokenParam;
    }

    return {
      userInfo,
      token,
      unifyToken,
      setUserInfo,
      setToken,
    };
  },
  {},
);

export default useUserStore;
