<template>
  <div class="common-pagination-layout" :class="[`justify-${align}`]">
    <ElPagination
      :layout="layout"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
      :current-page="currentPage"
      :page-size="pageSize"
      :page-sizes="pageSizes"
      :total="total"
      background
    ></ElPagination>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    // 分页布局
    layout?: string;
    // 当前页码
    currentPage: number;
    // 每页数量
    pageSize: number;
    // 每页数量选项
    pageSizes?: number[];
    // 总条数
    total: number;
    align?: string;
  }>(),
  {
    pageSizes: () => [10, 20, 30, 50, 100],
    layout: () => 'total, sizes, prev, pager, next, jumper',
    align: () => 'center',
  },
);

const emit = defineEmits<{
  // 页码变化
  'current-change': [page: number];
  // 每页数量变化
  'size-change': [size: number];
}>();

// 处理页码变化
function handleCurrentChange(page: number) {
  emit('current-change', page);
}

// 处理每页数量变化
function handleSizeChange(size: number) {
  emit('size-change', size);
}
</script>

<style scoped lang="scss">
.common-pagination-layout {
  display: flex;

  :deep(.el-pagination) {

    li.is-active {
      color: var(--el-color-primary);
    }
  }

}
</style>
