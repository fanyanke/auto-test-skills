import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import pinia from './stores';

// 引入全局样式
import './assets/styles/tailwind.css';
import './assets/styles/index.scss';
import 'element-plus/dist/index.css';

// 加载主题
import { loadTheme } from './utils/theme';
loadTheme();

const app = createApp(App);

app.use(router);
app.use(pinia);

app.mount('#app');
