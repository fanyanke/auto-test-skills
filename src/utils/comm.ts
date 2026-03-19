import { SYS_RESOURCE_TYPE } from './statusMap';

/**
 * 获取系统资源映射关系
 * @param fileType 文件类型
 */
function getSysResourceType(fileType: keyof typeof SYS_RESOURCE_TYPE | null): string {
  if (!fileType) return '未知类型';
  return SYS_RESOURCE_TYPE[fileType];
}

export { getSysResourceType };
