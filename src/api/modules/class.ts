import request from '@/api/request';
import type { BaseResponse } from '@/types/modules/api';
import type {
  ClassLevelType,
  ClassStudentRootType,
  StudentPracticeRootType,
  StudentDetailType,
  StudentPracticeHomeworkType,
} from '@/types/modules/class';
import type { CourseLevel } from '@/types/modules/api/course';

/**
 * 获取班级/等级管理列表
 * @returns
 */
function getClassLevelManageListService(): Promise<BaseResponse<ClassLevelType[]>> {
  return request.post('/xxkj/api/xxkj/depart/gradeClassList', { departType: 1 });
}

/**
 * 获取班级学生
 */
function getClassStudentListService(params: {
  departId: string;
  showType: number;
  sortType: number;
}): Promise<BaseResponse<ClassStudentRootType>> {
  return request.post('/xxkj/api/xxkj/depart/classGroupList', params);
}

/**
 * 根据班级id查询册次id
 */
function getVolumeIdByClassIdService(id: string): Promise<BaseResponse<CourseLevel[]>> {
  return request.post(`/xxkj/api/xxkj/works/findVolumesByGrade?gradeId=${id}`);
}

/**
 * 获取学生随堂练
 */
function getStudentPracticeService(params: {
  userId: string;
  volumeId: string;
}): Promise<BaseResponse<StudentPracticeRootType>> {
  return request.post('/xxkj/api/xxkj/works/studentWorksRecord', params);
}

/**
 * 操作学生小红花
 */
function awardRedFlowerService(params: {
  studentIds?: string[];
  amount: number;
  userWorksId?: string;
}): Promise<BaseResponse<null>> {
  return request.post('/xxkj/api/xxkj/award/awardRedFlower', params);
}

/**
 * 获取学生信息
 */
function getStudentInfoService(id: string): Promise<BaseResponse<StudentDetailType>> {
  return request.post(`/xxkj/api/user/depart/getStudentEduInfo?userId=${id}`);
}

/**
 * 获取学生随堂练作业
 */
function getStudentPracticeHomeworkService(
  clazzUserWorksId: string,
): Promise<BaseResponse<StudentPracticeHomeworkType>> {
  return request.post(
    `/xxkj/api/xxkj/works/clazzUserWorksInfo?clazzUserWorksId=${clazzUserWorksId}`,
  );
}

/**
 * 随堂练批改优良中
 */
function correctClazzUserWorksService(
  params: StudentPracticeHomeworkType,
): Promise<BaseResponse<null>> {
  return request.post('/xxkj/api/xxkj/works/correctClazzUserWorks', params);
}

/**
 * 获取伪直播课堂号
 * @param params - courseId: 课程 ID, dirId: 小节 ID
 */
function recordClazzNumberService(params: {
  courseId: string;
  dirId: string;
}): Promise<BaseResponse<{ clazzNumber: string }>> {
  return request.post('/xxkj/api/xxkj/clazz/recordClazzNumber', params);
}

export {
  getClassLevelManageListService,
  getClassStudentListService,
  getVolumeIdByClassIdService,
  getStudentPracticeService,
  awardRedFlowerService,
  getStudentInfoService,
  getStudentPracticeHomeworkService,
  correctClazzUserWorksService,
  recordClazzNumberService,
};
