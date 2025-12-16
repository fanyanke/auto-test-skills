export interface ThemeColors {
  primary: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
}

export interface ThemeGradients {
  text: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string;
    600: string;
    700: string;
    800: string;
    900: string;
    950: string;
    checkLabel: string;
  };
  bg: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string;
    600: string;
    700: string;
    800: string;
    900: string;
    950: string;
  };
}

export interface Theme {
  name: string;
  colors: ThemeColors;
  gradients: ThemeGradients;
}

export const themes: Record<string, Theme> = {
  default: {
    name: '默认主题',
    colors: {
      primary: '#022B9A',
      success: '#67c23a',
      warning: '#e6a23c',
      danger: '#f56c6c',
      info: '#909399',
    },
    gradients: {
      text: {
        50: '#f9fafb',
        100: '#f3f4f6',
        200: '#e5e7eb',
        300: '#d1d5db',
        400: '#9ca3af',
        500: '#6b7280',
        600: '#4b5563',
        700: '#374151',
        800: '#1f2937',
        900: '#111827',
        950: '#030712',
        // checkLabel字体色
        checkLabel: '#606266',
      },
      bg: {
        50: '#fafafa',
        100: '#f4f4f5',
        200: '#e4e4e7',
        300: '#d4d4d8',
        400: '#a1a1aa',
        500: '#71717a',
        600: '#52525b',
        700: '#3f3f46',
        800: '#27272a',
        900: '#18181b',
        950: '#09090b',
      },
    },
  },
  green: {
    name: '绿色主题',
    colors: {
      primary: '#10b981',
      success: '#34d399',
      warning: '#fbbf24',
      danger: '#ef4444',
      info: '#6b7280',
    },
    gradients: {
      text: {
        50: '#f0fdf4',
        100: '#dcfce7',
        200: '#bbf7d0',
        300: '#86efac',
        400: '#4ade80',
        500: '#22c55e',
        600: '#16a34a',
        700: '#15803d',
        800: '#166534',
        900: '#14532d',
        950: '#052e16',
        // checkLabel字体色
        checkLabel: '#606266',
      },
      bg: {
        50: '#f0fdfa',
        100: '#ccfbf1',
        200: '#99f6e4',
        300: '#5eead4',
        400: '#2dd4bf',
        500: '#14b8a6',
        600: '#0d9488',
        700: '#0f766e',
        800: '#115e59',
        900: '#134e4a',
        950: '#042f2e',
      },
    },
  },
};

// 获取当前主题
export const getCurrentTheme = (): Theme => {
  const themeName = (import.meta.env.VITE_THEME as string) || 'default';
  const theme = themes[themeName];
  return (theme || themes.default) as Theme;
};
