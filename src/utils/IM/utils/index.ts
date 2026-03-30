import TIM from '@/utils/IM/chat/index';
import { throttle } from 'lodash-es';

// 校验断开原因
export const kickedOutReason = (state: string) => {
  switch (state) {
    case TIM.TYPES.KICKED_OUT_MULT_ACCOUNT:
      return '由于多账号登录';
    case TIM.TYPES.KICKED_OUT_MULT_DEVICE:
      return '由于多设备登录';
    case TIM.TYPES.KICKED_OUT_USERSIG_EXPIRED:
      return '由于 userSig 签名 过期';
    default:
      return '';
  }
};

// 校验网络状态
export const checkoutNetState = (state: string) => {
  switch (state) {
    case TIM.TYPES.NET_STATE_CONNECTED:
      return { message: '已接入网络', type: 'success' };
    case TIM.TYPES.NET_STATE_CONNECTING:
      return { message: '网络连接中', type: 'warning' };
    case TIM.TYPES.NET_STATE_DISCONNECTED:
      return { message: '当前网络不可用', type: 'error' };
    default:
      return '';
  }
};

// 校验用户状态
/**
 *  USER_STATUS_OFFLINE : 离线状态
 *  app 处于离线状态时触发，web 没有离线状态
 */
export const verifyUserStatus = (state: string | number) => {
  switch (state) {
    case TIM.TYPES.USER_STATUS_ONLINE:
      return '用户在线';
    case TIM.TYPES.USER_STATUS_UNKNOWN:
      return '未知状态';
    case TIM.TYPES.USER_STATUS_UNLOGINED:
      return '未登录';
    default:
      return '';
  }
};

export const fnCheckoutNetState = throttle((state: string) => {
  checkoutNetState(state);
}, 3000);
