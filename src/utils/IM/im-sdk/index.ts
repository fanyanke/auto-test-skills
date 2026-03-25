import TencentCloudChat from '@/utils/IM/chat/index';
import TIMUploadPlugin from 'tim-upload-plugin';

const appId = import.meta.env.VITE_APP_IM_SDK_ID;
const level = import.meta.env.VITE_APP_LOG_LEVEL;

let options = {
  SDKAppID: Number(appId),
};

// 创建SDK实例
let chat = TencentCloudChat.create(options);

// 设置日志级别
chat.setLogLevel(level);
// 0 普通级别，日志量较多，接入时建议使用
// 1 release级别，SDK 输出关键信息，生产环境时使用
// 2 告警级别，SDK 只输出告警和错误级别的日志
// 3 错误级别，SDK 只输出错误级别的日志 开发环境时使用
// 4 无日志级别，SDK 将不打印任何日志

// 注册 COS SDK 插件
chat.registerPlugin({ 'tim-upload-plugin': TIMUploadPlugin });

export default chat;
