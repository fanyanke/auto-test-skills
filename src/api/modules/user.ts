import { request } from '../request';
import type { LoginParams, CheckLoginVerifyParams } from '@/types/modules/user';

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

export {
  loginSevice,
  checkLoginVerifyService,
  exitLoginService,
  getUserInfoService,
  changeBandSchoolService,
};
