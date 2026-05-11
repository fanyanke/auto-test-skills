import type { BaseResponse } from './index';
import type { BCResource, SubjectToolResourceInfo, PracticeResourceInfo } from '../department';

/**
 * 带分页的请求参数类型
 */
export interface PageParamsType<T> {
  /** 当前页码 */
  current: number;
  /** 每页显示数量 */
  size: number;
  t?: number;
  params: T;
}

/**---------- 请求类型 ----------*/

/**
 * 用户列表请求参数
 */
export interface UserListParams {
  /** 部门代码 */
  deptCode?: string;
  /** 排除的部门 */
  excludeDeparts?: string[];
  /** 排除的分组 */
  excludeGroups?: string[];
  /** 排除的用户 */
  excludes?: string[];
  /** 用户状态 0:正常 1:已禁用 2:待审核 3:已过期 */
  state?: '0' | '1' | '2' | '3';
  /** 用户名称 */
  userName?: string;
  /** 教师用户名 */
  username?: string;
}

/**
 * 用户列表请求参数类型
 */
export interface UserListParamsType extends PageParamsType<UserListParams> {}

/**
 * 资源列表请求参数
 */
export interface ResourceListParams {
  /** 文件类型 */
  fileType: string;
  /** 包含的文件类型 */
  includeFileTypes: string[];
  /** 平台名称 */
  platformName: string;
  queryTmpl: number;
  title?: string;
  catId?: string;
}

/**
 * 资源列表请求参数类型
 */
export interface ResourceListParamsType extends PageParamsType<ResourceListParams> {}

/**---------- 响应类型 ----------*/
/**
 * 用户信息类型
 */
export interface UserRecord {
  // 用户ID
  id: string;
  // 用户名
  userName: string;
  // 真实姓名
  realName: string;
  // 部门编码
  deptCode: string;
  // 部门名称（字典文本）
  deptCode_dictText: string;
  // 状态码
  state: number;
  // 状态名称（字典文本）
  state_dictText: string;
  // 积分
  points: number;
  // 身份证号
  idCard: string;
  // 手机号
  mobile: string;
  // 创建时间
  createTime: string;
  // 角色名称
  roleNames: string;
  // 创建人ID
  createBy: string;
  // 创建人姓名
  createUser: string;
  // 完整部门名称
  wholeDepartName: string;
}

/**
 * records 列表结构数据类型
 */
export interface RecordsType<T> {
  // 列表数据
  records: T | null;
  // 总记录数
  total: number;
  // 每页条数
  size: number;
  // 当前页码
  current: number;
  // 总页数
  pages: number;
}

/**
 * 用户列表分页数据类型
 */
export interface UserPageData extends RecordsType<UserRecord[]> {}

/**
 * 用户状态
 */
export interface UserState {
  id: string;
  dicCode: string;
  value: string;
  title: string;
  parentId: string;
  remark: string;
  isShow: boolean;
}

/**
 * 用户状态响应
 */
export interface UserStateResponse extends BaseResponse {
  data: UserState[] | null;
}

/**
 * 部门/组织信息接口
 */
export interface DepartmentType {
  /** 唯一标识ID */
  id: string;
  /** 部门类型 */
  deptType: number;
  /** 父级部门ID，"0" 表示顶级 */
  parentId: string;
  /** 部门名称 */
  deptName: string;
  /** 完整部门名称 */
  wholeDeptName: string;
  /** 部门编码 */
  deptCode: string;
  /** 部门层级，0 表示最高级 */
  deptLevel: number;
  /** 排序序号 */
  sort: number;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime: string;
  /** 创建人ID */
  createBy: string;
  /** 更新人ID */
  updateBy: string;
  /** 数据状态标识 */
  dataFlag: number;
  /** 站点名称 */
  siteName: string;
  /** 前台logo地址 */
  frontLogo: string;
  /** 后台logo地址 */
  backLogo: string;
  /** 域名 */
  domain: string;
  /** 标题 */
  title: string;
  /** 主题色 */
  subjectColor: string;
  /** 辅助色 */
  assistColor: string;
  /** 课程开关 */
  courseSwitch: boolean;
  /** 模型开关 */
  modelSwitch: boolean;
  /** 部门类型（重复字段，与deptType一致） */
  departType: number;
  /** 是否默认分组 */
  isDefGroup: number;
  /** 是否默认班级 */
  isDefClazz: number;
  /** 是否显示 */
  isShow: number;
  /** 是否有子部门 */
  hasChildren: boolean;
  /** 是否叶子节点 */
  isLeaf: boolean;
  /** 显示文本（与deptName一致） */
  text: string;
  /** 值（与deptCode一致） */
  value: string;
  children?: DepartmentType[];
}

/**
 * 课程资源文件分类
 */
export interface CourseCatalogItem {
  id: string;
  dicCode: string;
  value: string;
  title: string;
  parentId: string;
  remark: string;
  isShow: boolean;
  // 递归定义子节点：子节点也是 CourseCatalogItem 组成的数组
  children?: CourseCatalogItem[];
}

// 定义顶层数据结构（数组）
export type CourseCatalogData = CourseCatalogItem[];

/**
 * 资源列表类型
 */
export type ResourceList = Array<BCResource | SubjectToolResourceInfo | PracticeResourceInfo>;

export interface ResourceListType extends RecordsType<ResourceList> {}

/**
 * 资源列表响应
 */
export interface ResourceListResponse extends BaseResponse {
  data: ResourceListType | null;
}

/**
 * 课程资源文件分类响应
 */
export interface CourseCatalogResponse extends BaseResponse {
  data: CourseCatalogData | null;
}

export interface UserListResponse extends BaseResponse {
  data: UserPageData | null;
}
