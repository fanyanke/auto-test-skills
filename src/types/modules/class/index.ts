/**
 * 等级下的班级
 */
interface ClassChildrenType {
  // 班级id
  id: string;
  // 父级id
  parentId: string;
  // 班级名称
  deptName: string;
  // 班级编码
  deptCode: string;
  // 班级下的班级数量
  groupCount: number;
  // 班级下的用户数量
  userCount: number;
  // 班级/年级值id
  gradeValueId: string;
  // 是否为默认班级
  isDefGroup: number;
  // 是否为默认班级
  isDefClazz: number;
  // 是否显示
  isShow: number;
  // 是否显示
  displayed: boolean;
  // 创建人
  createBy: string;
  // 是否为自建班级
  isSelfCreate: boolean;
  // 进度
  progress?: '未分班' | '进行中' | '未开始' | '已完结';
  // 班级编码值
  value: string;
  // 班级名称值
  text: string;
  // 开始时间
  periodStartDate: string;
  // 结束时间
  periodEndDate: string;
}

/**
 * 班级等级
 */
interface ClassLevelType {
  // 等级/年级id
  id: string;
  // 父级id
  parentId: string;
  // 等级/年级名称
  deptName: string;
  // 等级/年级编码
  deptCode: string;
  // 等级下的班级
  children: ClassChildrenType[];
  // 等级/年级值
  gradeValue: string;
  // 等级/年级值id
  gradeValueId: string;
  // 等级/年级编码值
  value: string;
  // 等级/年级名称值
  text: string;
}

/**
 * 学生信息
 */
interface StudentItemType {
  id: string;
  userName: string;
  realName: string;
  state: number;
  deptCode: string;
  deptCode_dictText: string;
  gradeCode: string;
  clazzCode: string;
  redFlower: number;
  qualityLevel: number;
  qualityLevelName: string;
  examStatus: number;
  // 是否选中
  checked?: boolean;
}

/**
 * 班级分组
 */
interface GroupListType {
  id: string;
  parentId: string;
  deptName: string;
  deptCode: string;
  departType: number;
  userCount: number;
  studentList: StudentItemType[];
  isDefGroup: number;
  value: string;
  text: string;
}

/**
 * 班级学生列表
 */
interface ClassStudentRootType {
  showType: number;
  sortType: number;
  groupList: GroupListType[];
}

/**
 * 随堂练Item
 */
interface StudentWorkItemType {
  id: string;
  clazzId: string;
  worksType: 0 | 1 | 2 | 3;
  practiceName: string;
  worksId: string;
  createTime: string;
  state: number;
  dirId: string;
  intelligentCheck: number;
  cover?: string;
  score?: '优' | '良' | '中' | '未提交';
}

/**
 * 课程目录
 */
interface CourseDirsType {
  courseRefDirId: string;
  courseId: string;
  cover: string;
  courseName: string;
  courseDirName: string;
  dataList: StudentWorkItemType[];
}

/**
 * 学生随堂练根
 */
interface StudentPracticeRootType {
  practiceCount: number;
  submitCount: number;
  checkCount: number;
  courseDirs: CourseDirsType[];
}

/**
 * 班级管理中显示的学生班级信息
 */
interface StudentDepartsType {
  id: string;
  deptCode: string;
  deptName: string;
  className: string;
  grade: string;
  gradeValue: string;
  progress: '未分班' | '进行中' | '未开始' | '已完结';
  periodStartDate: string;
  periodEndDate: string;
  examStatus: number;
}

/**
 * 班级管理中显示的学生详细信息
 */
interface StudentDetailType {
  id: string;
  userName: string;
  realName: string;
  schoolDeptCode: string;
  qualityLevel: number;
  qualityLevelName: string;
  departs: StudentDepartsType[];
}

/**
 * 学生随堂练作业
 */
interface StudentPracticeHomeworkType {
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
  score: string;
  redFlower: number;
  studentName: string;
  subjectModule: string;
  cover: string;
  worksType: number;
  worksId: string;
  award: boolean;
  intelligentCheck: number;
  resourceType: number;
  type: number;
  trainId: string;
}

export type {
  ClassChildrenType,
  ClassLevelType,
  ClassStudentRootType,
  GroupListType,
  StudentItemType,
  StudentPracticeRootType,
  CourseDirsType,
  StudentWorkItemType,
  StudentDetailType,
  StudentDepartsType,
  StudentPracticeHomeworkType,
};
