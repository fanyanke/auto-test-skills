import { SYS_RESOURCE_TYPE } from '@/utils/statusMap';

/**
 * 课程中选中的用户类型
 */
interface SelectedUserType {
  /** 用户ID */
  userId: string;
  /** 用户名称 */
  realName: string;
}

/**
 * 编创资源项接口
 */
interface BCResource {
  id: string; // 资源唯一标识
  fileId?: string;

  subjectModule?: string;
  dirId?: string;

  catId: string; // 分类ID
  catId_dictText: string; // 分类显示文本（如：全一册）
  title: string; // 资源标题
  fileUrl: string; // 文件下载/资源原始链接
  fileType: keyof typeof SYS_RESOURCE_TYPE; // 文件类型编码
  fileType_dictText: string; // 文件类型显示文本（如：编创课件）
  viewUrl: string; // 预览链接
  fileSize: string; // 文件大小（带单位，如：230.42K）
  duration: number; // 时长（通常用于音视频）
  deptCode: string; // 部门代码
  createTime: string; // 创建时间（ISO格式字符串）
  updateTime: string; // 更新时间
  createBy: string; // 创建人ID
  updateBy: string; // 更新人ID
  dataFlag: number; // 数据状态标识
  cover: string; // 封面图链接
  grade: string; // 年级/等级名称（如：L1等级）
  gradeValue: string; // 等级数值
  resourceType: number; // 资源类型标识
  courseId: string; // 课程ID
  courseName: string; // 课程名称（如：AI素养）
  gradeId: string; // 年级ID
  uploadPptDate: string; // PPT上传时间戳字符串
  appId: string; // 应用ID
  catalogId: string; // 目录ID
  isFree: number; // 是否免费 (0: 否, 1: 是)
  source: string; // 来源
  isActive: number; // 是否激活
  isButtonOpen: number; // 按钮是否开启
  isGeneral: number; // 是否通用
  isShow: number; // 是否显示
  sort: number; // 排序序号
}

/**
 * 学科工具资源信息接口
 */
interface SubjectToolResourceInfo {
  // 资源ID
  id: string;
  fileId?: string;

  appId?: string;
  catalogId?: string;
  dirId?: string;
  // 分类ID
  catId: string;
  // 分类名称（字典文本）
  catId_dictText: string;
  // 资源标题
  title: string;
  // 文件URL
  fileUrl: string;
  // 文件类型编码
  fileType: keyof typeof SYS_RESOURCE_TYPE;
  // 文件类型名称（字典文本）
  fileType_dictText: string;
  // 预览URL
  viewUrl: string;
  // 文件大小（带单位）
  fileSize: string;
  // 时长（秒），0表示无时长
  duration: number;
  // 部门编码
  deptCode: string;
  // 创建时间
  createTime: string;
  // 更新时间
  updateTime: string;
  // 创建人ID
  createBy: string;
  // 创建人名称（字典文本）
  createBy_dictText: string;
  // 更新人ID
  updateBy: string;
  // 数据状态标识（0通常表示正常）
  dataFlag: number;
  // 封面图片URL
  cover: string;
  // 年级名称
  grade: string;
  // 年级数值
  gradeValue: string;
  // 资源类型
  resourceType: number;
  // 学科模块路径
  subjectModule: string;
  // 课程ID
  courseId: string;
  // 课程名称
  courseName: string;
  // 年级ID
  gradeId: string;
  // PPT上传时间戳
  uploadPptDate: string;
  // 是否免费（1=免费，0=收费）
  isFree: number;
  // 来源
  source: string;
  // 是否激活（0=未激活，1=激活）
  isActive: number;
  // 章节名称
  sectionName: string;
  // 按钮是否开启（1=开启，0=关闭）
  isButtonOpen: number;
  // 是否通用（0=否，1=是）
  isGeneral: number;
  // 是否显示（1=显示，0=隐藏）
  isShow: number;
  // 排序值
  sort: number;
}

/**
 * 练习类资源信息接口
 */
interface PracticeResourceInfo {
  // 资源唯一标识ID
  id: string;
  fileId?: string;

  appId?: string;
  catalogId?: string;
  subjectModule?: string;
  dirId?: string;
  // 资源标题
  title: string;
  // 文件类型编码（00表示练习）
  fileType: keyof typeof SYS_RESOURCE_TYPE;
  // 文件类型名称
  fileType_dictText: string;
  // 资源创建时间
  createTime: string;
  // 创建人ID
  createBy: string;
  cover?: string;
  // 创建人名称
  createBy_dictText: string;
  // 资源类型
  resourceType: number;
  // 所属课程名称
  courseName: string;
  // 是否免费（0=收费，1=免费）
  isFree: number;
  // 是否激活（0=未激活，1=激活）
  isActive: number;
  // 资源内容
  content: string;
  viewUrl?: string;
  fileUrl?: string;
}

/**
 * 自定义上传文件接口
 */
interface CustomResource {
  id?: string;
  fileId?: string;
  subjectModule?: string;
  dirId?: string;
  appId?: string;
  catId: string;
  catalogId?: string;
  catalogList?: string[];
  courseId: string;
  gradeArr?: string[];
  gradeId: string;
  isFree?: number;
  cover?: string;
  // 文件名
  title: string;
  // 文件类型
  fileType: keyof typeof SYS_RESOURCE_TYPE;
  // 文件大小
  fileSize?: string;
  // 文件URL
  fileUrl: string;
  fileType_dictText?: string;
  viewUrl?: string;
}

/**
 * 资源类型
 */
type ResourceType = BCResource | SubjectToolResourceInfo | PracticeResourceInfo | CustomResource;

export type {
  SelectedUserType,
  BCResource,
  SubjectToolResourceInfo,
  PracticeResourceInfo,
  CustomResource,
  ResourceType,
};
