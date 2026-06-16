/**
 * 表单验证工具
 */

/**
 * 验证邮箱
 */
export const isEmail = (email: string): boolean => {
  const reg = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
  return reg.test(email);
};

/**
 * 验证账号
 * 规则：只能包含字母、数字、下划线、横线，长度 3-16 位
 * @param account 账号
 * @returns true 表示符合规则，false 表示不符合
 */
export const isAccount = (account: string): boolean => {
  const reg = /^[a-zA-Z0-9_-]{3,16}$/;
  return reg.test(account);
};

/**
 * 验证手机号
 */
export const isPhone = (phone: string): boolean => {
  const reg = /^1[3-9]\d{9}$/;
  return reg.test(phone);
};

/**
 * 验证身份证号
 */
export const isIdCard = (idCard: string): boolean => {
  const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
  return reg.test(idCard);
};

/**
 * 验证 URL
 * 规则：必须以 http:// 或 https:// 开头，且包含有效域名
 * @param url URL 字符串
 * @returns true 表示符合规则，false 表示不符合
 */
export const isUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    // 只允许 http 和 https 协议，且必须有 hostname
    return ['http:', 'https:'].includes(urlObj.protocol) && !!urlObj.hostname;
  } catch {
    return false;
  }
};

/**
 * 清洗 iframe URL，防止 XSS 注入
 * @param url 原始 URL（完整 URL 或路径）
 * @param origin 基础域名，默认当前页面 origin
 * @returns 安全的 URL，不合法时返回空字符串
 */
export const sanitizeIframeUrl = (url: string, origin = location.origin): string => {
  if (!url) return '';
  try {
    const fullUrl = isUrl(url) ? url : origin + url;
    const urlObj = new URL(fullUrl);
    if (!['http:', 'https:'].includes(urlObj.protocol)) return '';
    return urlObj.href;
  } catch {
    return '';
  }
};

/**
 * 验证账号是否合法，[不能为空，需满足手机号/账号/身份证三种任意格式]
 * @param account 账号
 * @returns '' | boolean，为空字符串代表输入账号为空，否则进行正则匹配
 */
export const isAccountValid = (account: string): string | boolean => {
  if (!account) return '';
  return isPhone(account) || isAccount(account) || isIdCard(account);
};

/**
 * 校验激活码格式
 * @param code 激活码内容
 * @returns 返回true/false，激活码格式校验结果
 */
export function verifyActiveCode(code: string) {
  // 激活码是15位或20位。例如：ABC12-34567-89DEF 或 ABC12-34567-89DEF-GHIJK 或 ABCDE12345FGHIJ 或 ABCDE12345FGHIJ67890
  // 业务平台中是15位，人教云阙平台是20位
  const activationCodeReg =
    /^(?:[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}(-[A-Z0-9]{5})?|[A-Z0-9]{15}|[A-Z0-9]{20})$/;
  return activationCodeReg.test(code);
}
