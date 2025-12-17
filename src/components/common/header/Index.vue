<template>
  <div class="header-layout">
    <ElHeader class="flex flex-flow items-center justify-between !pl-20 !pr-20 !h-full">
      <div class="left flex items-center gap-6">
        <div class="logo-layout flex items-center gap-2">
          <img src="@/assets/vue.svg" alt="" />
          <span>人工智能数字学习平台</span>
        </div>
        <div class="search h-8">
          <ElInput placeholder="请输入搜索课堂">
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
      </div>

      <!-- 右侧用户只有登录才展示 -->
      <div class="right">
        <div class="user-layout flex items-center gap-6">
          <ElButton type="primary">教学管理</ElButton>
          <ElDropdown>
            <span class="el-dropdown-link">
              <ElAvatar />
            </span>
            <template #dropdown>
              <ElDropdownMenu>
                <ElDropdownItem>退出登录</ElDropdownItem>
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

const props = defineProps<{}>();

const emit = defineEmits<{}>();

onMounted(() => {});
</script>
<style lang="scss" scoped>
.header-layout {
  height: 72px;
  background: var(--bg-headerBg);
  backdrop-filter: blur(4px);

  .left {
    .search {
      :deep(.el-input-group__append) {
        padding: 0;

        .el-button {
          padding: 0;
          max-width: 32px;
          padding-top: 2px;
        }
      }
    }
  }
}
</style>
