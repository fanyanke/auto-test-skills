/**
 * 教师任职学校
 */
interface TeacherSchool {
  id: string;
  deptName: string;
  deptCode: string;
  province: string;
  city: string;
  county: string;
  isCurrent?: 0 | 1;
}

/**
 * 登录接口参数
 */
interface LoginParams {
  captchaKey?: string;
  captchaValue?: string;
  clazzNumber?: string;
  loginMethod?: string;
  password: string;
  role?: string;
  username: string;
  certifyId?: string;
}

/**
 * 检查登录环境是否异常参数
 */
interface CheckLoginVerifyParams {
  captchaVerifyParam: string;
}

/**
 * 用户登录/个人信息接口定义
 */
interface UserInfo {
  /** 用户唯一 ID */
  id: string;

  /** 用户名 */
  userName: string;

  /** 头像 URL */
  avatar: string;

  face: string;

  /** 真实姓名 */
  realName: string;

  /** 身份证号 */
  idCard: string;

  /** 手机号 */
  mobile: string;

  /** 积分 */
  points: number;

  /** 数据权限范围标识 */
  dataScope: number;

  /** 角色等级 */
  roleLevel: number;

  /** 部门编码 */
  deptCode: string;

  /** 部门名称 */
  deptCode_dictText: string;

  /** 角色类型标识 */
  roleType: number;

  /** 是否实名认证 */
  realPerson: boolean;

  /** 账号状态 */
  state: number;

  /** 角色列表 (例如: ['teacher']) */
  roles: string[];

  /** 权限列表 (例如: ['repo:list', 'repo:add']) */
  permissions: string[];

  /** JWT 访问令牌 */
  token: string;

  /** 昵称 */
  nickname: string;

  /** VIP 等级 */
  vipLevel: number;

  /** 月度积分 */
  monthlyPoints: number;

  /** 用户签名 (通常用于 IM 即时通讯，如腾讯云 IM UserSig) */
  userSig: string;

  /** 所属学校名称 */
  school: string;

  /** 关联的年级/班级 ID 列表 */
  gradeValueIds: string[];

  /** 密码提示标识 */
  passwordHint: number;

  /** 班级号/班级代码 */
  classNumber: string;

  /** 省份 */
  province: string;

  /** 城市 */
  city: string;

  /** 区/县 */
  county: string;

  /** 是否激活 (1 表示已激活) */
  isActivate: number;

  /** 编辑器显示权限/开关 */
  editorShow: boolean;

  /** 班级 */
  clazzName: string;

  /** 年级 */
  grade: string;

  /** 性别 */
  sex: string;

  /** 是否已加入学校（1=是，0=否） */
  inSchool: number;

  /** 是否已加入班级（1=是，0=否） */
  isInTheClass: number;

  /** 教师任职学校列表 */
  teacherSchools: TeacherSchool[];

  /** 学习平台是否激活，1-已激活，0-未激活 */
  isActivateAiStudy: 0 | 1;

  /** 学习平台激活等级册次id */
  aiStudyGradeValueIds: string[];

  /** 所有等级班级名称列表 */
  finallyNameList: string[];
}

/**
 * 激活历史记录项
 */
interface IActivateHistoryItem {
  createTime: string;
  type: number;
  roleId: string;
  accountType: number;
  state: number;
  content: string;
  title: string;
  expireDateStr: string;
  createTimeStr: string;
  gradeValueIds: string[];
  dayNum: number;
  codeAllVolumes: number;
  codeTitle: string;
  platformId: string;
  platformName: string;
}

/**
 * 激活历史记录项根
 */
interface IActivateHistoryRoot {
  records: IActivateHistoryItem[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

/**
 * 激活内容
 */
interface IActivateContentRoot {
  gradeValueId: string;
  grade: string;
  content: string;
  accountType: number;
  gradeValue: string;
}

export type {
  LoginParams,
  UserInfo,
  CheckLoginVerifyParams,
  TeacherSchool,
  IActivateHistoryItem,
  IActivateHistoryRoot,
  IActivateContentRoot,
};
