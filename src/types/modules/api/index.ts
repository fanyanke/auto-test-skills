/**
 * 基础响应结构类型（可继承复用）
 * T 为 data 字段的泛型类型，默认值为 Record<string, any>
 */
export interface BaseResponse<T = Record<string, any>> {
  // 操作提示信息
  msg: string;
  // 状态码
  code: number;
  // 业务数据，泛型支持自定义类型
  data: T | null;
  // 操作是否成功
  success: boolean;
}
