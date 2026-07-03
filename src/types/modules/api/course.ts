import type { BaseResponse } from './index';
import type { RecordsType, PageParamsType } from './department';
import type { ResourceType } from '../department';
import { WORK_TYPE_NAME_TO_IMAGE } from '@/utils/statusMap';

export interface CourseLevel {
  id: string;
  dicCode: string;
  value: string;
  title: string;
  parentId: string;
  remark: string;
  isShow: boolean;
}

export interface CourseLevelResponse extends BaseResponse {
  data: CourseLevel[];
}

/**
 * 课程列表请求参数
 */
export interface CourseListParams extends PageParamsType<{
  title?: string;
  grade?: string;
  courseCategory?: number;
}> {}

/**
 * 课程信息接口
 */
export interface CourseDetail {
  id?: string; // 唯一标识符
  title: string; // 标题
  content: string; // 内容（通常含HTML）
  contentText: string; // 内容纯文本
  cover: string; // 封面图URL
  counts?: number; // 课节数

  // 课程类型
  courseCategory: number;

  isOnlineCourse?: boolean; // 是否为线上授课（false：线下，false：线上）

  // 选中的用户列表
  userList?: any[];
  // 选中的部门编码
  deptCodes?: string[];
  // 课件目录
  dirList?: ResourceType[];

  // 权限与公开设置
  openType: number; // 公开类型枚举
  openType_dictText: string; // 公开类型文本说明 (如: 完全公开)

  // 分类与关联
  catId: string; // 分类ID
  lecturerId: string; // 讲师ID（为空字符串时说明未指定）
  deptCode: string; // 部门编码
  courseId: string; // 平台ID
  courseName: string; // 平台名称

  // 等级信息
  grade: string; // 等级名称 (如: L1等级)
  gradeValue: string; // 等级值 (如: "1")
  gradeId: string; // 等级ID
  gradeValueId: string; // 册次ID
  gradeArr?: string[];

  // 学习规则与限制
  periods: number; // 课时
  resourceCount: number; // 课件资源数
  isMust: boolean; // 是否必修
  points: number; // 积分
  price: number; // 价格
  dayLimit: number; // 天数限制
  dayRule: string; // 天数规则
  stepLock: boolean; // 是否开启闯关模式/步骤锁
  unlockedNum: number; // 已解锁章节数

  // 视频播放与防作弊设置
  checkOn: boolean; // 是否开启签到/检查
  checkSec: number; // 检查间隔秒数
  videoDrag: boolean; // 是否允许拖拽进度条

  // 人脸识别相关
  faceStart: boolean; // 是否开始人脸识别
  faceInterval: number; // 人脸识别间隔
  faceCheck: boolean; // 是否启用人脸核验
  faceCam: boolean; // 是否调用摄像头
  faceChance: number; // 人脸识别尝试机会

  // 关联考试与证书
  refExam: string; // 关联考试ID
  refCert: string; // 关联证书ID

  // 状态与元数据
  isActive: number; // 课件是否激活（0：未激活，1：已激活）
  state: number; // 是否发布
  state_dictText: string; // 状态描述 (如: 正常)
  dataFlag: number; // 数据标识
  isSelection: boolean; // 是否精选/选课

  // 时间与用户信息
  createTime: string; // 创建时间 (YYYY-MM-DD HH:mm:ss)
  updateTime: string; // 更新时间
  startTime?: string; // 开始时间
  endTime?: string; // 结束时间
  teacherId?: any[]; // 关联教师ID列表
  teacherList?: any[]; // 关联教师信息列表
  createBy: string; // 创建人ID
  updateBy: string; // 修改人ID

  // 参与人数(前端渲染值)
  participantCount: number;
  // 参与人数(后端接口返回值)
  enterCount: number;
  // 完成度(前端渲染值)
  completionRate: number;
  // 完成度(后端接口返回值)
  completeRate: number;
}

/**
 * 授课班级Item
 */
export interface ChildrenType {
  id: string;
  parentId: string;
  deptName: string;
  deptCode: string;
  groupCount: number;
  userCount: number;
  gradeValueId: string;
  isDefGroup: number;
  isDefClazz: number;
  isShow: number;
  createBy: string;
  isSelfCreate: boolean;
  /** 授课进度：进行中、未开始、已完结 */
  progress?: string;
  value: string;
  text: string;
}

/**
 * 授课班级列表数据
 */
export interface GiveLessonDataType {
  id: string;
  parentId: string;
  deptName: string;
  deptCode: string;
  children: ChildrenType[];
  gradeValue: string;
  gradeValueId: string;
  value: string;
  text: string;
}

/**
 * 授课班级列表响应
 */
export interface TeachingClassListResponse extends BaseResponse {
  data: GiveLessonDataType[];
}

/**
 * 课程列表响应
 */
export interface CourseListResponse extends BaseResponse {
  data: RecordsType<CourseDetail[]>;
}

