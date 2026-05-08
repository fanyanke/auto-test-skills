<template>
  <DefaultLayout />
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import DefaultLayout from '@/layouts/DefaultLayout.vue';
import { useImStore } from './stores/imStore';
import useUserStore from './stores/user';
import { getUserInfoService } from './api';
import { storageUserInfo } from './utils/storage';

const imStore = useImStore();
const userStore = useUserStore();
const route = useRoute();

// 页面加载时自动重连
onMounted(() => {

  if (route.name !== 'Login') {
    imStore.autoLogin();

    // 获取用户信息
    getUserInfoService().then(res => {
      const { code, data } = res;

      if (code === 0 && data) {
        userStore.setUserInfo(data);
        storageUserInfo(data);
      }
    });
  }
});
</script>

<style></style>
