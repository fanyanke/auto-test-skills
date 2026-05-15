import { StoreConst } from './Const';
import Consts from './Const';
import { encrypt, decrypt } from './CryptoUtil';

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
    const data = typeof value === 'string' ? value : JSON.stringify(value);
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
    const data = typeof value === 'string' ? value : JSON.stringify(value);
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
    // 单独调用用户信息接口时不会有 userSig 字段，需要先从已存储的用户信息中获取
    if (!userInfo.userSig) {
      const existingUserInfo = getUserInfo();
      if (existingUserInfo?.userSig) {
        userInfo.userSig = existingUserInfo.userSig;
      }
    }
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
    storeUserInfo = userInfo;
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
export const getUserIMInfo = async () => {
  // 优先从 imStore 中读取
  try {
    const { useImStore } = await import('@/stores/imStore');
    const store = useImStore();
    if (store.imUser?.userID && store.imUser?.userSig) {
      return store.imUser;
    }
  } catch {
    // imStore 未初始化时降级读取 sessionStorage
  }
  // 降级：直接从 sessionStorage 读取
  const data = Session.get('imChat', false);
  return data?.imUser || null;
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
export const isTeacher = (userInfo?: any) => {
  const uInfo = userInfo || getUserInfo();
  // 暂时教师身份改为超级管理员
  const isDev = import.meta.env.DEV;
  if (isDev) {
    return uInfo?.roles?.includes('sa') || uInfo?.roles?.includes('teacher');
  }
  return uInfo?.roles?.includes('sa');
};

/**
 * 判断当前用户是否是学生
 */
export const isStudent = () => {
  const userInfo = getUserInfo();
  return userInfo?.roles?.includes('student');
};

/**
 * 判断当前用户是否是管理员
 */
export const isAdmin = () => {
  const userInfo = getUserInfo();
  return userInfo?.roles?.includes('sa');
};

/**
 * 判断用户是否拥有教师权限
 */
export const hasTeacherPermission = () => {
  const userInfo = getUserInfo();
  return userInfo?.roles?.includes('teacher') || userInfo?.roles?.includes('sa');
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

/**
 * 保存记住的账号密码（加密存储）
 * @param account 账号（原始值）
 * @param password 密码（原始值）
 */
export const storageRememberPassword = (account: string, password: string) => {
  const timestamp = Date.now();
  // 加密账号和密码
  const encryptedAccount = encrypt(account, timestamp);
  const encryptedPassword = encrypt(password, timestamp);

  // 存储加密后的数据和时间戳
  Local.set('REMEMBER_ACCOUNT', encryptedAccount);
  Local.set('REMEMBER_PASSWORD', encryptedPassword);
  Local.set('REMEMBER_TIMESTAMP', String(timestamp));
  Local.set('REMEMBER_FLAG', 'true');
};

/**
 * 获取记住的账号密码（解密后的原始值）
 * @returns 返回记住的账号密码，如果未记住则返回 null
 */
export const getRememberPassword = (): { account: string; password: string } | null => {
  const flag = Local.get<string>('REMEMBER_FLAG');
  if (flag !== 'true') return null;

  const encryptedAccount = Local.get<string>('REMEMBER_ACCOUNT');
  const encryptedPassword = Local.get<string>('REMEMBER_PASSWORD');
  const timestamp = Local.get<string>('REMEMBER_TIMESTAMP');

  if (!encryptedAccount || !encryptedPassword || !timestamp) {
    return null;
  }

  try {
    const timestampNum = Number(timestamp);

    // 解密账号和密码
    const account = decrypt(encryptedAccount, timestampNum);
    const password = decrypt(encryptedPassword, timestampNum);

    return { account, password };
  } catch (error) {
    console.error('解密记住的密码失败:', error);
    // 解密失败时清除数据
    clearRememberPassword();
    return null;
  }
};

/**
 * 清除记住的密码
 */
export const clearRememberPassword = () => {
  Local.remove('REMEMBER_ACCOUNT');
  Local.remove('REMEMBER_PASSWORD');
  Local.remove('REMEMBER_TIMESTAMP');
  Local.remove('REMEMBER_FLAG');
};

export { storageLoginSuccessInfo, clearLoginSuccessInfo };
