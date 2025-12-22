<template>
  <div :class="['menu-layout', className || 'min-w-72']">
    <ElMenu router :default-active="defaultActive">
      <ElSubMenu v-for="menu in menuList" :key="menu.id" :index="menu.index">
        <template #title>{{ menu.title }}</template>
        <ElMenuItem v-for="item in menu.children" :key="item.id" :index="item.index">
          {{ item.title }}
        </ElMenuItem>
      </ElSubMenu>
    </ElMenu>
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useMenuStore } from '@/stores';
import type { MenuItem } from '@/types/modules/menu';

const menuStore = useMenuStore();
const { menuList: storeMenuList, activeMenuIndex } = storeToRefs(menuStore);

const props = defineProps<{
  menuList?: MenuItem[];
  defaultActive?: string;
  // 自定义类名，可使用tailwindcss类名属性
  className?: string;
}>();

const emit = defineEmits<{}>();

const menuList = computed(() => props.menuList ?? storeMenuList.value);

const defaultActive = computed(() => props.defaultActive ?? activeMenuIndex.value);

onMounted(() => {
  console.log('MenuLayout mounted', new Date().toISOString());
});
</script>
<style scoped lang="scss">
.menu-layout {
  .el-menu {
    min-height: 100%;
  }
}
</style>
