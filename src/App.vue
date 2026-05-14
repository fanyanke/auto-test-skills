<template>
  <DefaultLayout />
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import DefaultLayout from '@/layouts/DefaultLayout.vue';
import { useImStore } from './stores/imStore';
import useUserStore from './stores/user';
import { getUserInfoService } from './api';
import { storageUserInfo, getUserInfo } from './utils/storage';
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
    getUserInfoService().then(res => {
      const { code, data } = res;

      if (code === 0 && data) {
        // 单独调用用户信息接口时不会有 userSig 字段，需要先从用户信息中获取
        const userInfo = getUserInfo();
        if (userInfo && userInfo.userSig) {
          data.userSig = userInfo.userSig;
        }

        userStore.setUserInfo(data);
        storageUserInfo(data);
      }
    });

    departmentStore.getCourseFileList();

  }
});
</script>

<style></style>
