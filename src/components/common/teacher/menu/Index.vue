<template>
  <div :class="['menu-layout pt-6', className]">
    <ElMenu router :default-active="defaultActive">
      <template v-for="menu in menuList" :key="menu.id">
        <ElSubMenu v-if="menu.children && menu.children.length > 0" :index="menu.index">
          <template #title>
            <div class="flex items-center gap-3 -ml-3 title">
              <img class="size-6" :src="menu.icon" alt="" />
              <span>{{ menu.title }}</span>
            </div>
          </template>
          <ElMenuItem
            v-if="menu.children && menu.children.length > 0"
            @click="menu => onMenuItemClick(menu, item)"
            v-for="item in menu.children"
            :key="item.id"
            :index="item.index"
          >
            {{ item.title }}
          </ElMenuItem>
        </ElSubMenu>
        <ElMenuItem v-else :index="menu.index">
          {{ menu.title }}
        </ElMenuItem>
      </template>
    </ElMenu>
  </div>
</template>
<script setup lang="ts">
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useMenuStore } from '@/stores';
import type { MenuItemRegistered } from 'element-plus';
import type { MenuItem } from '@/types/modules/menu';

const route = useRoute();

const menuStore = useMenuStore();
const { menuList: storeMenuList, reloadSignal } = storeToRefs(menuStore);

const props = defineProps<{
  menuList?: MenuItem[];
  defaultActive?: string;
  // 自定义类名，可使用tailwindcss类名属性
  className?: string;
}>();

const emit = defineEmits<{}>();

const menuList = computed(() => props.menuList ?? storeMenuList.value);

const defaultActive = computed(() => {
  let active: string = '';
  if (props.defaultActive) {
    active = props.defaultActive;
  } else {
    // 获取第一个菜单项的索引
    active = (route.meta?.menuActiveIndex ?? menuList.value?.[0]?.children?.[0]?.index) as string;
  }

  console.log(active);

  return active;
});

function onMenuItemClick(menu: MenuItemRegistered, item: MenuItem) {
  // 检查当前点击的是否为已经激活的菜单项
  if (item.index === activeMenuIndex.value) {
    reloadSignal.value++;
  }
}

onMounted(() => {});
</script>
<style scoped lang="scss">
$active-bg-color: #d8e4f9;

.menu-layout {
  min-width: 280px;
  padding-left: 26px;

  :deep(.el-menu) {
    min-height: 100%;
    background-color: transparent;
    border: none;

    .el-sub-menu {
      .el-menu {
        // padding-right: 24px;
        .el-menu-item {
          margin-bottom: 6px;
        }
      }
    }

    .el-sub-menu.is-active {
      .el-sub-menu__title {
        color: var(--el-color-primary);
        margin-bottom: 6px;

        img {
        }
      }
    }

    .el-sub-menu__title,
    .el-menu-item {
      font-size: 20px;
      border-radius: 12px;
      height: 64px;
      font-weight: 400;

      &:hover {
        background-color: $active-bg-color;
        color: var(--el-color-primary);
      }

      .el-sub-menu__icon-arrow {
        right: 104px;
        font-size: 20px;
        margin-top: -0.6rem;
      }
    }

    .el-menu-item.is-active {
      background-color: $active-bg-color;
      backdrop-filter: blur(4px);
      font-weight: 500;
    }
  }
}
</style>
