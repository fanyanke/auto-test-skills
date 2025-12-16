import CryptoJS from 'crypto-js';

const cryptoConfig = {
  mode: CryptoJS.mode.ECB,
  padding: CryptoJS.pad.Pkcs7,
};

/**
 * aes加密秘钥
 */
const getSecurity = (key: string) => {
  return CryptoJS.enc.Utf8.parse(key);
};

/**
 * aes加密方法
 * @param data 业务数据
 * @param t 时间戳
 * @returns 加密后的内容
 */
export const encrypt = (data: string, t?: number) => {
  if (!data) {
    return '';
  }
  let encryptK = import.meta.env.VITE_AES_KEY;
  const timestamp = t || Date.now();
  window.GLOBAL_T = timestamp;
  const tString = String(timestamp);
  encryptK = tString.substring(6, 11) + encryptK.substring(1, 23) + tString.substring(1, 6);
  const encrypted = CryptoJS.AES.encrypt(data, getSecurity(encryptK), cryptoConfig);
  return encrypted.toString();
};
