import { SYS_RESOURCE_TYPE, SysResourceType } from './statusMap';
import { HeaderParamConst } from './Const';
import { getUnifyToken } from './storage';
import type { UploadRawFile, UploadFile, UploadFiles } from 'element-plus';

/**
 * 获取系统资源映射关系
 * @param fileType 文件类型
 */
function getSysResourceType(fileType: keyof typeof SYS_RESOURCE_TYPE | null): string {
  if (!fileType) return '未知类型';
  return SYS_RESOURCE_TYPE[fileType].name;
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
  onSuccess: (response: any, file: UploadFile) => void,
  onError: (error: any, file: UploadFile) => void,
  onExceed: (files: File[]) => void,
  beforeUpload: (file: UploadRawFile) => boolean = () => true,
  onChange: (file: UploadFile, fileList: UploadFiles) => void = () => {},
  action: string = `${location.origin}/xxkj/api/common/oss/uploadFile`,
  headers: Record<string, string> = {},
  multiple: boolean = true,
  limit: number = 5,
) {
  return {
    action: action || `${location.origin}/xxkj/api/common/oss/uploadFile`,
    headers: {
      ...headers,
      [HeaderParamConst.UNIFY_TOKEN_KEY]: getUnifyToken(),
    },
    multiple: multiple,
    limit: limit,
    beforeUpload: (file: UploadRawFile) => {
      return beforeUpload(file);
    },
    onSuccess: (response: any, file: UploadFile) => {
      onSuccess(response, file);
    },
    onError: (error: any, file: UploadFile) => {
      onError(error, file);
    },
    onExceed: (files: File[]) => {
      onExceed(files);
    },
    onChange: (file: UploadFile, fileList: UploadFiles) => {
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

/**
 * 递归移除树形结构中的指定字段
 * @param data 原始数组数据
 * @param keysToExclude 需要移除的字段 key 数组
 * @returns 移除指定字段后的新数组
 */
function removeFieldsRecursive<T extends { children?: T[] } & Record<string, any>>(
  data: T[],
  keysToExclude: string[],
): T[] {
  // 如果数据不是数组或为空，直接返回
  if (!Array.isArray(data)) return [];

  return data.map(item => {
    // 1. 浅拷贝当前对象，避免直接修改原数据（保持纯函数特性）
    const newItem = { ...item };

    // 2. 遍历并删除指定的 key
    keysToExclude.forEach(key => {
      if (key in newItem) {
        delete newItem[key];
      }
    });

    // 3. 如果存在 children 且是数组，递归处理
    if (newItem.children && Array.isArray(newItem.children)) {
      newItem.children = removeFieldsRecursive(newItem.children, keysToExclude);
    }

    return newItem;
  });
}

/**
 * 根据文件类型获取文件封面
 * @param fileType 文件类型
 */
function getFileCover(fileType: keyof typeof SYS_RESOURCE_TYPE): string {
  const cover = SYS_RESOURCE_TYPE[fileType] ? SYS_RESOURCE_TYPE[fileType].cover : '';
  return cover;
}

/**
 * 复制文本到剪贴板
 * @param text 需要复制的文本
 */
/**
 * 现代浏览器复制文本到剪贴板
 * @param text 需要复制的文本
 */
async function copyTextToClipboard(text: string, successMsg: string = '复制成功'): Promise<void> {
  // 1. 尝试使用 navigator.clipboard (现代浏览器 API)
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      ElMessage.success(successMsg);
      return;
    } catch (err) {
      console.error('Clipboard API failed, trying fallback: ', err);
    }
  }

  // 2. 备选方案 (兼容非安全上下文或旧版浏览器)
  const textArea = document.createElement('textarea');
  textArea.value = text;

  // 确保不可见但可被选中
  textArea.style.position = 'fixed';
  textArea.style.left = '-9999px';
  textArea.style.top = '0';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();

  try {
    const successful = document.execCommand('copy');
    if (!successful) {
      throw new Error('execCommand copy failed');
    }
    ElMessage.success(successMsg);
  } catch (err) {
    console.error('Fallback copy failed: ', err);
    throw err;
  } finally {
    document.body.removeChild(textArea);
  }
}

/**
 * 异步任务优先级处理，总会返回最先执行结束的结果
 * @param task 异步任务队列
 * @param timeout 超时时间，默认10秒
 * @param defaultResult 不理想的任务结束时返回的默认结果
 * @returns 最先执行结束的任务结果
 */
function asyncPriority(
  task: Promise<Function>[],
  timeout: number = 10000,
  defaultResult: any = null,
): Promise<any> {
  // 检测任务队列是否为有效的异步任务队列
  if (!Array.isArray(task) || task.length === 0) {
    throw new Error('任务队列不能为空');
  }

  return Promise.race([
    ...task,
    new Promise(resolve => setTimeout(() => resolve(defaultResult), timeout)),
  ]);
}

/**
 * 根据传递的fileType处理文件链接
 * @param fileType 文件类型
 * @returns url 文件链接
 */
function getFileViewUrl(fileType: keyof typeof SYS_RESOURCE_TYPE): string {
  if (!fileType || !SYS_RESOURCE_TYPE[fileType]) {
    console.error('不支持的文件类型');
    return '';
  }

  let viewUrl = '';

  switch (fileType) {
    default:
      break;
  }
}

export {
  getSysResourceType,
  getUploadConfig,
  formatSize,
  removeFieldsRecursive,
  getFileCover,
  copyTextToClipboard,
  asyncPriority,
};
