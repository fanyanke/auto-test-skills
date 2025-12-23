import type { ConfigEnv } from 'vite';
import { defineConfig, loadEnv } from 'vite';
import vueDevTools from 'vite-plugin-vue-devtools';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';

// https://vite.dev/config/
const viteConfig = defineConfig((mode: ConfigEnv) => {
  const env = loadEnv(mode.mode, process.cwd());

  return {
    base: '/aistudy/',
    plugins: [
      vueDevTools(),
      vue(),
      AutoImport({
        resolvers: [ElementPlusResolver()],
        imports: ['vue', 'vue-router', 'pinia'],
        dts: 'src/types/auto-imports.d.ts',
      }),
      Components({
        resolvers: [ElementPlusResolver()],
        dts: 'src/types/components.d.ts',
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      allowedHosts: ['.epubedu.com', '.codetest.org.cn'],
      host: "0.0.0.0",
      port: 5678,
      open: true,
      proxy: {
        '/xxkj': {
          target: env.VITE_APP_BASE_API,
          changeOrigin: true,
          rewrite: path => path,
        },
        '/api': {
          target: env.VITE_APP_BASE_API,
          changeOrigin: true,
          rewrite: path => path,
          // rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      minify: 'terser',
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          // 代码分包
          manualChunks: {
            'vue-vendor': ['vue', 'vue-router', 'pinia'],
            'element-plus': ['element-plus'],
          },
          // JS文件输出到 assets/js/ 目录
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          // 静态资源文件分类输出
          assetFileNames: assetInfo => {
            // 获取文件扩展名
            const extname = assetInfo.name?.split('.').pop()?.toLowerCase() || '';

            // 图片文件输出到 assets/images/ 目录
            if (/^(png|jpe?g|gif|svg|webp|ico|bmp)$/i.test(extname)) {
              return 'assets/images/[name]-[hash].[ext]';
            }

            // CSS文件输出到 assets/css/ 目录
            if (extname === 'css') {
              return 'assets/css/[name]-[hash].[ext]';
            }

            // 字体文件输出到 assets/fonts/ 目录
            if (/^(woff2?|ttf|eot|otf)$/i.test(extname)) {
              return 'assets/fonts/[name]-[hash].[ext]';
            }

            // 其他文件输出到 assets/other/ 目录
            return 'assets/other/[name]-[hash].[ext]';
          },
        },
      },
    },
  };
});

export default viteConfig;
