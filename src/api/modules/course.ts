import { request } from '@/api/request';
import type { BaseResponse } from '@/types/modules/api';
import type {
  CourseLevelResponse,
  CourseListParams,
  CourseListResponse,
  CourseDetail,
  TeachingClassListResponse,
  FindStartingClazzResponse,
  TeachingRecordParams,
  TeachingRecordResponse,
  CourseReviewParams,
  CourseReviewResponse,
  ExperimentTaskListDetailType,
  RecordSectionListParams,
  RecordSectionListResponse,
} from '@/types/modules/api/course';
import type { TeachingRecordDetailType } from '@/types/modules/course';

function getCourseLevelService(): Promise<CourseLevelResponse> {
  return request.post('/xxkj/api/xxkj/depart/grades');
}

/**
 * 保存课程
 */
function saveCourseService(params: any): Promise<BaseResponse<any>> {
  return request.post('/xxkj/api/course/course/save', params);
}

/**
 * 获取课程列表
 */
function getCourseListService(params: CourseListParams): Promise<CourseListResponse> {
  return request.post('xxkj/api/ai/course/teacherManageCourseList', params);
}

/**
 * 获取学生课程列表
 */
function getStudentCourseListService(params: CourseListParams): Promise<CourseListResponse> {
  return request.post('xxkj/api/ai/course/studentCourseList', params);
}

/**
 * 根据id查询课程详情
 * @param id 课程id
 */
function getCourseDetailService({
  id,
}: {
  id: string;
}): Promise<BaseResponse<CourseDetail | null>> {
  return request.post('/xxkj/api/course/course/study/detail', { id });
}

/**
 * 删除课程
 * @param ids 课程id列表
 */
function deleteCourseService(ids: string[]): Promise<BaseResponse<null>> {
  return request.post('/xxkj/api/course/course/delete', { ids });
}

/**
 * 复制课程
 * @params id 课程id
 */
function copyCourseService(id: string): Promise<BaseResponse<null>> {
  return request.post(`/xxkj/api/course/course/copy?courseId=${id}`);
}

/**
 * 更新课程发布状态
 * @params id 课程id
 */
function updateCourseStateService(id: string): Promise<BaseResponse<null>> {
  return request.post(`/xxkj/api/course/course/updateCourseState?courseId=${id}`);
}

/**
 * 获取授课班级列表
 */
function getTeachingClassListService(): Promise<TeachingClassListResponse> {
  return request.post('/xxkj/api/xxkj/depart/gradeClassList');
}

/**
 * 获取随机课堂号
 */
function getRandomClassNumberService(): Promise<BaseResponse<string>> {
  return request.post('/xxkj/api/xxkj/clazz/getClazzNumber');
}

/**
 * 检测是否有正在授课的课程
 */
function findStartingClazzService(): Promise<FindStartingClazzResponse> {
  return request.post('/xxkj/api/xxkj/clazz/findStartingClazz');
}

/**
 * 下课
 * @param params { 课堂id，缺勤学生id列表 }
 */
function endClazzService(params: {
  clazzId: string;
  leaveStudentIds: string[];
}): Promise<BaseResponse> {
  return request.post('/xxkj/api/xxkj/clazz/endClazz', params);
}

/**
 * 获取编创课件的详细信息
 */
function getBCCoursewareDetailService(id: string): Promise<BaseResponse<CourseDetail>> {
  return request.post(`/xxkj/api/xxkj/course/courseInfo?courseId=${id}`);
}

/**
 * 开始授课
 * @param params { 课堂号，课件id，班级id，是否允许举手，学生屏幕锁屏 }
 * @returns { clazzId: string } 课堂id
 */
function startClazzService(params: {
  classNumber: string;
  courseRefFileId: string;
  departId: string;
  hand: boolean;
  practice: boolean;
}): Promise<BaseResponse<string>> {
  return request.post('/xxkj/api/xxkj/clazz/startClazz', params);
}

