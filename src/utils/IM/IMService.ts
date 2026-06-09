import TIM from '@/utils/IM/chat/index'; // 引用原项目 SDK 命名空间
import tim from '@/utils/IM/im-sdk/index'; // 引用原项目 SDK 实例
import { isStudent, Session } from '@/utils/storage';
import { kickedOutReason } from '@/utils/IM/utils/index';
import { ElMessage } from 'element-plus';
import { ClassUtil } from '@/utils/ClassUtil';
import { checkStudentActivation } from '@/utils/user';
import { useLayoutStore } from '@/stores';

// SDK 相关接口定义 (基于使用情况提取)
interface SDKResponse<T = any> {
  code: number;
  data: T;
  message?: string;
}

interface UserProfile {
  userID: string;
  nick?: string;
  avatar?: string;
  [key: string]: any;
}

interface Conversation {
  conversationID: string;
  type: string;
  unreadCount: number;
  lastMessage: any;
  [key: string]: any;
}

interface IMStore {
  conversationList: Conversation[];
  currentUserProfile: UserProfile;
  imUser: { userID: string; userSig: string };
  handleReceiveMessage: (messageList: any[]) => void;
  $reset: () => void;
  [key: string]: any;
}

/**
 * IMService - 腾讯云 IM 封装服务类
 */
class IMService {
  public chat: any; // 腾讯云 SDK 实例
  private TIM: any; // 腾讯云 SDK 命名空间
  private isInitialized: boolean;
  public userID: string;
  private store: IMStore | null; // 外部传入的 Pinia Store 引用

  constructor() {
    this.chat = tim;
    this.TIM = TIM;
    this.isInitialized = false;
    this.userID = '';
    this.store = null;
  }

  /**
   * 初始化服务
   * @param piniaStore - 传入 imChat store 实例，用于同步状态
   */
  init(piniaStore: any) {
    if (this.isInitialized) return;
    this.store = piniaStore as IMStore;
    this.isInitialized = true;
    this.initListener();
    console.log('[IM Service] 初始化成功');
  }

  /**
   * 注册 SDK 事件监听
   */
  private initListener() {
    const { EVENT } = this.TIM;
    // 基础状态监听
    this.chat.on(EVENT.SDK_READY, this._onReadyStateUpdate, this);
    this.chat.on(EVENT.SDK_NOT_READY, this._onReadyStateUpdate, this);
    this.chat.on(EVENT.ERROR, this._onError, this);
    this.chat.on(EVENT.KICKED_OUT, this._onKickOut, this);

    // 会话与消息监听
    this.chat.on(EVENT.CONVERSATION_LIST_UPDATED, this._onConversationListUpdated, this);
    this.chat.on(EVENT.MESSAGE_RECEIVED, this._onMessageReceived, this);

    // 群组状态监听
    this.chat.on(EVENT.GROUP_LIST_UPDATED, this._onGroupListUpdated, this);
  }

  // --- 事件处理 (私有) ---

  private _onReadyStateUpdate({ name }: { name: string }) {
    const isReady = name === this.TIM.EVENT.SDK_READY;
    console.log(`[IM Service] SDK 状态: ${isReady ? 'Ready' : 'Not Ready'}`);

    if (isReady) {
      this.userID = this.chat.getLoginUser();
      // 获取个人资料并同步到 Store
      this.chat.getMyProfile().then(({ data }: SDKResponse<UserProfile>) => {
        if (this.store) this.store.currentUserProfile = data;
        // 动态导入以避免循环依赖
        import('@/utils/comm').then(({ checkUserIdentity }) => checkUserIdentity());
      });
      // 触发一次会话列表拉取
      this.getConversationList();
    }
  }

