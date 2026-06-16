# IM 封装服务使用文档

本文档详细介绍了 `/im_service/` 目录下封装好的 IM 服务使用方法。该封装旨在简化 SDK 调用，提供一致的状态同步机制。

## 目录结构

- `IMService.js`: 核心封装类，负责与腾讯云 SDK 通信。
- `imStore.js`: Pinia Store 示例，负责管理响应式数据。

---

## 核心方法说明

### 1. `imService.init(store)`

- **说明**: 初始化 IM 服务并绑定 Pinia Store。
- **调用位置**: 建议在 `App.vue` 或 `imStore` 的登录 action 中调用。
- **作用**: 注册 SDK 监听器，确保 SDK 事件能实时更新到 UI 状态。

### 2. `imService.login({ userID, userSig })`

- **说明**: 异步登录 IM 系统。
- **返回**: `Promise<true>`。
- **调用位置**: 登录页面点击登录成功后，或 `App.vue` 检测到 Token 后自动重连。

### 3. `imService.logout()`

- **说明**: 退出 IM 登录并清除本地存储的状态。
- **调用位置**: 用户点击“退出登录”时。

### 4. `imService.getConversationList()`

- **说明**: 手动拉取最新会话列表。
- **作用**: 登录成功后会自动调用，通常不需要手动触发，除非需要强制刷新。

### 5. `imService.getGroupMemberList(groupID)`

- **说明**: 获取指定群组的成员列表。
- **参数**: `groupID` (群 ID)。
- **返回**: `Promise<Array>` 成员对象数组。

### 6. `imService.sendTextMessage(to, text, type)`

- **说明**: 发送文本消息。
- **参数**:
  - `to`: 接收方 ID。
  - `text`: 消息文本。
  - `type`: 会话类型 (`TIM.TYPES.CONV_C2C` 或 `TIM.TYPES.CONV_GROUP`)。
- **返回**: 发送成功的消息对象。

---

## 指导：在哪里调用？

### A. 全局初始化与自动登录

在 **`src/App.vue`** 中：

```javascript
import { useImStore } from '../im_service/imStore';

const imStore = useImStore();

onMounted(() => {
  // 页面加载时尝试自动登录
  imStore.autoLogin();
});
```

### B. 用户登录

在 **登录组件 (如 `account.vue`)** 中：

```javascript
const imStore = useImStore();

// 接口登录成功后
const loginInfo = { userID: res.data.id, userSig: res.data.userSig };
await imStore.loginIM(loginInfo);
```

### C. 获取群成员 (业务页面)

在 **`teachingClassDialog.vue`** 或类似页面：

```javascript
import { imService } from '../im_service/IMService';

const getMembers = async (groupId) => {
  const list = await imService.getGroupMemberList(groupId);
  console.log('活跃成员:', list);
};
```

---

## 状态管理

所有实时更新的数据（会话列表、个人资料、新消息监控）都应通过 `imStore` 访问：

- `imStore.conversationList`: 响应式会话列表。
- `imStore.currentUserProfile`: 当前登录用户信息。
- `imStore.imUser`: 当前登录凭据。

---

## 为什么这么做？

1. **解耦**: 业务代码不再直接操作 SDK 原始实例，减少对第三方库的依赖深度。
2. **状态同步**: 自动将 SDK 的回调事件（如 `CONVERSATION_LIST_UPDATED`）桥接到 Pinia，保证 UI 自动响应。
3. **健壮性**: 集中处理错误、踢出逻辑、断线重连。
