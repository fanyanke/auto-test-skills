import { SYS_RESOURCE_TYPE } from './statusMap';
import { HeaderParamConst } from './Const';
import { getUnifyToken } from './storage';
import { CompleteFileChecker } from './FileTypeChecker';

/**
 * 获取系统资源映射关系
 * @param fileType 文件类型
 */
function getSysResourceType(fileType: keyof typeof SYS_RESOURCE_TYPE | null): string {
  if (!fileType) return '未知类型';
  return SYS_RESOURCE_TYPE[fileType];
}

/**
 * 获取上传组件配置信息
 * @param onSuccess 上传成功回调
 * @param onError 上传失败回调
 * @param onExceed 上传数量超出限制回调
 * @param beforeUpload 上传前回调
 * @param onChange 上传进度回调
 * @param action 上传地址
 * @param headers 上传头信息
 * @param multiple 是否允许多文件上传
 * @param limit 上传数量限制
 */
function getUploadConfig(
  onSuccess: (response: any, file: File) => void,
  onError: (error: any, file: File) => void,
  onExceed: () => void,
  beforeUpload: (file: File) => boolean = () => true,
  onChange: (file: File, fileList: File[]) => void = () => {},
  action: string = `${location.origin}/xxkj/api/common/oss/uploadFile`,
  headers: Record<string, string> = {},
  multiple: boolean = true,
  limit: number = 5,
) {
  return {
    action: action,
    headers: {
      ...headers,
      [HeaderParamConst.UNIFY_TOKEN_KEY]: getUnifyToken(),
    },
    multiple: multiple,
    limit: limit,
    beforeUpload: (file: File) => {
      return beforeUpload(file);
    },
    onSuccess: (response: any, file: File) => {
      onSuccess(response, file);
    },
    onError: (error: any, file: File) => {
      onError(error, file);
    },
    onExceed: () => {
      onExceed();
    },
    onChange: (file: File, fileList: File[]) => {
      onChange(file, fileList);
    },
  };
}

/**
 * 将file.size转换为B、KB、MB、GB
 * @param size 文件大小
 */
function formatSize(size: number): string {
  if (size < 1024) {
    return `${size}B`;
  } else if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(2)}KB`;
  } else if (size < 1024 * 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(2)}MB`;
  } else {
    return `${(size / (1024 * 1024 * 1024)).toFixed(2)}GB`;
  }
}

export { getSysResourceType, getUploadConfig, formatSize };