  private _onConversationListUpdated({ data }: { data: Conversation[] }) {
    if (this.store) {
      this.store.conversationList = data;
    }
  }
  private _onMessageReceived({ data }: { data: any[] }) {
    if (this.store && this.store.handleReceiveMessage) {
      this.store.handleReceiveMessage(data);
    }

    const firstMsg = data[0];

    if (firstMsg && firstMsg.to && firstMsg.conversationType === this.TIM.TYPES.CONV_GROUP) {
      const layoutStore = useLayoutStore();

      // 检测下课消息：payload.text 中 type 为 "下课"
      try {
        const payload = JSON.parse(firstMsg.payload?.text || '{}');
        if (payload.type === '下课') {
          // 下课消息，清除待处理课堂信息并隐藏悬浮按钮
          layoutStore.pendingClassInfo = null;
          return;
        }
      } catch {
        // 非 JSON 或无 payload，忽略
      }

      // 学生已有待进入课堂，无需再次校验弹窗
      if (layoutStore.pendingClassInfo) return;

      // 随堂练消息不触发入课弹窗
      try {
        const introStr = firstMsg.payload?.newGroupProfile?.introduction;
        if (introStr) {
          const introduction = JSON.parse(introStr);
          if (introduction.msgType === '随堂练') return;
        }
      } catch {
        // 解析失败，忽略
      }

      // 收到消息代表老师发起授课，自动尝试获取群详情并跳转
      this.chat
        .getGroupProfile({ groupID: firstMsg.to })
        .then((res: any) => {
          const groupInfo = res.data.group;
          // 校验课堂归属平台 host 是否与当前域名一致，不一致则忽略
          if (!ClassUtil.isPlatformMatch(groupInfo)) return;

          // 线上课程不触发激活码弹窗和进入课堂逻辑
          if (ClassUtil.isOnlineCourseClass(groupInfo)) return;

          // 确认有授课课堂后，检查学生激活状态
          if (checkStudentActivation(groupInfo)) {
            return;
          }
          // 调用 ClassUtil 的抽象逻辑，执行解析、埋点和跳转
          // 只有学生需要根据 IM 消息自动跳转课堂
          if (isStudent()) {
            ClassUtil.enterClassByGroupInfo(groupInfo);
          }
        })
        .catch((err: any) => {
          console.error('[IMService] 实时入课获取群详情失败:', err);
        });
    }
  }

  private _onKickOut({ data }: { data: { type: string } }) {
    const msg = kickedOutReason(data.type);
    ElMessage.error(`${msg}，请重新登录`);
    Session.clear();
    location.reload();
  }

  private _onError({ data }: { data: { code: number; message: string } }) {
    if (data.code !== 2999) {
      // 忽略通用错误
      console.error('[IM Service] SDK Error:', data);
    }
  }

  private _onGroupListUpdated({ data }: { data: any[] }) {
    console.log('[IM Service] 群组列表更新:', data);
  }

  // --- 公开业务方法 ---
  /**
   * 登录
   */
  async login({ userID, userSig }: { userID: string; userSig: string }): Promise<boolean> {
    try {
      // 检查 SDK 是否已登录（页面刷新后可能已自动重连，避免重复 login 冲突）
      let alreadyLoggedIn = false;
      try {
        alreadyLoggedIn = !!this.chat.getLoginUser();
      } catch {
        // SDK 未就绪，getLoginUser 会抛异常，需要执行 login
      }

      if (!alreadyLoggedIn) {
        await this.chat.login({ userID, userSig });
      } else {
        // SDK 已缓存重连，主动触发检测（新登录由 _onReadyStateUpdate 处理）
        if (this.store) {
          this.userID = this.chat.getLoginUser();
          this.chat.getMyProfile().then(({ data }: SDKResponse<UserProfile>) => {
            this.store!.currentUserProfile = data;
          });
          this.getConversationList();
          import('@/utils/comm').then(({ checkUserIdentity }) => checkUserIdentity());
        }
      }

      return true;
    } catch (err) {
      console.error('[IM Service] 登录失败:', err);
      throw err;
    }
  }

  /**
   * 登出
   */
  async logout(): Promise<void> {
    try {
      await this.chat.logout();
      this.isInitialized = false;
      this.userID = '';
      if (this.store) this.store.$reset();
    } catch (err) {
      console.error('[IM Service] 登出失败:', err);
    }
  }

  /**
   * 获取会话列表
   */
  async getConversationList(): Promise<Conversation[] | undefined> {
    try {
      const { data } = await this.chat.getConversationList();
      if (this.store) this.store.conversationList = data.conversationList;
      return data.conversationList;
    } catch (err) {
      console.error('[IM Service] 获取会话列表失败:', err);
    }
  }

  /**
   * 获取群成员列表
   */
  async getGroupMemberList(groupID: string): Promise<any[]> {
    try {
      const { data } = await this.chat.getGroupMemberList({ groupID });
      return data.memberList;
    } catch (err) {
      console.error('[IM Service] 获取群成员失败:', err);
      return [];
    }
  }

  /**
   * 发送文本消息
   */
  async sendTextMessage(
    to: string,
    text: string,
    convType: string = this.TIM.TYPES.CONV_C2C,
  ): Promise<any> {
    try {
      const message = this.chat.createTextMessage({
        to,
        conversationType: convType,
        payload: { text },
      });
      const response = await this.chat.sendMessage(message);
      return response.data.message;
    } catch (err) {
      console.error('[IM Service] 发送文本消息失败:', err);
      throw err;
    }
  }

  /**
   * 设置会话已读
   */
  async setMessageRead(conversationID: string): Promise<any> {
    try {
      return await this.chat.setMessageRead({ conversationID });
    } catch (err) {
      console.error('[IM Service] 设置已读失败:', err);
    }
  }
}

// 导出单例
export const imService = new IMService();
