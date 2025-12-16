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
      minPixelValue: 1, // 最小转换数值，小于此值的 px 不会被转换
      unitPrecision: 5, // 保留小数位数
      exclude: /node_modules/i, // 排除 node_modules 目录
    },
  },
};
