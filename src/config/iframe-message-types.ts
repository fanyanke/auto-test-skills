/**
 * iframe postMessage 消息类型常量
 * 用于各 composable / 组件与 iframe 之间的消息通信
 */
export const IFRAME_MESSAGE_TYPE = {
  /** iframe 内部就绪通知宿主的消息类型 */
  COMPONENT_READY: 'componentReady',
  /** 宿主向 iframe 发送编辑器初始化数据的消息类型 */
  EDITOR_INIT_DATA: 'editorInitData',
  /** iframe 向宿主发送编辑器保存数据的消息类型 */
  EDITOR_SAVE_DATA: 'editorSaveData',
} as const;
