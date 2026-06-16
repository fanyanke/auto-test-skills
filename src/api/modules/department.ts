import { request } from '../request';
import type { BaseResponse } from '@/types/modules/api';
import type {
  DepartmentType,
  UserStateResponse,
  PageParamsType,
  RecordsType,
} from '../../types/modules/api/department';
import type {
  UserListParamsType,
  UserListResponse,
  CourseCatalogResponse,
} from '@/types/modules/api/department';
import type { CustomResource } from '@/types/modules/department';

/**
 * 获取部门列表（默认获取顶级）
 */
function GetDepartmentService() {
  return request.post('/xxkj/api/sys/depart/departList');
}

/**
 * 获取部门列表（一次性获取所有 -- 包含子集）
 */
function GetDepartmentListService(): Promise<BaseResponse<DepartmentType[]>> {
  return request.post('xxkj/api/sys/depart/tree');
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
  data: { dicCode: string; showAll?: boolean } = { dicCode: 'user_state' },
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
function GetCourseTeacherListService(
  params: PageParamsType<{ username?: string }>,
): Promise<BaseResponse<RecordsType<any>>> {
  return request.post(`/xxkj/api/course/course/findRelevantTeacher`, params);
}

/**
 * 根据上传的文件构造出的参数获取文件详细信息
 */
function GetFileInfoService(data: CustomResource): Promise<BaseResponse<CustomResource>> {
  return request.post(`/xxkj/api/course/file/save`, data);
}

export {
  GetDepartmentService,
  GetDepartmentListService,
  GetDepartmentChildrenService,
  GetDicValueTreeService,
  GetUserListService,
  GetCourseTeacherListService,
  GetFileInfoService,
};
