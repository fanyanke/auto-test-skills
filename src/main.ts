import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import pinia from './stores';

// 引入全局样式
import './assets/styles/tailwind.css';
import './assets/styles/index.scss';
import 'element-plus/dist/index.css';
import ElementPlus from 'element-plus';
import zhCn from 'element-plus/es/locale/lang/zh-cn'; // 引入中文包

// 加载主题
import { loadTheme } from './utils/theme';
loadTheme();

// 初始化 REM 适配
import { initRem } from './utils/rem';
initRem();

// 注册全局组件
import LoadingIframe from './components/common/LoadingIframe.vue';

const app = createApp(App);

app.use(router);
app.use(pinia);
app.use(ElementPlus, {
  locale: zhCn,
});
// 全局注册 LoadingIframe 组件
app.component('LoadingIframe', LoadingIframe);

app.mount('#app');
