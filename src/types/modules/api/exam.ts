import type { BaseResponse } from './index';

/** 试卷模板分组 */
export interface TmplGroup {
  id: string;
  tmplId: string;
  title: string;
  quType: string;
  quCount: number;
  totalScore: number;
  perScore: number;
  quRand: boolean;
  itemRand: boolean;
  pathScore: boolean;
  tmplSort: number;
}

/** 考试信息 */
export interface ExamInfo {
  id: string;
  offline: boolean;
  examType: string;
  tmplId: string;
  title: string;
  content: string;
  openType: number;
  password: string;
  state: number;
  judgeStatus: number;
  paperStatus: number;
  reportStatus: number;
  startTime: string;
  endTime: string;
  totalScore: number;
  totalTime: number;
  qualifyScore: number;
  chance: number;
  answerDevice: number;
  camOn: boolean;
  camInterval: number;
  leaveOn: boolean;
  leaveCheck: number;
  leaveCount: number;
  actionOn: boolean;
  actionInterval: number;
  faceOn: boolean;
  faceCheck: boolean;
  faceChance: number;
  handMin: number;
  lateMax: number;
  thanks: string;
  resultType: number;
  resultOppty: number;
  price: number;
  waterMark: boolean;
  showBook: boolean;
  answerMode: number;
  deptCode: string;
  createTime: string;
  updateTime: string;
  createBy: string;
  updateBy: string;
  dataFlag: number;
  catId: string;
  isPathScore: number;
  isOffline: number;
  isTemp: number;
  armStatus: number;
  examTicketType: string;
  examTicketTmplId: string;
  examVenueId: string;
  examVenueChildId: string;
  quRand: number;
}

/** 考试分类 */
export interface ExamCategory {
  id: string;
  subject: string;
  name: string;
  price: number;
  sort: number;
  cover: string;
  context: string;
  faceCrowd: string;
  description: string;
}

/** 用户考试记录 */
export interface MyExamItem {
  id: string;
  examId: string;
  userId: string;
  orderId: string;
  paid: boolean;
  createTime: string;
  addInfo: number;
  tmplGroups: TmplGroup[];
  examStatus: number;
  exam: ExamInfo;
  examCategory: ExamCategory;
  learnExamSwitch: boolean;
  isFinishLearn: boolean;
}

/** 考试列表响应 */
export interface MyExamListResponse extends BaseResponse {
  data: MyExamItem[];
}
