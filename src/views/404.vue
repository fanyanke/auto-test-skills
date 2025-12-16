<template>
  <div class="not-found">
    <h1>404</h1>
    <p>页面不存在</p>
    <el-button type="primary" @click="goHome">返回首页</el-button>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();

const goHome = () => {
  router.push('/');
};
</script>

<style scoped lang="scss">
.not-found {
  text-align: center;
  padding: 100px 0;

  h1 {
    font-size: 80px;
    color: var(--color-primary);
    margin-bottom: var(--spacing-lg);
  }

  p {
    font-size: 20px;
    color: var(--text-secondary);
    margin-bottom: var(--spacing-xl);
  }
}
</style>
