/**
 * 设备类型检测工具
 * 基于 ua-parser-js 封装，用于获取当前设备类型、操作系统、浏览器信息
 */
import { UAParser } from 'ua-parser-js';

// 初始化解析器，使用当前页面的 userAgent
const parser = new UAParser(window.navigator.userAgent);

// 设备类型枚举
export enum DeviceType {
  /** 手机 */
  Mobile = 'mobile',
  /** 平板 */
  Tablet = 'tablet',
  /** 桌面端 */
  Desktop = 'desktop',
  /** 智能电视 */
  SmartTV = 'smarttv',
  /** 可穿戴设备 */
  Wearable = 'wearable',
  /** 嵌入式设备 */
  Embedded = 'embedded',
  /** 未知 */
  Unknown = 'unknown',
}

// 缓存检测结果，避免重复解析 UA
let cachedDeviceType: DeviceType | null = null;

/**
 * 获取当前设备类型
 * @returns DeviceType 枚举值
 */
export function getDeviceType(): DeviceType {
  // 如果已缓存，直接返回
  if (cachedDeviceType !== null) {
    return cachedDeviceType;
  }

  const device = parser.getDevice();
  const deviceType = device.type as DeviceType | undefined;

  // ua-parser-js 返回的 type 可能是 'mobile' | 'tablet' 等，未定义则为桌面端
  if (deviceType && Object.values(DeviceType).includes(deviceType)) {
    cachedDeviceType = deviceType;
  } else {
    // 没有检测到移动设备类型，认为是桌面端
    cachedDeviceType = DeviceType.Desktop;
  }

  return cachedDeviceType;
}

/**
 * 是否为手机
 */
export function isMobile(): boolean {
  return getDeviceType() === DeviceType.Mobile;
}

/**
 * 是否为平板
 * 优先使用 JSBridge 原生检测（Android WebView），降级 UA 检测
 */
export function isTablet(): boolean {
  // return true;

  if (typeof window !== 'undefined' && window.NativeWebViewEnv) {
    return window.NativeWebViewEnv.isTablet();
  }
  return getDeviceType() === DeviceType.Tablet;
}

/**
 * 是否为桌面端
 */
export function isDesktop(): boolean {
  return getDeviceType() === DeviceType.Desktop;
}

/**
 * 是否为移动端（手机 + 平板）
 */
export function isMobileOrTablet(): boolean {
  const type = getDeviceType();
  return type === DeviceType.Mobile || type === DeviceType.Tablet;
}

/**
 * 获取操作系统信息
 * @returns 操作系统名称和版本
 */
export function getOS(): { name: string; version: string } {
  const os = parser.getOS();
  return {
    name: os.name || 'Unknown',
    version: os.version || 'Unknown',
  };
}

/**
 * 获取浏览器信息
 * @returns 浏览器名称和版本
 */
export function getBrowser(): { name: string; version: string } {
  const browser = parser.getBrowser();
  return {
    name: browser.name || 'Unknown',
    version: browser.version || 'Unknown',
  };
}

/**
 * 获取完整的设备信息
 */
export function getDeviceInfo() {
  return {
    deviceType: getDeviceType(),
    os: getOS(),
    browser: getBrowser(),
    userAgent: window.navigator.userAgent,
  };
}
