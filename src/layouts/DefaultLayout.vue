<template>
  <div
    class="default-layout min-h-screen flex flex-col"
    :class="{ 'is-login-page': isLoginPage, 'is-home-page': isHomePage }"
  >
    <HeaderLayout />

    <ElMain class="layout-main !p-0 !flex-1 !flex flex-col">
      <router-view />
    </ElMain>

    <template v-if="isHomePage">
      <FooterLayout />
    </template>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import HeaderLayout from '@/components/common/header/Index.vue';
import FooterLayout from '@/components/common/footer/Index.vue';
import useRouteStore from '@/stores/route';

const route = useRoute();

const routeStore = useRouteStore();

const { isLoginPage, isHomePage } = storeToRefs(routeStore);

const routeNameWatch = watch(
  () => route.name,
  () => {
    if (route.name === 'Login') {
      isLoginPage.value = true;
    } else {
      isLoginPage.value = false;
    }
    if (route.name === 'Home') {
      isHomePage.value = true;
    } else {
      isHomePage.value = false;
    }
  },
  {
    immediate: true,
  },
);

onUnmounted(() => {
  routeNameWatch();
});
</script>

<style scoped lang="scss">
.default-layout.is-login-page {
  background-image: url('@/assets/images/login/登录页面bg.png');
  background-size: 100% 100%;
}

.default-layout.is-home-page {
  background-image: url('@/assets/images/home/banner.png');
  background-size: 100% 800px;
  background-repeat: no-repeat;
  background-position: top center;
  // background-attachment: scroll; /* 背景图跟随页面滚动 */
}
</style>
