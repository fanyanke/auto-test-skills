// 扩展 Window 接口
declare global {
  interface Window {
    GLOBAL_T?: number;
    initAliyunCaptcha?: Function;
  }
}

export {};
