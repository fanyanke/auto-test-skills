export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
    'postcss-pxtorem': {
      rootValue: 16, // 根元素字体大小，通常为 16px
      propList: ['*'], // 需要转换的属性，'*' 表示所有属性
      selectorBlackList: [], // 忽略转换的选择器
      replace: true, // 直接替换而不是添加备用属性
      mediaQuery: false, // 是否转换媒体查询中的 px
      minPixelValue: 2, // 最小转换数值，设为 2 可保护 1px 边框不被转换
      unitPrecision: 5, // 保留小数位数
      exclude: (file) => {
        // 允许转换 element-plus 的样式
        if (file.includes('node_modules/element-plus')) {
          return false;
        }
        // 排除其他 node_modules
        return /node_modules/.test(file);
      },
    },
  },
};
