import type { StudentPracticeHomeworkType } from '@/types/modules/class';

/**
 * 格式化随堂练习 (Homework) 相关的 iframe 嵌入地址配置项
 */
interface HomeworkOptions {
  /** 选项卡标识，用于区分不同的练习场景 */
  tab?: string;
  /** iframe 的建议显示宽度 */
  iframeWidth?: number | string;
  /** iframe 的建议显示高度 */
  iframeHeight?: number | string;
}

/**
 * 根据随堂练习作业详情数据和配置，计算并生成用于 iframe 展示的最终目标 URL
 * 逻辑优先级：课件资源 > 作业类型 (worksType) > 资源分类 (type)
 *
 * @param homeWork 随堂练习作业详情数据
 * @param options 配置选项，包括宽高及 Tab 场景
 * @returns 格式化后的完整跳转 URL 字符串
 */
export function getHomeworkIframeSrc(
  homeWork: StudentPracticeHomeworkType,
  options: HomeworkOptions = {},
) {
  if (!homeWork) return '';

  const { tab, iframeWidth, iframeHeight } = options;
  const { resourceType, worksType, type, id, worksId, studentId, trainId } = homeWork;

  // 优先拦截并处理特定课件资源 (resourceType 2: 动画, 4: 视频, 5: 交互课件等)
  if ([2, 4, 5].includes(resourceType)) {
    return formatResourceUrl(homeWork);
  }

  /**
   * 内部辅助：构建考试系统相关的跳转路径
   * 考虑了同步练习场景与常规行政考核场景的差异
   */
  const getExamPath = () =>
    tab === 'synchronizedPractice'
      ? `/flow-editor/#/exam?userTrainId=${id}`
      : `/admin/examPage/${worksId}/11?noBack=1&studentId=${studentId}&trainId=${trainId}`;

  // 场景逻辑分发：优先判断 worksType (作业具体的业务属性)
  if (worksType !== undefined) {
    switch (Number(worksType)) {
      case 0:
        // 分发至学科工具模块进行渲染
        return formatResourceUrl(homeWork);
      case 1:
        // 班级层面的讲评或互动视图，需透传尺寸信息以适配 iframe 窗口
        return `/view/classes?isJiangping=true&user=teacher&studentId=${id}&studentWidth=${iframeWidth}&studentHeight=${iframeHeight}`;
      case 2:
        // 路由至考试/测评页面
        return getExamPath();
      case 3:
        // 特殊处理：将表单类工具强制重定向至表单路由
        return formatResourceUrl({ ...homeWork, subjectModule: '/form/#/' });
    }
  }
  // 备选逻辑：若业务属性缺失，则回退到资源分类 type 进行判别
  else {
    switch (Number(type)) {
      case 1:
        // 渲染表单/问卷类工具
        return formatResourceUrl(homeWork);
      case 2:
      case 7:
      case 8:
      case 9:
        // 针对各类不同后缀或领域的学科工具资源进行统一处理
        return formatResourceUrl(homeWork);
      case 3: {
        // 独立运行的资源视图，需解析 content 字段获取特定的 pageId 和版本 Key (v)
        const content = safeJsonParse(homeWork.content);
        return `/view/classes?isJiangping=true&user=alone&studentId=${id}&pageId=${content.id}&v=${content.key}&studentWidth=${iframeWidth}&studentHeight=${iframeHeight}&checkJudge=false`;
      }
      case 4:
        // 对应的考试逻辑入口
        return getExamPath();
    }
  }

  return '';
}

/**
 * 统一处理资源 URL 的构建与参数注入。
 * 该方法具备以下能力：
 * 1. 路径自动补全：若路径为相对路径，自动拼接当前域名。
 * 2. 深度参数提取：从 content JSON 中嗅探主标识 id 和 key。
 * 3. 跨路由适配：自动识别并兼容普通 Search 参数和前端 Hash 路由参数。
 *
 * @param item 包含 subjectModule 路径和 content 数据的内容项
 * @returns 完成参数注入后的最终 URL
 */
function formatResourceUrl(item: any) {
  let urlStr = item.subjectModule || '';
  if (!urlStr) return '';

  // 自动补全相对路径，确保 URL 解析器能够正常工作
  if (!urlStr.startsWith('http')) {
    urlStr = window.location.origin + urlStr;
  }

  // 尝试从 content 字段中提取业务核心 ID (main.id) 和密钥 (key)
  // 兼容逻辑：优先由 data.main 结构获取，失败则直接从顶层获取
  const content = safeJsonParse(item.content);
  const mainId = content?.data?.main?.id ?? content?.id;
  const mainKey = content?.data?.main?.key ?? content?.key;

  // 无法识别核心业务参数时，保持原样返回以防止产生错误链接
  if (!mainId || !mainKey) return urlStr;

  const url = new URL(urlStr);

  /**
   * 闭包函数：将统一的业务参数集注入到给定的 URLSearchParams 容器中
   * 参数包括：资源标识 (id)、安全 Key (key)、图层/数据标识 (layerId) 等
   */
  const getUpdatedParams = (existingParams: URLSearchParams) => {
    existingParams.set('id', mainId);
    existingParams.set('key', mainKey);
    existingParams.set('layerId', item.id);

    // 交互式资源特殊处理：注入 pageId 和 v (version)
    if (item.resourceType === 5) {
      existingParams.set('pageId', mainId);
      existingParams.set('v', mainKey);
    }
    // 表单渲染控制：隐藏不必要的工具栏
    if (item.type === 1 || item.worksType === 3) {
      existingParams.set('isShow', 'false');
    }
    // 针对引导性教学页面，禁用编辑入口
    if (url.href.includes('/induction')) {
      existingParams.set('hideEditBtn', 'true');
    }
    return existingParams.toString();
  };

  // 关键：处理前端 Hash 模式及其携带的 Query String
  if (url.hash) {
    // 解析形如 #/path?a=1 的结构
    const [path, query] = url.hash.split('?');
    const params = new URLSearchParams(query || '');
    // 注入参数并重连 hash 串
    url.hash = `${path}?${getUpdatedParams(params)}`;
  } else {
    // 标准 URL 路由，直接修改查询字符串
    getUpdatedParams(url.searchParams);
  }

  return url.toString();
}

/**
 * 鲁棒性 JSON 解析工具，集成错误捕获机制，确保程序流程不因非法数据而崩溃
 * @param str 原始字符串数据
 * @returns 解析后的 JavaScript 对象，异常时返回空对象
 */
function safeJsonParse(str: string) {
  try {
    return str ? JSON.parse(str) : {};
  } catch (e) {
    console.error('JSON Parse Error:', e);
    return {};
  }
}

/**
 * 校验是否为无凭据使用。如果是同源origin，则为有凭据，返回false，非同源origin，则为无凭据，返回true
 * @param url 参数路径地址
 * @returns true-无凭据；false-有凭据
 */
export function isCredentialless(url: string) {
  // 参数为空 || 不是http开头，必为同源 || 非同源
  return !url || (url.startsWith('http') && !url.includes(location.origin));
}
