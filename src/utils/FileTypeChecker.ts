import { CUSTOM_RESOURCE_TYPE, SysResourceType } from '@/utils/statusMap';

export type FileExtType =
  | 'ppt'
  | 'pptx'
  | 'doc'
  | 'docx'
  | 'xls'
  | 'xlsx'
  | 'pdf'
  | 'txt'
  | 'jpg'
  | 'jpeg'
  | 'png'
  | 'gif'
  | 'webp'
  | 'bmp'
  | 'svg'
  | 'mp3'
  | 'wav'
  | 'flac'
  | 'aac'
  | 'm4a'
  | 'ogg'
  | 'mp4'
  | 'avi'
  | 'mov'
  | 'mkv'
  | 'flv'
  | 'webm';

// 定义配置接口
interface FileTypeConfig {
  exts: readonly FileExtType[];
  mimeRegex: RegExp;
}

export class CompleteFileChecker {
  // 核心分类映射（按需调整）
  private static readonly categoryMap = {
    office: ['ppt', 'pptx', 'doc', 'docx', 'xls', 'xlsx'],
    pdf: ['pdf'],
    image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'],
    audio: ['mp3', 'wav', 'flac', 'aac', 'm4a', 'ogg'],
    video: ['mp4', 'avi', 'mov', 'mkv', 'flv', 'webm'],
  };

  /**
   * 根据文件后缀获取大分类
   * @param ext 文件后缀（小写，如：pdf/ppt/pptx/png/mp3）
   * @returns 大分类：office/pdf/image/audio/video/unknown
   */
  public static getFileBigCategory(ext: string): keyof typeof CUSTOM_RESOURCE_TYPE | '' {
    // 匹配分类（忽略大小写）
    const lowerExt = ext.toLowerCase().trim();
    for (const [category, exts] of Object.entries(this.categoryMap)) {
      if (exts.includes(lowerExt)) {
        return category as keyof typeof CUSTOM_RESOURCE_TYPE;
      }
    }

    return '';
  }

  // 核心配置：类型安全的映射表
  private static readonly TYPE_MAP: Record<string, FileTypeConfig> = {
    // 文档子类
    ppt: {
      exts: ['ppt', 'pptx'],
      mimeRegex: /application\/vnd\.(ms-powerpoint|openxmlformats-officedocument\.presentationml)/i,
    },
    word: {
      exts: ['doc', 'docx'],
      mimeRegex: /application\/vnd\.(ms-word|openxmlformats-officedocument\.wordprocessingml)/i,
    },
    excel: {
      exts: ['xls', 'xlsx'],
      mimeRegex: /application\/vnd\.(ms-excel|openxmlformats-officedocument\.spreadsheetml)/i,
    },
    pdf: { exts: ['pdf'], mimeRegex: /application\/pdf/i },
    // 大类
    document: {
      exts: ['ppt', 'pptx', 'doc', 'docx', 'xls', 'xlsx', 'pdf', 'txt'],
      mimeRegex:
        /(application\/vnd\.(ms-(powerpoint|word|excel)|openxmlformats-officedocument\.(presentationml|wordprocessingml|spreadsheetml))|application\/pdf|text\/plain)/i,
    },
    image: {
      exts: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'],
      mimeRegex: /image\/(jpeg|png|gif|webp|bmp|svg\+xml)/i,
    },
    audio: {
      exts: ['mp3', 'wav', 'flac', 'aac', 'm4a', 'ogg'],
      mimeRegex: /audio\/(mpeg|wav|flac|aac|m4a|ogg)/i,
    },
    video: {
      exts: ['mp4', 'avi', 'mov', 'mkv', 'flv', 'webm'],
      mimeRegex: /video\/(mp4|x-msvideo|quicktime|x-matroska|flv|webm)/i,
    },
  };

