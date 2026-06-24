import { ElMessage } from 'element-plus';
import UrlUtil from '@/utils/UrlUtil';
import { StorageConst, ErrorMsgEnum, CourseReviewConst } from '@/utils/Const';
import { isTeacher, isStudent } from './storage';
import { enterClazzTrackingService } from '@/api/modules/tracking';
import { useCourseStore } from '@/stores';

/**
 * 课堂跳转参数接口
 *
 * 描述跳转到课堂/备课页面时所需的所有可选参数。
 * 字段均为可选，由调用方按需传入。
 */
export interface IClassOption {
  /** 课堂 id（数据库主键） */
  clazzId?: string;
  /** 课堂号（用于加入课堂的房间号） */
  classNumber?: string;
  /** 平台业务目录 id */
  dirId?: string;
  /** 教材（应用）id */
  appId?: string;
  /** 教材章节目录 id */
  catalogId?: string;
  /** 附件（PPT）文件 id，有值时跳转 PPT 模式 */
  fileId?: string;
  /** 附件（PPT）文件访问地址 */
  fileUrl?: string;
  /**
   * 课堂查看方式
   * @see ClassStatusEnum
   */
  viewType?: string;
  /**
   * 教材目录弹窗中是否显示【资源】栏
   * - `'1'`：显示
   * - `'0'`：不显示
   * @default '1'
   */
  showRes?: string;
  /** 是否为录播课 */
  isOnlineCourse?: boolean;
}

// ─────────────────────────────────────────────
// 枚举：URL / 业务字段 Key
// ─────────────────────────────────────────────

/**
 * 课堂相关字段的 key 枚举
 *
 * 统一管理所有字段名，避免在多处使用魔法字符串，
 * 修改字段名时只需在此处变更一次。
 */
export enum ClassOptionKey {
  /** 业务数据中课堂详情对象的字段名（introduction） */
  CLASS_INFO = 'introduction',
  /** 业务数据中课堂房间号的字段名（groupID） */
  GROUP_ID = 'groupID',

  /** URL / 对象中课堂 id 的字段名 */
  CLASS_ID = 'clazzId',
  /** URL / 对象中课堂号的字段名 */
  CLASS_NUMBER = 'classNumber',
  /** URL / 对象中业务目录 id 的字段名 */
  DIR_ID = 'dirId',
  /** URL / 对象中教材 id 的字段名 */
  APP_ID = 'appId',
  /** URL / 对象中教材章节目录 id 的字段名 */
  CATALOG_ID = 'catalogId',
  /** URL / 对象中附件 id 的字段名 */
  FILE_ID = 'fileId',
  /** URL / 对象中附件访问地址的字段名 */
  FILE_URL = 'fileUrl',
  /** URL / 对象中课堂状态的字段名 */
  VIEW_TYPE = 'viewType',
  /** URL / 对象中资源栏显示标志的字段名 */
  SHOW_RES = 'showRes',

  /** 是否为录播课 */
  IS_ONLINE_COURSE = 'isOnlineCourse',
}

/**
 * 课堂状态枚举
 *
 * 用于区分当前用户是在「上课」还是「备课」状态，
 * 对应 URL 参数 `viewType` 的可选值。
 */
export enum ClassStatusEnum {
  /** 上课模式 */
  GIVE_CLASS = 'giveClass',
  /** 备课（预览）模式 */
  PREPARE_CLASS = 'prepareClass',
}

/**
 * BC（编创课件）资源字段接口
 *
 * 描述 BC 类型资源在数据库中的关键字段，
 * 供 {@link ClassUtil.getBCViewUrl} 生成访问 URL 时使用。
 */
export interface IBCResource {
  /** 教材（应用）id，必填 */
  appId?: string;
  /** 教材章节目录 id */
  catalogId?: string;
  /** 平台业务目录 id（备课 / 授课模式时追加到 URL） */
  dirId?: string;

  /** 是否为录播课 */
  isOnlineCourse?: boolean;
}

// ─────────────────────────────────────────────
// 需要序列化到 URL 的字段列表（不含 showRes，它有默认值逻辑）
// ─────────────────────────────────────────────

/**
 * 参与 URL 序列化的普通字段集合
 *
 * 这些字段有值时才会被追加到 URL query string；
 * 若后续新增字段，只需在此数组末尾添加即可，
 * 无需再为每个字段单独编写 `if (value) params.set(...)` 逻辑。
 */
