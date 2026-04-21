/**
 * 面包屑项接口
 * 用于定义面包屑导航中的单个项目
 */
export interface BreadcrumbItem {
  /**
   * 面包屑显示名称
   * @example "课程中心"
   */
  name: string;

  /**
   * 路由路径
   * @example "/training/course/123"
   */
  path?: string;

  /**
   * 是否可点击
   * true - 可点击并跳转
   * false - 仅展示，不可点击（通常用于当前页面）
   */
  clickable: boolean;

  /**
   * 路由状态 (history.state)
   */
  state?: any;

  /**
   * 是否为主站path
   */
  isMainPath?: boolean;
}

/**
 * 子项目发送给父项目的消息类型
 * 当子项目（Vue2）路由变化时，通过 postMessage 发送此消息给父项目（Vue3）
 */
export interface ChildToParentMessage {
  /**
   * 消息类型标识
   */
  type: 'UPDATE_BREADCRUMB';

  /**
   * 面包屑数据数组
   */
  data: BreadcrumbItem[];
}

/**
 * 父项目发送给子项目的消息类型
 * 当用户在父项目点击面包屑时，通过 postMessage 发送此消息给子项目（Vue2）
 */
export interface ParentToChildMessage {
  /**
   * 消息类型标识
   */
  type: 'NAVIGATE_TO';

  /**
   * 导航数据
   */
  data: {
    /**
     * 目标路由路径
     * @example "/training/course/123"
     */
    path: string;
  };
}

/**
 * 所有支持的消息类型联合
 */
export type IframeMessage = ChildToParentMessage | ParentToChildMessage;