  // 所有支持的检测类型
  public static readonly SUPPORTED_TYPES = [
    'ppt',
    'word',
    'excel',
    'pdf',
    'document',
    'image',
    'audio',
    'video',
  ] as const;

  // 所有支持的文件类型大类
  private static readonly MAIN_TYPES = ['document', 'image', 'audio', 'video'] as const;

  /**
   * 标准化处理
   * @param str 待处理的字符串
   */
  private static normalize(str: string): string {
    return str.trim().toLowerCase().replace(/\s+/g, '');
  }

  /**
   * 提取文件扩展名（带类型校验）
   * @param fileName 文件名
   */
  private static getFileExt(fileName: string): FileExtType | '' {
    if (!fileName) return '';
    const ext = fileName.split('.').pop() || '';
    const normalizedExt = this.normalize(ext);

    // 类型守卫：确保是合法扩展名
    if (
      this.SUPPORTED_TYPES.flatMap((type) => this.TYPE_MAP[type]?.exts).includes(
        normalizedExt as FileExtType,
      )
    ) {
      return normalizedExt as FileExtType;
    }
    return '';
  }

  /**
   * 解析文件信息
   * @param file 文件对象或文件名
   */
  private static parseFileInfo(file: File | string) {
    let mimeType = '';
    let fileName = '';

    if (file instanceof File) {
      mimeType = this.normalize(file.type);
      fileName = file.name;
    } else if (typeof file === 'string') {
      if (file.includes('/')) {
        mimeType = this.normalize(file);
      } else {
        fileName = file;
      }
    }

    const ext = this.getFileExt(fileName);
    return { mimeType, fileName, ext };
  }

  // ===================== 核心方法1：检测单一类型 =====================
  public static isFileType(
    file: File | string,
    targetType: (typeof CompleteFileChecker.SUPPORTED_TYPES)[number],
  ): boolean {
    if (!this.SUPPORTED_TYPES.includes(targetType)) {
      console.warn(`不支持的检测类型：${targetType}`);
      return false;
    }

    const { mimeType, ext } = this.parseFileInfo(file);
    const typeConfig = this.TYPE_MAP[targetType];
    if (!typeConfig) return false;

    const isExtMatch = !!ext && typeConfig.exts.includes(ext);
    const isMimeMatch = !!mimeType && typeConfig.mimeRegex.test(mimeType);

    return isExtMatch || isMimeMatch;
  }

  // ===================== 核心方法2：检测是否为任意支持类型 =====================
  public static isSupportedFileType(file: File | string): boolean {
    const { mimeType, ext } = this.parseFileInfo(file);

    for (const mainType of this.MAIN_TYPES) {
      const config = this.TYPE_MAP[mainType];
      if (!config) continue;

      const isExtMatch = !!ext && config.exts.includes(ext);
      const isMimeMatch = !!mimeType && config.mimeRegex.test(mimeType);

      if (isExtMatch || isMimeMatch) return true;
    }

    return false;
  }

