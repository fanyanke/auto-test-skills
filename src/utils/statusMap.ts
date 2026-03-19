/**
 * 系统资源类型映射
 */
const SYS_RESOURCE_TYPE = {
  '55': '编创课件',
  '00': '练习',
  '66': '学科工具',
  '11': 'office',
  '22': 'PDF',
  '44': '图片',
  '100': '音频',
  '33': '视频',
};

/**
 * 系统资源类型枚举
 */
enum SysResourceType {
  BC = '55',
  EXERCISE = '00',
  SUBJECT_TOOL = '66',
  OFFICE = '11',
  PDF = '22',
  IMAGE = '44',
  AUDIO = '100',
  VIDEO = '33',
}

/**
 * 自定义资源类型映射
 */
const CUSTOM_RESOURCE_TYPE = {
  office: '11',
  pdf: '22',
  image: '44',
  audio: '100',
  video: '33',
};

export { SYS_RESOURCE_TYPE, SysResourceType, CUSTOM_RESOURCE_TYPE };
