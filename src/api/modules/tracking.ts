import { request } from '@/api/request';
import type { BaseResponse } from '@/types/modules/api';

/**
 * 进入课堂
 * @param params { 课堂id }
 */
function enterClazzTrackingService(params: { clazzId: string }): Promise<BaseResponse<string>> {
  return request.post(
    '/xxkj/api/xxkj/clazz/markEnterClazz',
    {},
    { params: { clazzId: params.clazzId } },
  );
}

export { enterClazzTrackingService };
