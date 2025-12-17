import { StoreConst } from './Const';
import Consts from './Const';

/**
 * 本地存储工具
 */

const STORAGE_PREFIX = StoreConst.PREFIX;

export const Local = {
  /**
   * 设置本地存储
   * @param key 存储key
   * @param value 存储value
   * @param isPrefix 是否使用前缀
   */
  set(key: string, value: any, isPrefix = true) {
    const data = JSON.stringify(value);
    localStorage.setItem(isPrefix ? STORAGE_PREFIX + key : key, data);
  },

  /**
   * 获取本地存储
   * @param key 存储key
   * @param isPrefix 是否使用前缀
   */
  get<T = any>(key: string, isPrefix = true): T | null {
    const data = localStorage.getItem(isPrefix ? STORAGE_PREFIX + key : key);
    if (!data) return null;
    try {
      return JSON.parse(data) as T;
    } catch {
      return data as T;
    }
  },

  /**
   * 删除本地存储
   */
  remove(key: string, isPrefix = true) {
    localStorage.removeItem(isPrefix ? STORAGE_PREFIX + key : key);
  },

  /**
   * 清空本地存储
   */
  clear() {
    localStorage.clear();
  },
};

export const Session = {
  /**
   * 设置会话存储
   * @param key 存储key
   * @param value 存储value
   */
  set(key: string, value: any, isPrefix = true) {
    const data = JSON.stringify(value);
    sessionStorage.setItem(isPrefix ? STORAGE_PREFIX + key : key, data);
  },

  /**
   * 获取会话存储
   * @param key 存储key
   * @param isPrefix 是否使用前缀
   */
  get<T = any>(key: string, isPrefix = true): T | null {
    const data = sessionStorage.getItem(isPrefix ? STORAGE_PREFIX + key : key);
    if (!data) return null;
    try {
      return JSON.parse(data) as T;
    } catch {
      return data as T;
    }
  },

  remove(key: string, isPrefix = true) {
    sessionStorage.removeItem(isPrefix ? STORAGE_PREFIX + key : key);
  },

  clear() {
    sessionStorage.clear();
  },
};

/**
 * 缓存unify-token
 * @param token token信息
 */
export const storageUnifyToken = (token: string) => {
  if (token) {
    Local.set(Consts.StorageConst.UNIFY_TOKEN_KEY, token, false);
  }
};

/**
 * 从缓存中获取unify-token
 * @returns 返回token
 */
export const getUnifyToken = () => {
  return Local.get(Consts.StorageConst.UNIFY_TOKEN_KEY, false);
};

/**
 * 缓存token
 * @param token token信息
 */
export const storageToken = (token: string) => {
  if (token) {
    Local.set(Consts.StorageConst.TOKEN_KEY, token, false);
  }
};

/**
 * 从缓存中获取token
 * @returns 返回token
 */
export const getToken = () => {
  return Local.get(Consts.StorageConst.TOKEN_KEY, false);
};

/**
 * 缓存用户信息
 * @param userInfo 用户信息
 */
export const storageUserInfo = (userInfo: any) => {
  if (userInfo) {
    // 此处要使用localStorage，因为教师端、学生端会需要使用
    Local.set(Consts.StorageConst.USER_INFO_KEY, userInfo);
  }
};

/**
 * 从缓存中获取用户信息
 * @returns 返回 userInfo 用户信息
 */
export const getUserInfo = () => {
  let storeUserInfo;
  let userInfo = Local.get(Consts.StorageConst.USER_INFO_KEY);
  if (userInfo) {
    storeUserInfo = JSON.parse(userInfo);
    // 无id属性，尝试从store里面当前userInfos信息
    if (!storeUserInfo.id && storeUserInfo.userInfos) {
      storeUserInfo = storeUserInfo.userInfos;
    }
  }
  return storeUserInfo;
};

/**
 * 删除用户缓存
 */
export const removeUserInfo = () => {
  Local.remove(Consts.StorageConst.USER_INFO_KEY);
};

/**
 * 删除token缓存
 */
export const removeToken = () => {
  Local.remove(Consts.StorageConst.TOKEN_KEY, false);
};

/**
 * 删除unify-token缓存
 */
export const removeUnifyToken = () => {
  Local.remove(Consts.StorageConst.UNIFY_TOKEN_KEY, false);
};

/**
 * 从缓存中获取用户IM信息
 * @returns 返回用户IM信息
 */
export const getUserIMInfo = () => {
  const userInfo = getUserInfo();
  if (userInfo) {
    return { userID: userInfo.id, userSig: userInfo.userSig };
  }
  return null;
};

/**
 * 从缓存中获取用户角色
 * @returns 返回用户roles角色信息
 */
export const listUserRoles = () => {
  const userInfo = getUserInfo();
  if (userInfo) {
    return userInfo.roles;
  }
  // 默认返回公共路由菜单配置
  return ['common'];
};

/**
 * 判断当前用户是否是老师
 */
export const isTeacher = () => {
  const userInfo = getUserInfo();
  return userInfo?.roles?.includes('teacher');
};

/**
 * 判断当前用户是否是学生
 */
export const isStudent = () => {
  const userInfo = getUserInfo();
  return userInfo?.roles?.includes('student');
};

/**
 * 登录成功后存储相关信息
 */
function storageLoginSuccessInfo(userInfo: any, token: string) {
  storageUserInfo(userInfo);
  storageToken(token);
  storageUnifyToken(token);
}

/**
 * 退出登录成功后清除相关信息
 */
function clearLoginSuccessInfo() {
  removeUserInfo();
  removeToken();
  removeUnifyToken();
}

export { storageLoginSuccessInfo, clearLoginSuccessInfo };
