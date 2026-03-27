import Cover55 from '@/assets/images/course/课程封面.svg';
import Cover66 from '@/assets/images/course/学科工具.svg';
import Cover00 from '@/assets/images/course/练习题.svg';
import Cover11 from '@/assets/images/course/PPT.svg';

/**
 * 系统资源类型映射
 */
const SYS_RESOURCE_TYPE = {
  '55': {
    name: '编创课件',
    cover: Cover55,
  },
  '00': {
    name: '练习',
    cover: Cover00,
  },
  '66': {
    name: '学科工具',
    cover: Cover66,
  },
  '11': {
    name: 'office',
    cover: Cover11,
  },
  '22': {
    name: 'PDF',
    cover: '',
  },
  '44': {
    name: '图片',
    cover: '',
  },
  '100': {
    name: '音频',
    cover: '',
  },
  '33': {
    name: '视频',
    cover: '',
  },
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

/**
 * 非iframe资源类型
 */
const NON_IFRAME_RESOURCE_TYPE = ['44', '100', '33'];

export { SYS_RESOURCE_TYPE, SysResourceType, CUSTOM_RESOURCE_TYPE, NON_IFRAME_RESOURCE_TYPE };
