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

/**
 * 查看学科工具配置
 * @param id 工具id
 * @param key 工具key
 * @returns 学科工具配置
 */
function seeToolConfigService(
  id: string,
  key: string,
): Promise<BaseResponse<SeeToolConfigResponse>> {
  return request.get(`/api/subject/tool/config/${id}/${key}`);
}

/**
 * 查询激活码是否有效响应
 */
interface CheckActivationCodeResponse {
  /** 激活内容 */
  content?: string;
  /** 激活内容有效期 */
  accountExpirationDateStr?: string;
  /** 激活码失效日期 */
  expirationDateStr?: string;
  /** 错误信息（当激活码无效时） */
  errorMsg?: string;
  /** 已激活内容 */
  activateTitle?: string;
  /** 激活码 */
  code?: string;
}

/**
 * 查询激活码是否有效
 * @param code 激活码
 * @returns 激活码校验结果，包含错误信息（当激活码无效时）
 */
function checkActivationCodeService(
  code: string,
): Promise<BaseResponse<CheckActivationCodeResponse>> {
  return request.post(`/xxkj/api/mall/redeem/findByCode`, {}, { params: { code } });
}

/**
 * 激活码兑换参数
 */
interface ActivationCodeRedeemParams {
  /** 部门ID */
  departId: string;
  /** 激活码 */
  activationCode: string;
  /** 年级值ID */
  gradeValueId: string;
  /** 分类ID */
  catId: string;
  /** 类型 */
  type: string;
  /** 平台名 */
  platformName: string;
}

/**
 * 激活码兑换
 * @param params 激活码兑换参数
 * @returns 激活码兑换响应，包含错误信息（当激活码无效时）
 */
function activationCodeService(
  params: ActivationCodeRedeemParams,
): Promise<BaseResponse<{ errorMsg?: string }>> {
  return request.post(`/xxkj/api/xxkj/depart/redeemInvitationCode`, params);
}

export { seeToolConfigService, checkActivationCodeService, activationCodeService };
export type { SeeToolConfigResponse, ActivationCodeRedeemParams, CheckActivationCodeResponse };