const URL_PARAM_KEYS = [
  ClassOptionKey.CLASS_ID,
  ClassOptionKey.CLASS_NUMBER,
  ClassOptionKey.DIR_ID,
  ClassOptionKey.APP_ID,
  ClassOptionKey.CATALOG_ID,
  ClassOptionKey.FILE_ID,
  ClassOptionKey.FILE_URL,
  ClassOptionKey.VIEW_TYPE,
] as const;

// ─────────────────────────────────────────────
// ClassOption 数据类
// ─────────────────────────────────────────────

/**
 * 课堂跳转参数数据类
 *
 * 实现 {@link IClassOption} 接口，利用 TypeScript 构造函数参数属性
 * 声明（`public xxx?`）自动完成属性定义与赋值，避免重复书写字段。
 *
 * 参数顺序与接口定义保持一致，降低调用时传参出错的概率。
 */
export class ClassOption implements IClassOption {
  constructor(
    /** 课堂 id */
    public clazzId?: string,
    /** 课堂号 */
    public classNumber?: string,
    /** 平台业务目录 id */
    public dirId?: string,
    /** 教材 id */
    public appId?: string,
    /** 教材章节目录 id */
    public catalogId?: string,
    /** 附件文件 id */
    public fileId?: string,
    /** 附件访问地址 */
    public fileUrl?: string,
    /** 课堂查看方式 */
    public viewType?: string,
    /** 资源栏显示标志 */
    public showRes?: string,
    /** 是否为录播课 */
    public isOnlineCourse?: boolean,
  ) {}

  /**
   * 将课堂参数序列化为 URL query string
   *
   * - 只有有值的字段才会被加入 query string（`undefined` / 空字符串跳过）。
   * - `showRes` 字段有默认值 `'1'`，即默认显示【资源】栏；
   *   这里**不修改传入对象**，而是用局部变量处理，避免产生副作用。
   *
   * @param options - 课堂参数对象（实现 {@link IClassOption} 的任意对象）
   * @returns 序列化后的 query string，例如 `"clazzId=1&appId=2&showRes=1"`
   */
  static getUrlParams(options: IClassOption): string {
    const params = new URLSearchParams();

    // 遍历普通字段：有值才加入，避免携带无意义的空参数
    URL_PARAM_KEYS.forEach((key) => {
      const val = options[key];
      if (val) params.set(key, val);
    });

    // 如果是dev环境的话，额外添加isAiStudy=1
    if (import.meta.env.DEV) {
      params.set('isAiStudy', '1');
    }

    // showRes 单独处理：教师端默认需要看到【资源】功能，故缺省为 '1'
    // 注意：不直接修改 options 对象（避免副作用），使用 ?? 取默认值
    const showRes = options[ClassOptionKey.SHOW_RES] ?? '1';
    params.set(ClassOptionKey.SHOW_RES, showRes);

    return params.toString();
  }
}

// ─────────────────────────────────────────────
// ClassUtil 工具类
// ─────────────────────────────────────────────

/**
 * 课堂跳转工具类
 *
 * 提供从业务数据中提取课堂参数、构造跳转 URL、
 * 执行页面跳转以及从当前 URL 读取课堂参数等静态工具方法。
 */
export class ClassUtil {
  // ── 私有工具方法 ──────────────────────────────

  /**
   * 从当前页面 URL 中读取指定课堂参数值
   *
   * 提取为私有方法，供 {@link getClassId} / {@link getClassNumber}
   * 等公开方法复用，避免重复的 `UrlUtil.getUrlParamVal(...) || ''` 写法。
   *
   * @param key - 要读取的 URL 参数 key
   * @returns 参数值字符串，若不存在则返回空字符串
   */
  private static getUrlParam(key: ClassOptionKey): string {
    return UrlUtil.getUrlParamVal(key) || '';
  }

  // ── 公开方法 ──────────────────────────────────

  /**
   * 从业务数据中构造 {@link ClassOption} 对象
   *
   * @param classNumber - 课堂号（来自业务数据的 `groupID` 字段）
   * @param classInfo   - 业务课堂详情对象（来自业务数据的 `introduction` 字段）
   * @param viewType    - 课堂查看方式，参见 {@link ClassStatusEnum}
   * @returns 构造好的 {@link ClassOption} 实例
   */
  static getClassOption(classNumber: string, classInfo: any, viewType?: string): ClassOption {
    return new ClassOption(
      classInfo[ClassOptionKey.CLASS_ID],
      classNumber,
      classInfo[ClassOptionKey.DIR_ID],
      classInfo[ClassOptionKey.APP_ID],
      classInfo[ClassOptionKey.CATALOG_ID],
      classInfo[ClassOptionKey.FILE_ID],
      classInfo[ClassOptionKey.FILE_URL],
      viewType,
      undefined,
      classInfo[ClassOptionKey.IS_ONLINE_COURSE],
    );
  }

