import { request } from '../request';
import type { DepartmentType, UserStateResponse } from '../../types/modules/api/department';
import type {
  UserListParamsType,
  UserListResponse,
  CourseCatalogResponse,
} from '@/types/modules/api/department';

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

export {
  GetDepartmentService,
  GetDepartmentChildrenService,
  GetDicValueTreeService,
  GetUserListService,
};
