/** 关联内容类型 */
export type MarkerContentType = 'tool' | 'exercise' | 'form';

/** 互动标记点 */
export interface PseudoLiveMarker {
  /** 唯一标识 */
  id: string;
  /** 节点时间，HH:MM:SS 格式 */
  time: string;
  /** 节点时间对应的秒数，内部计算用 */
  timeSeconds: number;
  /** 节点标题 */
  title: string;
  /** 答题时长（分钟），从打点开始多久后互动结束 */
  duration: number;
  /** 关联内容类型（互斥单选） */
  contentType: MarkerContentType;
  /** 关联的完整资源数据 */
  content?: Record<string, any>;
}

/** 伪直播课程节配置 */
export interface PseudoLiveConfig {
  /** 开课开始时间 */
  startTime: string;
  /** 开课结束时间 */
  endTime: string;
  /** 上传后的视频 URL */
  videoUrl: string;
  /** 上传后的视频文件 ID */
  videoFileId: string;
  /** 视频名称 */
  videoName: string;
  /** 视频封面 URL */
  coverUrl: string;
  /** 视频总时长（秒） */
  videoDuration: number;
  /** 互动标记点列表 */
  markers: PseudoLiveMarker[];
}

/** 关联内容类型选项 */
export const MARKER_CONTENT_TYPE_OPTIONS: { label: string; value: MarkerContentType }[] = [
  { label: '学科工具', value: 'tool' },
  { label: '练习题', value: 'exercise' },
  { label: '表单', value: 'form' },
];