  /**
   * 根据平台业务数据跳转到课堂 / 备课页面
   *
   * 业务数据格式示例：
   * ```json
   * { "groupID": "xxx", "introduction": { "clazzId": "1", "appId": "2", ... } }
   * ```
   *
   * 校验规则（开发阶段保护，防止误用）：
   * - `bizData` 或其 `introduction` 字段为空时，弹出错误提示并中止。
   * - `classInfo` 中既无 `appId` 也无 `fileId` 时，无法确定跳转目标，静默跳过。
   *
   * @param bizData  - 平台业务数据对象
   * @param viewType - 课堂查看方式，参见 {@link ClassStatusEnum}
   * @param message  - 跳转前的成功提示文案，默认为「页面跳转中，请稍后...」
   * @param path     - 自定义基础路径，默认为 `/view`
   */
  static gotoClassByBizData(
    bizData: any,
    viewType?: string,
    message?: string,
    path?: string,
  ): void {
    // 校验必要字段，此分支属于开发人员误用场景，非正常业务流程
    if (!bizData || !bizData[ClassOptionKey.CLASS_INFO]) {
      ElMessage.error('业务参数不能为空');
      return;
    }

    const classNumber: string = bizData[ClassOptionKey.GROUP_ID];
    const classInfo: any = bizData[ClassOptionKey.CLASS_INFO];

    // appId 或 fileId 至少有一个才能确定跳转目标
    if (!classInfo || (!classInfo[ClassOptionKey.APP_ID] && !classInfo[ClassOptionKey.FILE_ID])) {
      return;
    }

    // 先展示跳转提示，再通过 setTimeout(0) 将实际跳转推迟到下一个宏任务，
    // 确保 ElMessage 有时间完成渲染后再触发页面离开。
    // 使用 0ms 而非硬编码 100ms，语义更明确，且不依赖具体时间假设。
    ElMessage.success(message || '页面跳转中，请稍后...');
    setTimeout(() => {
      this.gotoClass(this.getClassOption(classNumber, classInfo, viewType), path);
    }, 0);
  }

  /**
   * 执行跳转到课堂 / 备课页面
   *
   * 跳转逻辑：
   * 1. 将当前页面地址存入 `sessionStorage`，供课堂结束后回跳使用。
   * 2. 根据 `fileId` 是否存在决定跳转子路径（`/ppt` 或 `/classes`）。
   * 3. 拼接完整 URL 后直接替换当前页面地址。
   *
   * @param classOption - 课堂参数对象
   * @param path        - 自定义基础路径，默认为 `/view`
   * @param isOnlineCourse - 是否为录播课
   */
  static gotoClass(classOption: IClassOption, path?: string, isOnlineCourse?: boolean): void {
    // 记录当前页面地址，下课 / 关闭备课后平台可据此执行回跳
    sessionStorage.setItem(StorageConst.XK_REDIRECT_URL_KEY, location.href);

    // 有 fileId 说明是 PPT 附件模式，跳 /ppt；否则跳普通课堂 /classes
    const basePath = path ? path : '/view';
    const subPath = classOption[ClassOptionKey.FILE_ID] ? '/ppt' : '/classes';

    // 构造查询参数
    const queryParams = ClassOption.getUrlParams(classOption);
    // 录播课需要添加 live=1 参数
    const liveParam = isOnlineCourse ? '&live=1' : '';

    location.href = `${location.origin}${basePath}${subPath}?${queryParams}${liveParam}`;
  }

  /**
   * 从当前页面 URL 中读取课堂 id（`clazzId`）
   *
   * @returns 课堂 id 字符串，若 URL 中不存在则返回空字符串
   */
  static getClassId(): string {
    return ClassUtil.getUrlParam(ClassOptionKey.CLASS_ID);
  }

  /**
   * 从当前页面 URL 中读取课堂号（`classNumber`）
   *
   * @returns 课堂号字符串，若 URL 中不存在则返回空字符串
   */
  static getClassNumber(): string {
    return ClassUtil.getUrlParam(ClassOptionKey.CLASS_NUMBER);
  }

  // ── BC 编创课件专属 API ──────────────────────

