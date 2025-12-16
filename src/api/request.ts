import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type AxiosError,
} from 'axios';
import { ElMessage } from 'element-plus';

import { getUnifyToken } from '@/utils';
import { HeaderParamConst } from '@/utils/Const';
import Consts from '@/utils/Const';

// 创建 axios 实例
const service: AxiosInstance = axios.create({
  // baseURL: import.meta.env.VITE_APP_BASE_API,
  baseURL: location.origin,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8',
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
      return data;
    }

    ElMessage.error(data.message || '请求失败');
    return Promise.reject(new Error(data.message || '请求失败'));
  },
  (error: AxiosError) => {
    let message = '请求失败';

    if (error.response) {
      switch (error.response.status) {
        case 401:
          message = '未授权，请重新登录';
          // 可以在这里跳转到登录页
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
          message = (error.response.data as any)?.message || '请求失败';
      }
    } else if (error.request) {
      message = '网络错误，请检查网络连接';
    }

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
