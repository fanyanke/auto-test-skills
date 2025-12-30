import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type AxiosError,
} from 'axios';
import { ElMessage } from 'element-plus';

import { getUnifyToken, clearLoginSuccessInfo } from '@/utils';
import { HeaderParamConst } from '@/utils/Const';
import Consts from '@/utils/Const';
import router from '@/router';

// 创建 axios 实例
const service: AxiosInstance = axios.create({
  // baseURL: location.origin,
  baseURL: import.meta.env.VITE_APP_BASE_API,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8',
    client: 'web-ai-study',
  },
});

// 请求拦截器
service.interceptors.request.use(
  (config: any) => {
    const token = getUnifyToken();
    if (token) {
      config.headers[HeaderParamConst.UNIFY_TOKEN_KEY] = token;
    }
    config.headers![Consts.HeaderParamConst.TIMESTAMP_KEY] = window.GLOBAL_T
      ? window.GLOBAL_T
      : new Date().getTime();
    return config;
  },
  (error: AxiosError) => {
    console.error('请求错误:', error);
    return Promise.reject(error);
  },
);

// 响应拦截器
service.interceptors.response.use(
  (response: AxiosResponse) => {
    const { data, status } = response;

    // 根据实际业务调整
    if (status === 200) {
      if (data.code == 0 || data.code == 200) {
        // 接口正常，则直接返回业务接口的全数据： {code: 0, data: xxx, msg: ""}
        return data;
      }

      // 10010005: 账号未激活; 90010012: 注销失败
      if (data.code === 10010005 || data.code === 90010012) {
        return data;
      }

      // 登录失效410、10010002；登录被踢下线10010004
      if (data.code === 410 || data.code === 10010002 || data.code === 10010004) {
        clearLoginSuccessInfo();
        setTimeout(() => {
          router.push({
            name: 'Login',
            query: { redirect: router.currentRoute.value.path },
          });
        }, 500);
      }

      if (data instanceof Blob) {
        return response;
      }
    }

    const errorMsg = data.message || data.msg || '请求失败';

    ElMessage.error(errorMsg);
    return Promise.reject(new Error(errorMsg));
  },
  (error: AxiosError) => {
    window.GLOBAL_T = undefined;

    let message = '请求失败';

    // 处理错误消息
    if (error.message.indexOf('timeout') !== -1) {
      message = '网络超时';
    } else if (error.message === 'Network Error') {
      message = '网络连接错误';
    } else if (error.response) {
      // 处理 HTTP 状态码错误
      switch (error.response.status) {
        case 401:
          message = '登录失效，请重新登录';
          // 防止重复跳转 - 使用一个标志位
          if (!(window as any).__isRedirectingToLogin) {
            (window as any).__isRedirectingToLogin = true;
            clearLoginSuccessInfo();

            // 只有不在登录页时才携带 redirect 参数
            const currentPath = router.currentRoute.value.path;
            const redirectPath = currentPath !== '/login' ? currentPath : '/';

            setTimeout(() => {
              router
                .push({
                  name: 'Login',
                  query: currentPath !== '/login' ? { redirect: redirectPath } : {},
                })
                .finally(() => {
                  // 跳转完成后重置标志位
                  (window as any).__isRedirectingToLogin = false;
                });
            }, 500);
          }
          break;
        case 403:
          message = '拒绝访问';
          break;
        case 404:
          message = '请求地址不存在';
          break;
        case 500:
          message = '服务器错误';
          break;
        default:
          message =
            error.response.statusText || (error.response.data as any)?.message || '请求失败';
      }
    } else if (error.request) {
      message = '网络错误，请检查网络连接';
    }

    console.error('请求错误:', error);
    ElMessage.error(message);
    return Promise.reject(error);
  },
);

// 导出常用请求方法
export default service;

export const request = {
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return service.get(url, config);
  },

  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return service.post(url, data, config);
  },

  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return service.put(url, data, config);
  },

  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return service.delete(url, config);
  },
};