  /**
   * 生成 BC（编创课件）的 iframe 嵌入预览 URL
   *
   * 专供前端 iframe 加载最小化视图使用，会自动追加 `closeResource=true` 屏蔽工具栏响应。
   *
   * @param resource - BC 课件资源对象，至少包含 `appId`
   * @returns 预览 URL 字符串，若缺失核心 `appId` 则返回空串
   */
  static getBCPreviewUrl(resource: IBCResource | null | undefined): string {
    if (!resource?.appId) return '';

    const params = new URLSearchParams();
    params.set('appId', resource.appId);
    // 注意：后端字段拼写为 catelogId（历史遗留），保持与接口一致
    if (resource.catalogId) params.set('catalogId', resource.catalogId);

    // iframe 专有参数：关闭底部资源面板
    params.set('closeResource', 'true');

    // 由于没有调用 gotoClass，不会有拦截，直接拼固定 baseUrl 即可
    return `${location.origin}/view/classes?${params.toString()}`;
  }

  /**
   * 跳转到编创课件（BC）备课模式
   * 业务层无需关心 URL 参数如何拼接。
   *
   * @param resource - BC 课件资源对象，至少包含 `appId`
   */
  static gotoBCPrepare(resource: IBCResource | null | undefined): void {
    if (!resource?.appId) {
      ElMessage.warning('当前章节中缺少必要的编创课件，无法进行备课');
      return;
    }

    const option = new ClassOption(
      undefined,
      undefined,
      resource.dirId,
      resource.appId,
      resource.catalogId,
      undefined,
      undefined,
      ClassStatusEnum.PREPARE_CLASS,
      '1',
    );

    this.gotoClass(option);
  }

  /**
   * 跳转到 PPT 课件备课模式
   *
   * @param resource - PPT 资源对象，包含 `dirId`、`fileId`、`fileUrl`
   */
  static gotoPPTPrepare(resource: any): void {
    if (!resource?.fileId) {
      ElMessage.warning('当前章节中缺少必要的PPT课件，无法进行备课');
      return;
    }

    const params = new URLSearchParams();
    if (resource.dirId) params.set('dirId', resource.dirId);
    params.set('fileId', resource.fileId);
    if (resource.fileUrl) params.set('fileUrl', resource.viewUrl);
    params.set('viewType', ClassStatusEnum.PREPARE_CLASS);
    params.set('showRes', '1');
    params.set('ai', '1');

    sessionStorage.setItem(StorageConst.XK_REDIRECT_URL_KEY, location.href);
    location.href = `${location.origin}/view/ppt?${params.toString()}`;
  }

  /**
   * 跳转到编创课件（BC）授课模式/录播课模式
   * 业务层在获取新课堂信息后提供给此方法即可。
   *
   * @param resource - BC 课件资源对象，至少包含 `appId`
   * @param clazzId - 已分配的课堂 ID
   * @param classNumber - 已分配的课堂号
   * @param fileId - （可选）需打开的具体附件/课件实例
   */
  static gotoBCGiveClass(
    resource: IBCResource | null | undefined,
    clazzId: string,
    classNumber: string,
    fileId?: string,
  ): void {
    // 编创课程必定有 appId，否则就是录播课
    if (!resource?.appId && !resource?.isOnlineCourse) {
      if (isTeacher()) {
        ElMessage.warning('当前章节中缺少必要的编创课件，无法进行授课');
      }
      if (isStudent()) {
        ElMessage.warning(`进入课堂失败，${ErrorMsgEnum.COMMON}`);
      }
      return;
    }

    const option = new ClassOption(
      clazzId,
      classNumber,
      resource.dirId,
      resource.appId,
      resource.catalogId,
      fileId,
      undefined,
      ClassStatusEnum.GIVE_CLASS,
      '1',
    );

    this.gotoClass(option, '', resource?.isOnlineCourse);
  }

  /**
   * 跳转到 PPT 课件授课模式
   *
   * @param resource - PPT 资源对象，包含 `dirId`、`fileId`、`viewUrl`
   * @param clazzId - 课堂 ID
   * @param classNumber - 课堂号
   */
  static gotoPPTGiveClass(resource: any, clazzId: string, classNumber: string): void {
    // ppt 课程必定有 fileId
    if (!resource?.fileId) {
      if (isTeacher()) {
        ElMessage.warning('当前章节中缺少必要的PPT课件，无法进行授课');
      }
      if (isStudent()) {
        ElMessage.warning(`进入课堂失败，${ErrorMsgEnum.COMMON}`);
      }
      return;
    }

    const params = new URLSearchParams();
    params.set('clazzId', clazzId);
    params.set('classNumber', classNumber);
    if (resource.dirId) params.set('dirId', resource.dirId);
    params.set('fileId', resource.fileId);
    if (resource.viewUrl) params.set('fileUrl', resource.viewUrl);
    params.set('viewType', ClassStatusEnum.GIVE_CLASS);
    params.set('showRes', '1');
    params.set('ai', '1');

    sessionStorage.setItem(StorageConst.XK_REDIRECT_URL_KEY, location.href);
    location.href = `${location.origin}/view/ppt?${params.toString()}`;
  }

