/**
 * 请求头参数相关的常量
 */
export enum HeaderParamConst {
  /**
   * token请求头参数key
   */
  TOKEN_KEY = 'token',
  /**
   * 公共token请求头参数key
   */
  UNIFY_TOKEN_KEY = 'Unify-Token',
  /**
   * Timestamp请求头参数key
   */
  TIMESTAMP_KEY = 'Timestamp',
}

/**
 * 缓存相关的常量
 */
export enum StorageConst {
  /**
   * 缓存userInfo用户信息参数key
   */
  USER_INFO_KEY = 'userInfo',
  /**
   * 缓存存储时token参数key
   */
  TOKEN_KEY = 'token',
  /**
   * 缓存存储时unifyToken参数key
   */
  UNIFY_TOKEN_KEY = 'unifyToken',
  /**
   * 回跳地址key。回跳时，传参token=xxx
   */
  REDIRECT_URL_KEY = 'redirectUrl',
  /**
   * 授权登录回跳地址key。回跳时，传参uId=xxx&uName=xxx&uSchool=xxx&uGrade=xxx
   */
  AUTH_REDIRECT_URL_KEY = 'authRedirectUrl',
  /**
   * 缓存查看过公告id
   */
  OPEN_NEW_ID = 'openNewId',
  /**
   * 信科平台回跳地址key。编创平台下课/关闭备课时，回跳使用
   */
  XK_REDIRECT_URL_KEY = 'xkRedirectUrl',
  /**
   * 缓存已读公告ID列表
   */
  READ_NOTICE_IDS = 'readNoticeIds',
  /**
   * 查看练习标识，编创平台需要
   */
  IS_VIEW_JOB = 'isViewJob',
}

/**
 * 登录相关的常量
 */
export enum LoginConst {
  /**
   * 登录方式key
   */
  LOGIN_TYPE_KEY = 'loginType',

  /**
   * 登录方式：AUTH授权
   */
  LOGIN_AUTH = 'AUTH',

  /**
   * 授权登录回跳地址取值时对应的参数key
   */
  AUTH_REDIRECT_PARAM_KEY = 'redirect',
}

/**
 * 联系方式常量
 */
export enum ContactConst {
  ONLINE_SERVICE_URL = 'https://tb.53kf.com/code/client/95bfadfdbe8e0e627728ff111553f81b1/1',
  SERVICE_EMAIL = 'xxkj@epubedu.com',
  SERVICE_TEL = '400-699-6958',
}

/**
 * 帮助中心地址
 */
export enum HelpCenterConst {
  STUDENT = 'https://www.kdocs.cn/l/csbnvSZQ7kr3',
  TEACHER = 'https://www.kdocs.cn/l/ch5hwcj6dJrW',
}

/**
 * Store相关
 */
export enum StoreConst {
  /**
   * 前缀
   */
  PREFIX = 'ai-study-',

  /**
   * 用户信息中的 IM 前缀
   */
  IM_USER_PREFIX = 'platformPrefix',
}

/**
 * 响应code
 */
export enum ResponseCode {
  /**
   * 成功
   */
  SUCCESS = 0,
}

/**
 * loading
 */
export enum Loading {
  /**
   * iframe样式loading的src
   */
  IFRAMESRC = 'https://ebook-mypep.mypep.cn/static/loading.html',
}

/**
 * 课程回顾预览常量
 */
export enum CourseReviewConst {
  /** 是否AI */
  AI = '1',
  /** 预览来源 */
  PREVIEW_FROM = 'studentCoursePreview',
}

export enum ErrorMsgEnum {
  COMMON = '请联系管理员',
}

const Consts = {
  HeaderParamConst,
  StorageConst,
  LoginConst,
  ContactConst,
  HelpCenterConst,
  StoreConst,
  ResponseCode,
  Loading,
};

export default Consts;
