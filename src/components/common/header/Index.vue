<template>
  <div
    class="sticky top-0 z-10 header-layout"
    :class="{
      'is-login-page': isLoginPage,
      'is-home-page': isHomePage,
      'is-teacher-page': isTeacherRoute,
      'is-scrolled': isScrolled,
    }"
  >
    <ElHeader class="flex flex-flow items-center justify-between !pl-20 !pr-20 !h-full">
      <div class="flex items-center gap-6 left">
        <div @click="router.push('/')" class="flex items-center gap-2 cursor-pointer logo-layout">
          <img class="max-h-11" src="/logo.png" alt="" />
        </div>
      </div>

      <!-- 右侧用户只有登录才展示 -->
      <div class="right" v-if="!isLoginPage">
        <div class="flex items-center gap-6 user-layout">
          <div v-if="isStudent()" class="h-8 search">
            <ElInput class="border-radius-el-input-append" placeholder="请输入课堂号">
              <template #append>
                <ElButton
                  class="!bg-primary items-center justify-center flex"
                  type="primary"
                  :icon="Search"
                >
                </ElButton>
              </template>
            </ElInput>
          </div>
          <ElButton
            v-if="isTeacher()"
            type="primary"
            @click="router.push({ name: isTeacherRoute ? 'Home' : 'TeacherHome' })"
            >{{ isTeacherRoute ? '学习中心' : '教学管理' }}</ElButton
          >
          <ElDropdown @command="handleCommandFunc">
            <span class="el-dropdown-link">
              <ElAvatar :src="userInfo?.avatar || DefaultAvatar" />
            </span>
            <template #dropdown>
              <!-- 教学管理暂不显示个人中心 -->
              <ElDropdownMenu v-if="!isTeacherRoute">
                <ElDropdownItem :command="CommandEnum.USER">个人中心</ElDropdownItem>
              </ElDropdownMenu>
              <ElDropdownMenu>
                <ElDropdownItem :command="CommandEnum.EXIT">退出登录</ElDropdownItem>
              </ElDropdownMenu>
            </template>
          </ElDropdown>
        </div>
      </div>
    </ElHeader>
  </div>
</template>
<script setup lang="ts">
import { Search } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { ref, onMounted, onUnmounted } from 'vue';
import useRouteStore from '@/stores/route';
import useUserStore from '@/stores/user';
import { isTeacher, isStudent, exitLoginFunc } from '@/utils';

import DefaultAvatar from '@/assets/images/user/icon/默认头像.svg';

const router = useRouter();

const userStore = useUserStore();
const routeStore = useRouteStore();

const { userInfo } = storeToRefs(userStore);
const { isLoginPage, isHomePage, isTeacherRoute } = storeToRefs(routeStore);

enum CommandEnum {
  USER = 'user',
  EXIT = 'exit',
}

const CommandFuncMap = {
  [CommandEnum.USER]: () => {
    router.push('/user');
  },
  [CommandEnum.EXIT]: () => exitLoginFunc(router),
};

function handleCommandFunc(command: CommandEnum) {
  CommandFuncMap[command]();
}

const isScrolled = ref(false);

function handleScroll() {
  isScrolled.value = window.scrollY > 0;
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll);
  handleScroll();
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>
<style lang="scss" scoped>
.header-layout {
  height: 72px;
  background: var(--bg-headerBg);

  .left {
  }

  .right {
    .search {
      :deep(.el-input) {
        .el-input-group__append {
          width: 32px;
          max-height: 32px;
          padding: 0;
          .el-button {
            padding: 0;
            padding-top: 2px;
            max-width: 32px;
            max-height: 32px;
            border-top-left-radius: 0;
            border-bottom-left-radius: 0;

            &:hover {
              opacity: 0.8;
            }

            .el-icon {
              color: #fff;
            }
          }
        }
      }
    }
  }
}

.header-layout.is-login-page {
  background: var(--bg-headerBg);
}

.header-layout.is-home-page {
  background: transparent;
}

.header-layout.is-teacher-page {
  background: none;
}

.header-layout.is-scrolled {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(8px);
}
</style>
