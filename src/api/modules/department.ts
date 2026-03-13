import { request } from '../request';
import type { DepartmentType } from '../../types/modules/department';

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

export { GetDepartmentService, GetDepartmentChildrenService };