  /**
   * 校验课堂归属平台 host 是否与当前域名一致
   * @param introduction - groupInfo 对象（含 introduction 字符串）或已解析的 intro 对象
   * @returns true 表示匹配或本地开发环境，可继续；false 表示不匹配应忽略
   */
  static isPlatformMatch(introduction: any): boolean {
    try {
      const intro =
        typeof introduction?.introduction === 'string'
          ? JSON.parse(introduction.introduction)
          : introduction;
      const { platformHost } = intro || {};
      if (!platformHost) return true;
      const { hostname } = location;
      if (hostname === 'localhost' || hostname.startsWith('127.') || hostname.startsWith('192.168'))
        return true;
      return hostname === platformHost;
    } catch {
      return true;
    }
  }

  /**
   * 判断群组课堂是否为线上课程
   * 线上课程不触发激活码弹窗和自动进入课堂逻辑
   *
   * @param groupInfo - 从 IM SDK 获取的群组详情对象
   * @returns true 表示是线上课程
   */
  static isOnlineCourseClass(groupInfo: any): boolean {
    try {
      const intro = JSON.parse(groupInfo.introduction);
      return intro.isOnlineCourse === true;
    } catch {
      return false;
    }
  }

  /**
   * 根据群组信息解析并自动进入课堂
   * 封装了 JSON 解析、埋点和跳转的完整业务流程
   *
   * @param groupInfo - 从 IM SDK 获取的群组详情对象
   */
  static enterClassByGroupInfo(groupInfo: any): void {
    if (!groupInfo || !groupInfo[ClassOptionKey.CLASS_INFO]) return;

    try {
      const classInfo = JSON.parse(groupInfo[ClassOptionKey.CLASS_INFO]);

      if (!ClassUtil.isPlatformMatch(classInfo)) return;

      // 检查是否有dirId，如果没有尝试从当前课件信息中读取，如果也没有则忽略
      if (!classInfo.dirId) {
        const courseStore = useCourseStore();
        const bc = courseStore.BCCoursewareList.find(
          (item) => item.appId === classInfo.appId && item.catalogId === classInfo.catalogId,
        );
        if (bc?.dirId) {
          classInfo.dirId = bc.dirId;
        }
      }

      const clazzId = classInfo[ClassOptionKey.CLASS_ID];
      const classNumber = groupInfo[ClassOptionKey.GROUP_ID];
      const fileId = classInfo[ClassOptionKey.FILE_ID] || '';
      const isOnlineCourse = classInfo[ClassOptionKey.IS_ONLINE_COURSE] || false;

      // 1. 执行埋点
      enterClazzTrackingService({ clazzId });

      // 2. 执行跳转
      if (classInfo.appId) {
        this.gotoBCGiveClass(classInfo, clazzId, classNumber, fileId);
      } else if (!classInfo.appId && fileId) {
        this.gotoPPTGiveClass({ ...classInfo, fileId }, clazzId, classNumber);
      } else if (!classInfo.appId && !fileId && clazzId && isOnlineCourse) {
        // 录播课：传递 isOnlineCourse 参数
        this.gotoBCGiveClass({ ...classInfo, isOnlineCourse } as IBCResource, clazzId, classNumber);
      }
    } catch (error) {
      console.error('[ClassUtil] 解析群组课堂信息失败:', error);
    }
  }

  /**
   * 查看练习
   * @param clazzId 课堂记录 ID（课程回顾中的 id）
   * @param appId 教材 ID
   * @param catalogId 教材章节目录 ID
   */
  static gotoViewPractice(clazzId: string, appId: string, catalogId: string): void {
    // 查看练习需要存储该字段，编创需要
    sessionStorage.setItem(StorageConst.IS_VIEW_JOB, 'true');

    const option = new ClassOption(
      clazzId,
      undefined,
      undefined,
      appId,
      catalogId,
      undefined,
      undefined,
      ClassStatusEnum.PREPARE_CLASS,
    );
    const params = ClassOption.getUrlParams(option);
    location.href = `${location.origin}/view/classes?${params}&ai=${CourseReviewConst.AI}`;
  }
}
