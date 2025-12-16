import { defineStore } from 'pinia';
import { StoreConst } from '@/utils/Const';

const userStore = defineStore(
  StoreConst.PREFIX + 'user',
  () => {
    const userInfo = ref();

    const token = ref<string>('');
    const unifyToken = ref<string>('');

    function setUserInfo(userInfoParam: any) {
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

export default userStore;
