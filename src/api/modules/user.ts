import { request } from '../request';

function loginSevice<T>(data: T) {
  return request.post('/xxkj/api/sys/user/login', data);
}

function checkLoginVerifyService<T>(data: T) {
  return request.post('/xxkj/api/common/aliCaptcha/check', data);
}

function getUserInfoService() {}

export { loginSevice, checkLoginVerifyService, getUserInfoService };
