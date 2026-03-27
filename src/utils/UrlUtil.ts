/**
 * url地址处理方法封装
 */
export default class UrlUtil {
  /**
   * 获取指定地址中{name}参数的值
   * @param name 参数名称
   * @param URL  地址信息。如果为空，默认取当前网页的地址信息
   * @returns 返回参数值。如果没有则返回null
   */
  static getUrlParamVal(name: string, url?: string) {
    if (!url) {
      url = location.href;
    }
    const urlInfo = new URL(url);

    const reg = new RegExp('(^|&)' + name + '=([^&]*)(&|$)');
    const r = urlInfo.search.substr(1).match(reg);
    if (r != null) return decodeURI(r[2]!);
    return null;
  }

  /**
   * 删除地址中{name}的参数
   * @param name 参数名称
   * @param URL  地址信息。如果为空，默认取当前网页的地址信息
   */
  static deleteUrlParam(name: string, url?: string) {
    if (!url) {
      url = location.href;
    }
    const urlInfo = new URL(url);
    urlInfo.searchParams.delete(name);
    return urlInfo.href;
  }

  /**
   * 地址中添加name=val的参数
   * @param name 参数名称
   * @param val  参数值
   * @param URL  地址信息。如果为空，默认取当前网页的地址信息
   */
  static addUrlParam(name: string, val: string, url?: string) {
    if (!url) {
      url = location.href;
    }
    const urlInfo = new URL(url);
    urlInfo.searchParams.set(name, val);
    return urlInfo.href;
  }

  /**
   * 替换地址中name参数的值为val
   * @param name 参数名称
   * @param val  参数值
   * @param URL  地址信息。如果为空，默认取当前网页的地址信息
   */
  static replaceUrlParam(name: string, val: string, url?: string) {
    if (!url) {
      url = location.href;
    }
    const urlInfo = new URL(url);
    urlInfo.searchParams.delete(name);
    urlInfo.searchParams.set(name, val);
    return urlInfo.href;
  }
}