  // ===================== 核心方法3：获取文件具体类型 =====================
  public static getFileType(file: File | string): string {
    const { mimeType, ext } = this.parseFileInfo(file);

    // 优先通过扩展名判断
    if (ext) {
      if (this.TYPE_MAP.ppt?.exts.includes(ext)) return ext;
      if (this.TYPE_MAP.word?.exts.includes(ext)) return ext;
      if (this.TYPE_MAP.excel?.exts.includes(ext)) return ext;
      if (this.TYPE_MAP.pdf?.exts.includes(ext)) return ext;
      if (this.TYPE_MAP.image?.exts.includes(ext)) return ext;
      if (this.TYPE_MAP.audio?.exts.includes(ext)) return ext;
      if (this.TYPE_MAP.video?.exts.includes(ext)) return ext;
    }

    // 扩展名无法判断时，通过 MIME Type 匹配
    if (mimeType) {
      if (this.TYPE_MAP.ppt?.mimeRegex.test(mimeType))
        return mimeType.includes('presentationml') ? 'pptx' : 'ppt';
      if (this.TYPE_MAP.word?.mimeRegex.test(mimeType))
        return mimeType.includes('wordprocessingml') ? 'docx' : 'doc';
      if (this.TYPE_MAP.excel?.mimeRegex.test(mimeType))
        return mimeType.includes('spreadsheetml') ? 'xlsx' : 'xls';
      if (this.TYPE_MAP.pdf?.mimeRegex.test(mimeType)) return 'pdf';
      if (this.TYPE_MAP.image?.mimeRegex.test(mimeType)) {
        const imageType = mimeType.split('/')[1] || '';
        return imageType.replace('svg+xml', 'svg');
      }
      if (this.TYPE_MAP.audio?.mimeRegex.test(mimeType)) {
        return mimeType.split('/')[1] || '';
      }
      if (this.TYPE_MAP.video?.mimeRegex.test(mimeType)) {
        const subType = mimeType.split('/')[1] || '';
        return subType
          .replace('x-msvideo', 'avi')
          .replace('quicktime', 'mov')
          .replace('x-matroska', 'mkv');
      }
    }

    return '';
  }

  /**
   * 根据传入的文件类型返回支持上传的文件后缀
   * @param type 文件类型，如果为空代表所有支持的类型、否则返回指定类型
   * @param format 返回格式，array为数组，accept为accept字符串
   */
  public static getFileExts(
    type: keyof typeof this.categoryMap | '',
    format: 'array' | 'accept' = 'accept',
  ): string[] | string {
    let result;
    if (!type) {
      if (format === 'array') {
        result = Object.values(this.categoryMap).flat();
      } else {
        // 如果是字符串，需要转换为.ext,.ext...的格式
        result = Object.values(this.categoryMap)
          .flat()
          .map((ext) => `.${ext}`)
          .join(',');
      }
    } else {
      if (format === 'array') {
        result = this.categoryMap[type];
      } else {
        result = this.categoryMap[type].map((ext) => `.${ext}`).join(',');
      }
    }
    return result;
  }

  /**
   * 根据传入的文件路径，检测是否为音频、视频、图片
   * @param fileType 文件类型（key of SYS_RESOURCE_TYPE）
   * @param filePath 文件路径
   * @returns { yes: boolean, type: 具体文件类型 } - yes表示是否为支持的媒体类型，type返回具体的分类（audio/video/image）或空字符串
   */
  public static getFileCategory(
    fileType: string,
    filePath: string,
  ): { yes: boolean; type: string; ext: string } {
    if (!fileType) {
      return { yes: false, type: '', ext: '' };
    }

    // 提取文件扩展名，先移除查询参数和哈希
    let cleanPath = filePath.split('?')?.[0]?.split('#')?.[0];
    const ext = cleanPath?.split('.').pop()?.toLowerCase() || '';

    // 根据 statusMap 中的 SysResourceType 来判断
    if (fileType === SysResourceType.AUDIO) {
      return { yes: true, type: 'audio', ext };
    }

    if (fileType === SysResourceType.VIDEO) {
      return { yes: true, type: 'video', ext };
    }

    if (fileType === SysResourceType.IMAGE) {
      return { yes: true, type: 'image', ext };
    }

    return { yes: false, type: '', ext };
  }

  /**
   * 判断资源是否为 PPT 文件
   * @param resource 资源对象，包含 fileType 和 fileUrl/title
   * @returns 是否为 PPT 文件
   */
  public static isPPTFile(resource: any): boolean {
    if (!resource) return false;
    // 必须是 OFFICE 类型
    if (resource.fileType !== SysResourceType.OFFICE) return false;
    // 检查文件扩展名是否为 ppt 或 pptx
    const fileName = resource.fileUrl || resource.title || '';
    const ext = fileName.split('.').pop()?.toLowerCase();
    return ext === 'ppt' || ext === 'pptx';
  }
}
