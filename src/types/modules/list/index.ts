/**
 * AI工具 接口定义
 */
interface AIToolItem {
  /** 资源唯一 ID */
  id: string;

  /** 分类 ID */
  catId: string;

  /** 分类名称 (字典翻译，例如: "全一册") */
  catId_dictText: string;

  /** 资源标题 (例如: "AI猜拳") */
  title: string;

  /** 文件下载/访问 URL */
  fileUrl: string;

  /** 文件类型标识 (注意：JSON中是字符串 "66") */
  fileType: string;

  /** 文件类型文本 (例如: "实验工具") */
  fileType_dictText: string;

  /** 预览 URL */
  viewUrl: string;

  /** 文件大小 (格式化后的字符串，例如: "26.43K") */
  fileSize: string;

  /** 时长 (秒/分钟，0 表示无时长或不适用) */
  duration: number;

  /** 部门编码 */
  deptCode: string;

  /** 创建时间 (YYYY-MM-DD HH:mm:ss) */
  createTime: string;

  /** 更新时间 (YYYY-MM-DD HH:mm:ss) */
  updateTime: string;

  /** 创建人 ID */
  createBy: string;

  /** 创建人姓名 */
  createBy_dictText: string;

  /** 更新人 ID */
  updateBy: string;

  /** 数据标识 (0 通常表示正常) */
  dataFlag: number;

  /** 封面图片 URL */
  cover: string;

  /** 年级名称 (例如: "五年级") */
  grade: string;

  /** 年级数值标识 (例如: "5") */
  gradeValue: string;

  /** 视频文件 ID (可能为空字符串) */
  videoFileId: string;

  /** 资源类型 (数字枚举，例如: 4) */
  resourceType: number;

  /** 学科模块/前端路由路径 (例如: "/ai/#/fingerGuess") */
  subjectModule: string;

  /** 所属课程 ID */
  courseId: string;

  /** 课程名称 */
  courseName: string;

  /** 年级 ID */
  gradeId: string;

  /** PPT 上传时间戳 (JSON中为字符串格式的时间戳) */
  uploadPptDate: string;

  /** 是否免费 (1: 是, 0: 否) */
  isFree: number;

  /** 来源 (例如: "中企智造") */
  source: string;

  /** 是否激活/有效 (1: 是, 0: 否) */
  isActive: number;

  /** 学段/年级段名称 */
  sectionName: string;

  /** 按钮是否开启 (1: 开启) */
  isButtonOpen: number;

  /** 是否通用 (0: 否) */
  isGeneral: number;

  /** 是否显示 (1: 显示) */
  isShow: number;

  /** 排序权重 */
  sort: number;

  /** 标签列表 */
  tags: string[];

  /** 标签 ID 列表 */
  tagIds: string[];

  /** * 知识点 ID 集合
   * 注意：JSON 数据显示这是一个二维数组 [[id, id, id]]
   */
  knowledgePoint: string[][];

  /** 思维启蒙/思考点 ID 列表 */
  thinkEnlightenment: string[];
}

export type { AIToolItem };
