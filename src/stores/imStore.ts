import { ref } from 'vue';
import { defineStore } from 'pinia';
import { imService } from '@/utils/IM/IMService';
import { getUserIMInfo } from '@/utils/storage';

interface IMUser {
  userID: string;
  userSig: string;
}

/**
 * IM 状态管理 Store
 * 建议在 App 载入时通过 imService.init(store) 进行绑定
 */
export const useImStore = defineStore(
  'imServiceStore',
  () => {
    const conversationList = ref<any[]>([]); // 会话列表
    const currentUserProfile = ref<any>({}); // 我的资料
    const imUser = ref<IMUser>({ userID: '', userSig: '' }); // 登录凭据
    const currentMessages = ref<any[]>([]); // 当前选中会话的消息列表

    // 选择进入课堂的弹窗数据 (业务属性，由 IM 群组列表触发)
    const selectEnterClassDialogData = ref<any[]>([]);

    function setSelectEnterClassDialogData(data: any[]) {
      selectEnterClassDialogData.value = data;
    }

    /**
     * 重置状态 (Setup Store 需手动实现)
     */
    function $reset() {
      conversationList.value = [];
      currentUserProfile.value = {};
      imUser.value = { userID: '', userSig: '' };
      currentMessages.value = [];
      selectEnterClassDialogData.value = [];
    }

    /**
     * 初始化并登录
     */
    async function loginIM(loginConfig: IMUser) {
      // 1. 确保服务已初始化并绑定了 store
      // 在组合式 API 中，通过 useImStore() 获取实例传递给 imService
      const store = useImStore();
      imService.init(store);

      // 2. 执行登录
      imUser.value = loginConfig;
      await imService.login(loginConfig);
    }

    /**
     * 自动重新登录 (页面刷新后调用)
     */
    async function autoLogin() {
      const info = await getUserIMInfo();
      if (info?.userID && info?.userSig) {
        await loginIM(info as IMUser);
      }
    }

    /**
     * 退出
     */
    async function logoutIM() {
      await imService.logout();
    }

    /**
     * 处理收到的新消息 (由 IMService 自动触发)
     */
    function handleReceiveMessage(messageList: any[]) {
      console.log('收到新消息，可以在此更新未读数或播放提示音', messageList);
    }

    return {
      conversationList,
      currentUserProfile,
      imUser,
      currentMessages,
      selectEnterClassDialogData,
      setSelectEnterClassDialogData,
      $reset,
      loginIM,
      autoLogin,
      logoutIM,
      handleReceiveMessage,
    };
  },
  {
    persist: {
      key: 'imChat',
      storage: sessionStorage,
      pick: ['imUser'],
    },
  },
);