/**
 * 正在授课的课程信息
 */
export interface FindStartingClazzData {
  id: string;
  userId: string;
  clazzName: string;
  classNumber: string;
  hand: number;
  practice: number;
  openType: number;
  courseRefFileIds: string[];
  createTime: string;
  createBy: string;
  grade: string;
  gradeValue: string;
  gradeValueId: string;
  cover: string;
  appId: string;
  catalogId: string;
  dirId: string;
}

/**
 * 正在授课的课程响应
 */
export interface FindStartingClazzResponse extends BaseResponse {
  data: FindStartingClazzData;
}

/**
 * 授课记录请求传参
 */
export interface TeachingRecordParams extends PageParamsType<{
  clazzName: string;
  departId: string;
  grade: string;
  isOnlineCourse: boolean;
  dirId?: string;
}> {}

/**
 * 授课记录作业Item
 */
export interface TeachingRecordWorksItem {
  id: string;
  clazzId: string;
  worksType: keyof typeof WORK_TYPE_NAME_TO_IMAGE;
  clazzName: string;
  practiceName: string;
  subjectModule: string;
  createTime: string;
  grade: string;
  departId: string;
  departName: string;
  submitCount: number;
  studentCount: number;
  correctCount: number;
  correctStatus: number;
  content: string;
  cover: string;
}

/**
 * 授课记录Item
 */
export interface TeachingRecordItem {
  id: string;
  userId: string;
  clazzName: string;
  classNumber: string;
  hand: number;
  practice: number;
  openType: number;
  courseRefFileIds: string[];
  createTime: string;
  finishTime: string;
  createBy: string;
  grade: string;
  gradeValue: string;
  gradeValueId: string;
  cover: string;
  clazzWorksList: TeachingRecordWorksItem[];
  dirId: string;
  departName?: string;
}

/**
 * 授课记录响应
 */
export interface TeachingRecordResponse extends BaseResponse {
  data: RecordsType<TeachingRecordItem[]>;
}

/**
 * 授课记录册次列表请求参数
 */
export interface RecordSectionListParams {
  /** 等级ID，来自 gradeClassList 接口返回的 gradeValueId */
  gradeValueId: string;
  /** 是否录播课程；false-否，true-是 */
  isOnlineCourse: boolean;
}

/**
 * 授课记录册次列表项
 */
export interface RecordSectionListItem {
  id: string;
  name: string;
}

/**
 * 授课记录册次列表响应
 */
export interface RecordSectionListResponse extends BaseResponse {
  data: RecordSectionListItem[];
}

/**
 * 课程回顾作业项
 */
export interface CourseReviewWorksItem {
  id: string;
  clazzId: string;
  userId: string;
  clazzWorksId: string;
  clazzName: string;
  classNumber: string;
  practiceName: string;
  courseId: string;
  studentId: string;
  state: number;
  createTime: string;
  finishTime: string;
  createBy: string;
  content: string;
  redFlower: number;
  worksType: number;
  pageId: string;
  award: boolean;
  intelligentCheck: number;
  score?: number;
}

/**
 * 课程回顾记录项
 */
export interface CourseReviewItem {
  id: string;
  userId: string;
  dirName: string;
  clazzName: string;
  classNumber: string;
  hand: number;
  practice: number;
  openType: number;
  courseRefFileIds: string[];
  createTime: string;
  finishTime: string;
  createBy: string;
  worksList: CourseReviewWorksItem[];
  grade: string;
  gradeValueId: string;
  departId: string;
  cover: string;
  appId: string;
  catalogId: string;
  oldAppId: string;
  oldCatalogId: string;
  dirId: string;
}

/**
 * 课程回顾请求参数
 */
export interface CourseReviewParams extends PageParamsType<{
  courseId: string;
}> {}

/**
 * 课程回顾响应
 */
export interface CourseReviewResponse extends BaseResponse {
  data: RecordsType<CourseReviewItem[]>;
}

/**
 * 实验任务单详情
 */
export interface ExperimentTaskListDetailDataType {
  id: string;
  gradeId: string;
  catId: string;
  title: string;
  fileUrl: string;
  fileType: string;
  viewUrl: string;
  fileSize: string;
  uploadPptDate: string;
  duration: number;
  deptCode: string;
  createTime: string;
  updateTime: string;
  createBy: string;
  updateBy: string;
  dataFlag: number;
  resourceType: number;
  cover: string;
  grade: string;
  gradeValue: string;
  experimentalData: string;
  isFree: number;
  source: string;
  sectionName: string;
  isButtonOpen: number;
  isGeneral: number;
  isShow: number;
  sort: number;
  isSingle: number;
  isHot: number;
}

/**
 * 实验任务单详情
 */
export interface ExperimentTaskListDetailType extends BaseResponse<ExperimentTaskListDetailDataType> {}
