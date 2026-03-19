import { request } from '../request';
import type { BaseResponse } from '@/types/modules/api';
import type { DepartmentType, UserStateResponse } from '../../types/modules/api/department';
import type {
  UserListParamsType,
  UserListResponse,
  CourseCatalogResponse,
} from '@/types/modules/api/department';
import type { CustomResource } from '@/types/modules/department';

/**
 * 获取部门列表
 */
function GetDepartmentService() {
  return request.post('/xxkj/api/sys/depart/departList');
}

/**
 * 获取部门子节点
 */
function GetDepartmentChildrenService(
  deptCode: string,
): Promise<{ code: number; data: DepartmentType[]; msg: string }> {
  return request.post(`/xxkj/api/sys/depart/selectDepartChildren?deptCode=${deptCode}`);
}

/**
 * 根据 dicCode 获取字典列表
 */
function GetDicValueTreeService(
  data: { dicCode: string } = { dicCode: 'user_state' },
): Promise<UserStateResponse | CourseCatalogResponse> {
  return request.post(`/xxkj/api/sys/dic/value/tree`, data);
}

/**
 * 获取用户列表
 */
function GetUserListService(data: UserListParamsType): Promise<UserListResponse> {
  return request.post(`/xxkj/api/sys/user/paging`, data);
}

/**
 * 获取关联讲师列表
 */
function GetCourseTeacherListService() {
  return request.post(`/xxkj/api/course/course/findRelevantTeacher`);
}

/**
 * 根据上传的文件构造出的参数获取文件详细信息
 */
function GetFileInfoService(data: CustomResource): Promise<BaseResponse<CustomResource>> {
  return request.post(`/xxkj/api/course/file/save`, data);
}

export {
  GetDepartmentService,
  GetDepartmentChildrenService,
  GetDicValueTreeService,
  GetUserListService,
  GetCourseTeacherListService,
  GetFileInfoService,
};
