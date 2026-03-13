/**
 * 部门/组织信息接口
 */
interface DepartmentType {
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
}

/**
 * 课程中选中的用户类型
 */
interface SelectedUserType {
  /** 用户ID */
  userId: string;
  /** 用户名称 */
  realName: string;
}

// 如果需要导出供其他文件使用，可以添加：
export type { DepartmentType, SelectedUserType };
