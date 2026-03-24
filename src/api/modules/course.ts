import { request } from '@/api/request';
import type { BaseResponse } from '@/types/modules/api';
import type {
  CourseLevelResponse,
  CourseListParams,
  CourseListResponse,
  CourseDetail,
} from '@/types/modules/api/course';

function getCourseLevelService(): Promise<CourseLevelResponse> {
  return request.post('/xxkj/api/xxkj/depart/gradeList');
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
  return request.post('xxkj/api/course/course/paging', params);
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
  return request.post('/xxkj/api/course/course/admin/detail', { id });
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

export {
  getCourseLevelService,
  saveCourseService,
  getCourseListService,
  getCourseDetailService,
  deleteCourseService,
  copyCourseService,
  updateCourseStateService,
};
