<template>
  <DefaultLayout />
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import DefaultLayout from '@/layouts/DefaultLayout.vue';
import { useImStore } from './stores/imStore';
import useUserStore from './stores/user';
import { getUserInfoService } from './api';
import { storageUserInfo } from './utils/storage';
import { useDepartmentStore } from '@/stores/department';

const imStore = useImStore();
const userStore = useUserStore();
const route = useRoute();
const router = useRouter();
const departmentStore = useDepartmentStore();

// 等待路由就绪后再执行，确保 route.path 已正确解析
router.isReady().then(() => {
  if (route.name !== 'Login') {
    imStore.autoLogin();

    // 获取用户信息
    getUserInfoService().then((res) => {
      const { code, data } = res;

      if (code === 0 && data) {
        userStore.setUserInfo(data);
        storageUserInfo(data);
      }
    });

    departmentStore.getCourseFileList();
  }
});

watch(
  () => userStore.activatedGradeTitles,
  () => {
    console.log(userStore.activatedGradeTitles, '用户当前激活内容等级');
  },
);
</script>

<style></style>
