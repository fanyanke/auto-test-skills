import { ref, computed } from 'vue';
import { uniqueId } from 'lodash-es';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import type {
  PseudoLiveMarker,
  PseudoLiveConfig,
  MarkerContentType,
} from '@/types/modules/course/pseudoLive';

dayjs.extend(duration);

/**
 * 伪直播互动标记点管理 Composable
 * 封装 HH:MM:SS 时间转换、Marker CRUD、视频跳转控制
 *
 * @param config - 伪直播配置 ref，直接修改其 markers 数组
 * @param videoRef - 视频元素 ref，用于播放跳转
 * @param videoDuration - 视频时长（秒），用于限制节点时间
 */
export function usePseudoLiveMarker(
  config: Ref<PseudoLiveConfig>,
  videoRef: Ref<HTMLVideoElement | null>,
  videoDuration: Ref<number>,
) {
  /** 当前正在编辑的标记点（null 表示新建模式、有值表示编辑模式） */
  const editingMarker = ref<PseudoLiveMarker | null>(null);

  /** 配置卡片是否显示 */
  const showConfigCard = ref(false);

  /** 新建标记的临时表单数据 */
  const formData = ref({
    time: '00:00:00',
    title: '',
    duration: 1,
    contentType: 'tool' as MarkerContentType,
    content: undefined as Record<string, any> | undefined,
  });

  /** 是否处于编辑已有标记模式 */
  const isEditing = computed(() => !!editingMarker.value);

  /**
   * HH:MM:SS 格式转为总秒数
   */
  function timeToSeconds(time: string): number {
    const [h, m, s] = time.split(':').map(Number);
    return dayjs.duration({ hours: h || 0, minutes: m || 0, seconds: s || 0 }).asSeconds();
  }

  /**
   * 总秒数转为 HH:MM:SS 格式
   */
  function secondsToTime(totalSeconds: number): string {
    return dayjs.duration(totalSeconds, 'seconds').format('HH:mm:ss');
  }

  /**
   * 视频跳转到指定秒数
   * @param seconds 目标秒数
   * @param autoPlay 是否自动播放，默认 true
   */
  function seekTo(seconds: number, autoPlay = true) {
    if (!videoRef.value) return;
    videoRef.value.currentTime = seconds;
    if (autoPlay) {
      videoRef.value.play();
      return;
    }
    // 如果没有自动播放，需要 pause
    videoRef.value.pause();
  }

  /**
   * 打开新建标记配置卡片
   * @param currentTimeSeconds - 当前视频播放时间（秒），用于初始化节点时间
   * @returns 如果当前时间已存在节点则返回 false，否则返回 true
   */
  function openNewMarker(currentTimeSeconds?: number): boolean {
    // 如果传入了当前视频播放时间且不为 0，检查该时间点是否已存在节点
    if (currentTimeSeconds !== undefined && currentTimeSeconds > 0) {
      const isDuplicate = config.value.markers.some(
        (m) => m.timeSeconds === currentTimeSeconds,
      );
      if (isDuplicate) {
        ElMessage.warning('当前时间节点已存在节点，请选择其他时间');
        return false;
      }
    }

    editingMarker.value = null;
    // 如果传入了当前视频播放时间，使用该时间作为节点时间
    const initialTime = currentTimeSeconds !== undefined ? secondsToTime(currentTimeSeconds) : '00:00:00';
    formData.value = {
      time: initialTime,
      title: '',
      duration: 1,
      contentType: 'tool',
      content: undefined,
    };
    showConfigCard.value = true;
    return true;
  }

  /**
   * 打开编辑标记配置卡片，回填已有数据
   */
  function openEditMarker(marker: PseudoLiveMarker) {
    editingMarker.value = marker;
    formData.value = {
      time: marker.time,
      title: marker.title,
      duration: marker.duration,
      contentType: marker.contentType,
      content: marker.content,
    };
    showConfigCard.value = true;
  }

  /**
   * 设置关联内容（由外部系统资源选择弹窗回调触发）
   */
  function setContent(resource: Record<string, any>) {
    formData.value.content = resource;
  }

  /**
   * 确认保存标记（新建或更新）
   * @returns 校验不通过返回 false，保存成功返回 true
   */
  function confirmMarker(): boolean {
    if (!formData.value.time || !/^\d{2}:\d{2}:\d{2}$/.test(formData.value.time) || timeToSeconds(formData.value.time) < 0) {
      ElMessage.warning('请设置节点时间');
      return false;
    }
    if (!formData.value.title.trim()) {
      ElMessage.warning('请输入节点标题');
      return false;
    }
    if (!formData.value.content) {
      ElMessage.warning('请选择关联内容');
      return false;
    }
    if (!formData.value.duration || formData.value.duration <= 0) {
      ElMessage.warning('请设置有效的答题时长');
      return false;
    }

    const timeSeconds = timeToSeconds(formData.value.time);

    // 检查时间点是否重复（编辑模式排除自身）
    const isDuplicate = config.value.markers.some(
      (m) => m.timeSeconds === timeSeconds && m.id !== editingMarker.value?.id,
    );
    if (isDuplicate) {
      ElMessage.warning('已存在相同时间点的节点');
      return false;
    }

    // 检查节点时间是否超过视频时长
    if (videoDuration.value > 0 && timeSeconds > videoDuration.value) {
      ElMessage.warning('节点时间不能超过视频时长');
      return false;
    }
    const marker: PseudoLiveMarker = {
      id: editingMarker.value?.id || uniqueId('marker-'),
      time: formData.value.time,
      timeSeconds,
      title: formData.value.title,
      duration: formData.value.duration,
      contentType: formData.value.contentType,
      content: formData.value.content,
    };

    if (editingMarker.value) {
      // 编辑模式：替换原有标记
      const idx = config.value.markers.findIndex((m) => m.id === editingMarker.value!.id);
      if (idx !== -1) {
        config.value.markers[idx] = marker;
      }
    } else {
      // 新建模式：追加并按时间排序
      config.value.markers.push(marker);
      config.value.markers.sort((a, b) => a.timeSeconds - b.timeSeconds);
    }

    // 视频跳转到打点位置，不自动播放
    seekTo(timeSeconds, false);
    showConfigCard.value = false;
    return true;
  }

  /**
   * 取消配置，关闭卡片
   */
  function cancelMarker() {
    showConfigCard.value = false;
    editingMarker.value = null;
  }

  /**
   * 删除标记点
   */
  function deleteMarker(marker: PseudoLiveMarker) {
    config.value.markers = config.value.markers.filter((m) => m.id !== marker.id);
    if (editingMarker.value?.id === marker.id) {
      cancelMarker();
    }
  }

  /**
   * 点击互动列表项：视频跳转到打点位置播放
   */
  function playMarker(marker: PseudoLiveMarker) {
    seekTo(marker.timeSeconds);
  }

  return {
    /** 配置卡片显隐 */
    showConfigCard,
    /** 是否编辑模式 */
    isEditing,
    /** 临时表单数据 */
    formData,
    /** 视频跳转并播放 */
    seekTo,
    /** 打开新建标记卡片 */
    openNewMarker,
    /** 打开编辑标记卡片 */
    openEditMarker,
    /** 设置关联内容 */
    setContent,
    /** 确认保存 */
    confirmMarker,
    /** 取消配置 */
    cancelMarker,
    /** 删除标记 */
    deleteMarker,
    /** 播放标记位置 */
    playMarker,
    /** 时间格式转换 */
    timeToSeconds,
    secondsToTime,
  };
}