/**
 * 进入课堂
 * @param params { 课堂号 }
 * @returns { id: 课堂id, appId: 教材id, catalogId: 目录id, fileId: 课件id }
 */
function enterClazzService(params: { classNumber: string }): Promise<
  BaseResponse<{
    id: string;
    appId: string;
    catalogId: string;
    fileId: string;
  }>
> {
  return request.post(`/xxkj/api/xxkj/clazz/studentJoinClazz?classNumber=${params.classNumber}`);
}

/**
 * 获取授课记录list
 */
function getTeachingRecordService(params: TeachingRecordParams): Promise<TeachingRecordResponse> {
  return request.post('/xxkj/api/xxkj/works/clazzRecordPageNew', params);
}

/**
 * 获取授课记录详情
 */
function getTeachingRecordDetailService(
  id: string,
): Promise<BaseResponse<TeachingRecordDetailType>> {
  return request.post(`/xxkj/api/xxkj/works/clazzWorksByDepart`, { id });
}

/**
 * 删除授课记录
 */
function deleteTeachingRecordService(id: string): Promise<BaseResponse<null>> {
  return request.post(`/xxkj/api/xxkj/clazz/deleteClazz`, { clazzId: id });
}

/**
 * 导出学生成绩
 * @param params { 分组ID，年级ID，学生ID，册次ID }
 */
function exportUserWorksService(params: {
  deptCode: string;
  gradeId: string;
  studentId: string;
  volumeId: string;
}): Promise<BaseResponse<string>> {
  return request.post('/xxkj/api/xxkj/depart/exportUserWorks', params);
}

/**
 * 课程回顾
 * @param params CourseReviewParams
 */
function getCourseReviewService(params: CourseReviewParams) {
  return request.post<CourseReviewResponse>('xxkj/api/xxkj/works/pastClazz', params);
}

/**
 * 首页课程
 */
function getHomeCourseService(): Promise<BaseResponse<CourseDetail>> {
  return request.post('/xxkj/api/ai/course/studentTeacherCourseDetail');
}

/**
 * 分享课程给其他教师
 * @param params { courseId, teacherAccounts }
 */
function shareCourseService(params: {
  courseId: string;
  teacherAccounts: string[];
}): Promise<BaseResponse<null>> {
  return request.post('/xxkj/api/course/course/share', params);
}

/**
 * 获取实验任务单详情
 */
function getExperimentTaskListDetail(fileId: string): Promise<ExperimentTaskListDetailType> {
  return request.post(`/xxkj/api/xxkj/course/findCourseFileById?fileId=${fileId}`);
}

/**
 * 课程管理上传 ppt
 * @param params { title, file, gradeId, gradeValueId }
 */
function uploadCoursePPTService(params: {
  title: string;
  file: File;
  gradeId: string;
  gradeValueId: string;
}): Promise<BaseResponse<any>> {
  return request.post('/xxkj/api/xxkj/course/uploadCourse/ppt', params, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 0,
  });
}


/**
 * 获取授课记录的课程列表
 */
function getRecordSectionListService(
  params: RecordSectionListParams,
): Promise<RecordSectionListResponse> {
  return request.post('/xxkj/api/xxkj/depart/recordSectionList', params);
}


export {
  getCourseLevelService,
  saveCourseService,
  getCourseListService,
  getStudentCourseListService,
  getCourseDetailService,
  deleteCourseService,
  copyCourseService,
  updateCourseStateService,
  getTeachingClassListService,
  getRandomClassNumberService,
  findStartingClazzService,
  endClazzService,
  getBCCoursewareDetailService,
  startClazzService,
  enterClazzService,
  getTeachingRecordService,
  getTeachingRecordDetailService,
  deleteTeachingRecordService,
  exportUserWorksService,
  getCourseReviewService,
  getHomeCourseService,
  getExperimentTaskListDetail,
  shareCourseService,
  uploadCoursePPTService,
  getRecordSectionListService,
};
