<template>
  <div
    class="header-layout sticky top-0 z-10"
    :class="{ 'is-login-page': isLoginPage, 'is-home-page': isHomePage }"
  >
    <ElHeader class="flex flex-flow items-center justify-between !pl-20 !pr-20 !h-full">
      <div class="left flex items-center gap-6">
        <div class="logo-layout flex items-center gap-2">
          <img src="@/assets/vue.svg" alt="" />
          <span>人工智能数字学习平台</span>
        </div>
      </div>

      <!-- 右侧用户只有登录才展示 -->
      <div class="right" v-if="!isLoginPage">
        <div class="user-layout flex items-center gap-6">
          <div class="search h-8">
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
          <ElButton type="primary">教学管理</ElButton>
          <ElDropdown @command="handleCommandFunc">
            <span class="el-dropdown-link">
              <ElAvatar :src="userInfo?.avatar || DefaultAvatar" />
            </span>
            <template #dropdown>
              <ElDropdownMenu>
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
import { ElMessage, ElMessageBox } from 'element-plus';
import { Search } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import useRouteStore from '@/stores/route';
import useUserStore from '@/stores/user';
import { exitLoginService } from '@/api';
import { clearLoginSuccessInfo } from '@/utils/storage';
import DefaultAvatar from '@/assets/images/home/icon/默认头像.svg';

const router = useRouter();

const userStore = useUserStore();
const routeStore = useRouteStore();

const { userInfo } = storeToRefs(userStore);
const { isLoginPage, isHomePage } = storeToRefs(routeStore);

enum CommandEnum {
  USER = 'user',
  EXIT = 'exit',
}

const CommandFuncMap = {
  [CommandEnum.USER]: () => {
    router.push('/user');
  },
  [CommandEnum.EXIT]: exitLoginFunc,
};

function exitLoginFunc() {
  ElMessageBox({
    closeOnClickModal: false,
    closeOnPressEscape: false,
    showClose: false,
    type: 'warning',
    title: '提示',
    message: '确定要退出登录吗？',
    showCancelButton: true,
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    buttonSize: 'default',
    customClass: 'messageBox logout-message',
    beforeClose: (action, instance, done) => {
      if (action === 'cancel') {
        done();
        return;
      }
      instance.confirmButtonLoading = true;
      instance.confirmButtonText = '退出中...';
      exitLoginService()
        .then(resp => {
          if (resp.code === 0) {
            clearLoginSuccessInfo();
            done();
            setTimeout(() => {
              instance.confirmButtonLoading = false;
              router.push('/login');
            }, 300);
          } else {
            done();
            ElMessage.error(resp.msg);
          }
        })
        .catch(error => {
          ElMessage.error(error.msg || '退出登录失败');
        })
        .finally(() => {
          instance.confirmButtonLoading = false;
        });
    },
  });
}

function handleCommandFunc(command: CommandEnum) {
  CommandFuncMap[command]();
}

onMounted(() => {});
</script>
<style lang="scss" scoped>
.header-layout {
  height: 72px;
  // backdrop-filter: blur(4px);

  .left {
  }

  .right {
    .search {
      :deep(.el-input) {
        /* .el-input__wrapper {
          box-shadow: none;
          border: 1px solid var(--el-color-primary);
          border-radius: 8px;
          border-top-right-radius: 0;
          border-bottom-right-radius: 0;
          border-right-width: 0;
          padding-top: 0;
          padding-bottom: 0;
        } */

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
}
</style>
