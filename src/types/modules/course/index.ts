import type {
  BCResource,
  SubjectToolResourceInfo,
  PracticeResourceInfo,
  CustomResource,
} from '@/types/modules/department';
import { SCORE_TEXT_TO_IMAGE } from '@/utils/statusMap';
import type { PseudoLiveConfig } from './pseudoLive';

export interface CoursewareItem {
  id?: string;
  coursewareName: string;
  coursewareFile: Array<
    BCResource | SubjectToolResourceInfo | PracticeResourceInfo | CustomResource
  >;
  /** 伪直播课程配置 */
  pseudoLiveConfig?: PseudoLiveConfig;
}

export interface Chapter {
  id?: string;
  chapterName: string;
  coursewareList: CoursewareItem[];
}

/**
 * 学生作业Item
 */
export interface ClazzUserWorksListType {
  id: string;
  studentId: string;
  state: number;
  createTime: string;
  content: string;
  score: keyof typeof SCORE_TEXT_TO_IMAGE;
  redFlower: number;
  studentName: string;
  subjectModule: string;
  worksType: number;
  worksId: string;
  award: boolean;
  intelligentCheck: number;
}

/**
 * 学生作业班级List
 */
export interface DepartListType {
  id: string;
  parentId: string;
  deptName: string;
  deptCode: string;
  isDefGroup: number;
  redFlower: number;
  clazzUserWorksList: ClazzUserWorksListType[];
}

/**
 * 授课记录详情
 */
export interface TeachingRecordDetailType {
  id: string;
  clazzId: string;
  worksType: number;
  userId: string;
  clazzName: string;
  classNumber: string;
  practiceName: string;
  worksId: string;
  subjectModule: string;
  courseId: string;
  createTime: string;
  createBy: string;
  grade: string;
  departName: string;
  submitCount: number;
  studentCount: number;
  correctCount: number;
  departList: DepartListType[];
  content: string;
  cover: string;
  departIds: string[];
  intelligentCheck: number;
  point: number;
  answerStatistics: number;
}
