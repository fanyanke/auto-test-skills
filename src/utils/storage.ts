/**
 * 本地存储工具
 */

const STORAGE_PREFIX = 'ai_literacy_';

export const storage = {
  /**
   * 设置本地存储
   */
  set(key: string, value: any) {
    const data = JSON.stringify(value);
    localStorage.setItem(STORAGE_PREFIX + key, data);
  },

  /**
   * 获取本地存储
   */
  get<T = any>(key: string): T | null {
    const data = localStorage.getItem(STORAGE_PREFIX + key);
    if (!data) return null;
    try {
      return JSON.parse(data) as T;
    } catch {
      return data as T;
    }
  },

  /**
   * 删除本地存储
   */
  remove(key: string) {
    localStorage.removeItem(STORAGE_PREFIX + key);
  },

  /**
   * 清空本地存储
   */
  clear() {
    localStorage.clear();
  },
};
