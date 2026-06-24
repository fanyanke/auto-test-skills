import { SYS_RESOURCE_TYPE, SysResourceType } from './statusMap';
import { HeaderParamConst } from './Const';
import { getUnifyToken, getUserInfo, isStudent } from './storage';
import { checkStudentActivation } from './user';
import type { UploadRawFile, UploadFile, UploadFiles } from 'element-plus';
import type { BCResource, ResourceType } from '@/types/modules/department';
import { imService } from '@/utils/IM/IMService';
import { ClassUtil } from './ClassUtil';
import { useLayoutStore, useImStore } from '@/stores';
import { useDepartmentStore } from '@/stores/department';
import { CompleteFileChecker } from './FileTypeChecker';
import IFRAME_SRC from '@/config/iframe-src';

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

  return data.map((item) => {
    // 1. 浅拷贝当前对象，避免直接修改原数据（保持纯函数特性）
    const newItem = { ...item };

    // 2. 遍历并删除指定的 key
    keysToExclude.forEach((key) => {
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
    new Promise((resolve) => setTimeout(() => resolve(defaultResult), timeout)),
  ]);
}

/**
 * 检查一个路径是否已http或https开头
 * @param url 路径
 * @returns boolean
 */
function isHttpOrHttps(url: string): boolean {
  return url.startsWith('http') || url.startsWith('https');
}

/**
 * 根据传递的fileType处理文件链接
 * @param fileType 文件类型
 * @param viewType 视图类型（view：查看，give：授课）
 * @param iframeView 是否为iframe视图（true：是，默认否）
 * @returns url 文件链接
 */
function getFileViewUrl(file: ResourceType): string {
  if (!file) {
    return '';
  }

  const fileType = file.fileType as keyof typeof SYS_RESOURCE_TYPE;
  if (!fileType || !SYS_RESOURCE_TYPE[fileType]) {
    console.error('不支持的文件类型');
    return '';
  }

  let Url = '';

  const { fileUrl = '', viewUrl = '', subjectModule = '' } = file;

  // 内部辅助方法：处理相对路径前缀
  const formatUrl = (u: string) => (u ? (isHttpOrHttps(u) ? u : `${location.origin}${u}`) : '');

  switch (fileType) {
    case SysResourceType.BC:
      // BC（编创课件）类型的 URL 生成已迁移至 ClassUtil.getBCViewUrl，
      // 请使用 ClassUtil.getBCViewUrl(resource, BCViewMode.xxx) 代替此处调用。
      console.warn('[getFileViewUrl] BC 类型请改用 ClassUtil.getBCViewUrl 生成 URL');
      Url = '';
      break;

    case SysResourceType.SUBJECT_TOOL:
      Url = formatUrl(subjectModule);
      break;

    case SysResourceType.EXPERIMENTAL_FORM:
      Url = IFRAME_SRC.SYRWD_BASE_URL(file.fileId!);
      break;

    case SysResourceType.EXERCISE:
      Url = IFRAME_SRC.LXT_BASE_URL(file.fileId!);
      break;

    case SysResourceType.OFFICE:
      // 仅 PPT 文件使用专用预览地址，其他 OFFICE 文件使用默认地址
      if (CompleteFileChecker.isPPTFile(file)) {
        const pptParams = new URLSearchParams();
        const fileWithDirId = file as any;
        if (fileWithDirId.dirId) pptParams.set('dirId', fileWithDirId.dirId);
        if (file.fileId) pptParams.set('fileId', file.fileId);
        if (fileUrl) pptParams.set('fileUrl', viewUrl);
        pptParams.set('viewType', 'prepareClass');
        pptParams.set('closeResource', 'true');
        Url = `/view/ppt?${pptParams.toString()}`;
      } else {
        Url = formatUrl(viewUrl || fileUrl);
      }
      break;
    default:
      // 其他类型（PDF, Audio, Video, Image, Office 等）统由 viewUrl 或 fileUrl 处理
      Url = formatUrl(viewUrl || fileUrl);
      break;
  }

  return Url;
}

/**
 * 判断用户身份，如果是学生则需检测是否在班级中，如果在则检测是否有正在授课的班级，如果有则自动进入课堂
 */
let isCheckingIdentity = false;
async function checkUserIdentity() {
  if (isCheckingIdentity) return;
  isCheckingIdentity = true;
  try {
    const userInfo = getUserInfo();
    if (userInfo && isStudent()) {
      if (imService.chat) {
        // 获取加入的分组
        const groupList = await imService.chat.getGroupList();
        const { groupList: groupListRes } = groupList?.data || {};

        let groupListDetail: any[] = [];
        if (groupListRes?.length) {
          // 获取正在授课的分组
          await Promise.all(
            groupListRes.map((item: any) => {
              return imService.chat
                .getGroupProfile({ groupID: item.groupID })
                .then((res: any) => {
                  groupListDetail.push(res.data.group);
                })
                .catch((err: any) => {
                  console.error('[checkUserIdentity] 获取群组详情失败:', err);
                });
            }),
          );
        }

        // 过滤掉 platformHost 与当前域名不一致的群组
        groupListDetail = groupListDetail.filter((group) => ClassUtil.isPlatformMatch(group));

        // 录播课（线上课程）不自动进入课堂
        groupListDetail = groupListDetail.filter((group) => !ClassUtil.isOnlineCourseClass(group));

        // 页面加载时校验：如果存在待处理课堂，检查其群组是否仍在列表中、host 是否匹配
        const layoutStore = useLayoutStore();
        const pendingInfo = layoutStore.pendingClassInfo;
        if (pendingInfo?.groupID) {
          const stillActive = groupListRes?.some((g: any) => g.groupID === pendingInfo.groupID);
          if (!stillActive || !ClassUtil.isPlatformMatch(pendingInfo)) {
            layoutStore.pendingClassInfo = null;
          }
        }

        // 已有悬浮按钮（用户曾取消激活），不重复弹窗也不自动进课堂
        if (layoutStore.pendingClassInfo) {
          return;
        }

        // 有正在授课的课堂时，才检查学生激活状态（传入第一个课堂信息用于册次比较）
        // 确保等级数据已加载，否则 activatedGradeTitles 为空会导致误判未激活
        if (groupListDetail.length > 0) {
          const departmentStore = useDepartmentStore();
          if (departmentStore.courseFileList.length === 0) {
            await departmentStore.getCourseFileList();
          }
          if (checkStudentActivation(groupListDetail[0], true)) {
            return;
          }
        }
        if (groupListDetail.length > 1) {
          // 有多个正在授课的分组，需要用户手动选择
          const layoutStore = useLayoutStore();
          const imStore = useImStore();

          // 显隐控制在 layoutStore
          layoutStore.setSelectEnterClassDialogVisible(true);
          // 业务数据存放在 imStore
          imStore.setSelectEnterClassDialogData(groupListDetail);
        } else if (groupListDetail.length === 1) {
          // 有一个正在授课的分组，自动进入课堂
          // 线上课程不触发进入课堂逻辑
          if (!ClassUtil.isOnlineCourseClass(groupListDetail[0])) {
            ClassUtil.enterClassByGroupInfo(groupListDetail[0]);
          }
        }
      } else {
        console.error('[checkUserIdentity] IM服务异常');
      }
    }
  } finally {
    isCheckingIdentity = false;
  }
}

/**
 * 智能下载工具函数（优化版）
 * @param filePath 文件完整路径
 * @param customFileName 可选：下载后的文件名
 */
async function smartDownload(filePath: string, customFileName?: string) {
  // 1. 校验路径是否存在
  if (!filePath || typeof filePath !== 'string') {
    console.warn('下载失败：文件路径无效');
    // 这里可以替换为 UI 组件提示，如：message.warning('文件路径不存在')
    return;
  }

  // 2. 提取并校验扩展名
  // 移除查询参数和哈希，确保拿到纯净的后缀
  const cleanPath = filePath.split('?')?.[0]?.split('#')?.[0];
  const ext = cleanPath?.split('.').pop()?.toLowerCase() || '';

  if (!ext) {
    console.warn('下载失败：无法识别文件格式');
    return;
  }

  // 3. 确定最终保存的文件名
  // 如果路径中也解析不到文件名，则给定默认值
  const pathFileName = cleanPath?.split('/').pop();
  const finalFileName = customFileName || pathFileName || `file_${Date.now()}.${ext}`;

  // 4. 利用枚举类判定大类
  const category = CompleteFileChecker.getFileBigCategory(ext);

  // 5. 定义需要使用 Blob 强制下载的类型（浏览器易直接打开的类型）
  const forceBlobCategories = ['image', 'video', 'audio', 'pdf'];

  if (forceBlobCategories.includes(category)) {
    try {
      const response = await fetch(filePath);

      // 检查 HTTP 响应状态（如 404, 500 等）
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();

      // 校验 Blob 内容是否为空
      if (blob.size === 0) {
        throw new Error('文件内容为空');
      }

      const blobUrl = window.URL.createObjectURL(blob);
      triggerDownload(blobUrl, finalFileName);

      // 延迟释放，确保下载动作已触发
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
    } catch (error) {
      // 捕获跨域 (CORS) 或 网络错误
      console.error('Blob下载拦截，尝试降级普通下载:', error);
      // 即使 Blob 失败，也要尝试最后一次普通下载
      triggerDownload(filePath, finalFileName);
    }
  } else {
    // Office 文档或未知格式，直接 a 链接下载
    triggerDownload(filePath, finalFileName);
  }
}

/**
 * 内部封装：底层的 a 标签触发器
 */
function triggerDownload(url: string, fileName: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;

  // 解决跨域情况下 download 属性失效的问题，强制新开窗口
  link.target = '_blank';
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export {
  getSysResourceType,
  getUploadConfig,
  formatSize,
  removeFieldsRecursive,
  getFileCover,
  copyTextToClipboard,
  asyncPriority,
  getFileViewUrl,
  checkUserIdentity,
  smartDownload,
};
