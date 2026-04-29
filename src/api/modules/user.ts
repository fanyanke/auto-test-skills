import type { BaseResponse } from '@/types/modules/api';
import { request } from '../request';
import type {
  LoginParams,
  CheckLoginVerifyParams,
  IActivateContentRoot,
  IActivateHistoryRoot,
} from '@/types/modules/user';

/**
 * 登录
 * @param data 登录参数
 */
function loginSevice(data: LoginParams) {
  return request.post('/xxkj/api/sys/user/login', data);
}

function checkLoginVerifyService(data: CheckLoginVerifyParams) {
  return request.post('/xxkj/api/common/aliCaptcha/check', data);
}

function exitLoginService() {
  return request.post('/xxkj/api/xxkj/user/logout');
}

function getUserInfoService(headers?: { [key: string]: string }) {
  return request.post('/xxkj/api/xxkj/user/userInfo', {}, { headers });
}

function changeBandSchoolService(data: { deptCode: string }) {
  return request.post('/xxkj/api/sys/user/changeBandSchool', data);
}

/**
 * 获取激活内容
 */
function getUserActivateService(): Promise<BaseResponse<IActivateContentRoot[]>> {
  return request.post('/xxkj/api/xxkj/user/licensedContent');
}

/**
 * 获取授权记录
 */
function getUserActivateHistoryListService(
  params = { current: 1, size: 999 },
): Promise<BaseResponse<IActivateHistoryRoot>> {
  return request.post('/xxkj/api/xxkj/user/accountDateRecordPage2', params);
}

export {
  loginSevice,
  checkLoginVerifyService,
  exitLoginService,
  getUserInfoService,
  changeBandSchoolService,
  getUserActivateService,
  getUserActivateHistoryListService,
};
