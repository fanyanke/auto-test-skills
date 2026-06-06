import Cover55 from '@/assets/images/course/资源.svg';
import Cover66 from '@/assets/images/course/学科工具.svg';
import Cover00 from '@/assets/images/course/练习.svg';
import Cover11 from '@/assets/images/course/PPT.svg';
import Cover22 from '@/assets/images/course/pdf.svg';
import Cover33 from '@/assets/images/course/视频.svg';
import Cover44 from '@/assets/images/course/图片.svg';
import Cover100 from '@/assets/images/course/音频.svg';
import Cover55Small from '@/assets/images/course/small-资源.svg';
import Cover66Small from '@/assets/images/course/small-学科工具.svg';
import Cover00Small from '@/assets/images/course/small-练习.svg';
import CoverResourceSmall from '@/assets/images/course/small-资源.svg';
import CoverTeach00 from '@/assets/images/home/课程封面.png';

import ScoreVeryGood from '@/assets/images/course/优.svg';
import ScoreGood from '@/assets/images/course/良.svg';
import ScoreMedium from '@/assets/images/course/中.svg';
import ScoreUnSubmit from '@/assets/images/course/未提交.svg';

import ClassUnassigned from '@/assets/images/course/未分班.svg';
import ClassInProgress from '@/assets/images/course/进行中.svg';
import ClassNotStarted from '@/assets/images/course/未开始.svg';
import ClassCompleted from '@/assets/images/course/已完结.svg';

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
    cover: Cover22,
  },
  '44': {
    name: '图片',
    cover: Cover44,
  },
  '100': {
    name: '音频',
    cover: Cover100,
  },
  '33': {
    name: '视频',
    cover: Cover33,
  },
  '77': {
    name: 'PDF',
    cover: Cover22,
  },
  '140': {
    name: '实验任务单',
    cover: Cover00,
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
  // 实验任务单
  EXPERIMENTAL_FORM = '140',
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
  '140': Cover00Small,
};

/**
 * 编创课件路径映射
 */
const BC_PATH = {
  // 备课根路径
  view: '/view/classes',
  // 授课根路径
  give: '/view/classes',
};

/**
 * 编创课件路径参数映射
 */
const BC_PATH_PARAMS = {
  // 备课参数
  view: {
    viewType: 'prepareClass',
    showRes: '1',
  },
  // 授课参数
  give: {
    viewType: 'giveClass',
    showRes: '1',
  },
};

/**
 * 班级进度背景色
 */
const CLASS_PROGRESS_BG_COLOR = {
  未分班: {
    icon: ClassUnassigned,
    bg: '#6780c2',
  },
  进行中: {
    icon: ClassInProgress,
    bg: '#022b9a',
  },
  未开始: {
    icon: ClassNotStarted,
    bg: '#4c96ff',
  },
  已完结: {
    icon: ClassCompleted,
    bg: '#bdbdbd',
  },
};

/**
 * 成绩文本与显示图片映射
 */
const SCORE_TEXT_TO_IMAGE = {
  未提交: ScoreUnSubmit,
  优: ScoreVeryGood,
  良: ScoreGood,
  中: ScoreMedium,
};

/**
 * 作业类型名称与封面映射
 */
const WORK_TYPE_NAME_TO_IMAGE = {
  // 学科工具
  0: {
    name: '学科工具',
    cover: Cover66,
    // 授课记录封面
    teachRecordCover: CoverTeach00,
  },
  // 随堂练
  1: {
    name: '页面级随堂练',
    cover: Cover00,
    teachRecordCover: CoverTeach00,
  },
  // 练习
  2: {
    name: '练习',
    cover: Cover55,
    teachRecordCover: CoverTeach00,
  },
  // 表单
  3: {
    name: '表单',
    cover: Cover55,
    teachRecordCover: CoverTeach00,
  },
};

export {
  SYS_RESOURCE_TYPE,
  SysResourceType,
  CUSTOM_RESOURCE_TYPE,
  NON_IFRAME_RESOURCE_TYPE,
  RESOURCE_TYPE_SMALL_ICON,
  BC_PATH,
  BC_PATH_PARAMS,
  CLASS_PROGRESS_BG_COLOR,
  SCORE_TEXT_TO_IMAGE,
  WORK_TYPE_NAME_TO_IMAGE,
};
