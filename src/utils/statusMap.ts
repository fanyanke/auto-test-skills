import Cover55 from '@/assets/images/course/资源.svg';
import Cover66 from '@/assets/images/course/学科工具.svg';
import Cover00 from '@/assets/images/course/练习.svg';
import Cover11 from '@/assets/images/course/PPT.svg';
import Cover55Small from '@/assets/images/course/small-资源.svg';
import Cover66Small from '@/assets/images/course/small-学科工具.svg';
import Cover00Small from '@/assets/images/course/small-练习.svg';
import CoverResourceSmall from '@/assets/images/course/small-资源.svg';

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

/**
 * 资源类型小图标
 */
const RESOURCE_TYPE_SMALL_ICON = {
  '55': Cover55Small,
  '00': Cover00Small,
  '66': Cover66Small,
  '11': CoverResourceSmall,
  '22': CoverResourceSmall,
  '44': CoverResourceSmall,
  '100': CoverResourceSmall,
  '33': CoverResourceSmall,
};

export {
  SYS_RESOURCE_TYPE,
  SysResourceType,
  CUSTOM_RESOURCE_TYPE,
  NON_IFRAME_RESOURCE_TYPE,
  RESOURCE_TYPE_SMALL_ICON,
};
