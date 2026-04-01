import request from '@/api/request';
import type { BaseResponse } from '@/types/modules/api';

interface SeeToolConfigResponse {
  config: string;
  createBy: null;
  createTime: null;
  deleted: null;
  id: string;
  key: string;
  updateBy: null;
  updateTime: null;
  url: null;
}

function seeToolConfigService(
  id: string,
  key: string,
): Promise<BaseResponse<SeeToolConfigResponse>> {
  return request.get(`/api/subject/tool/config/${id}/${key}`);
}

export { seeToolConfigService };
export type { SeeToolConfigResponse };
