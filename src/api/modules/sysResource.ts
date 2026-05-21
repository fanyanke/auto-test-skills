import { request } from '@/api/request';
import type { ResourceListParamsType, ResourceListResponse } from '@/types/modules/api/department';

/**
 * 获取系统内置资源列表
 * @param params 请求参数
 * @returns
 */
function getSysResourceListService(params: ResourceListParamsType): Promise<ResourceListResponse> {
  return request.post('/xxkj/api/course/file/aiStudyCoursewarePaging', params);
}

export { getSysResourceListService };
