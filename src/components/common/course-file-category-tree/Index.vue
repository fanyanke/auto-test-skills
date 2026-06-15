<template>
  <div class="flex flex-col flex-1 h-full course-file-category-tree-layout min-w-64">
    <div class="flex gap-2 p-6 search-filter-layout" v-if="showSearch">
      <ElInput
        v-model="searchQuery"
        @input="debouncedSearch"
        placeholder="请输入关键词进行过滤"
        clearable
      >
        <template v-if="inputPrefix" #prefix>
          <ElIcon><Search /></ElIcon>
        </template>
      </ElInput>
      <ElButton v-if="showReset" @click="emit('reset')" circle type="primary" class="!text-white"
        ><ElIcon><Refresh /></ElIcon
      ></ElButton>
    </div>

    <ElTree
      class="flex-1 !bg-transparent w-full overflow-y-auto"
      :data="props.data || departmentStore.courseFileList"
      :props="treeProps"
      node-key="value"
      :expand-on-click-node="false"
      @node-click="handleTreeNodeClick"
      clearable
      ref="elTreeRef"
      :default-expand-all="true"
      :filter-node-method="filterNode"
      highlight-current
    >
    </ElTree>
  </div>
</template>
<script setup lang="ts">
import { debounce } from 'lodash-es';
import { Refresh, Search } from '@element-plus/icons-vue';
import type { TreeNodeData } from 'element-plus';
import { useDepartmentStore } from '@/stores/department';

const defaultTreeProps = {
  parent: 'parentId',
  value: 'id',
  label: 'title',
  children: 'children',
};

const departmentStore = useDepartmentStore();
const props = withDefaults(
  defineProps<{
    treeProps?: {
      parent: string;
      value: string;
      label: string;
      children: string;
    };
    showSearch?: boolean;
    showReset?: boolean;
    data?: TreeNodeData[];
    inputPrefix?: boolean;
  }>(),
  {
    showSearch: true,
    showReset: true,
    inputPrefix: false,
  },
);

const emit = defineEmits<{
  reset: [];
  nodeClick: [node: TreeNodeData];
}>();

const elTreeRef = ref();

const searchQuery = ref('');

const treeProps = computed(() => {
  return props.treeProps || defaultTreeProps;
});

const debouncedSearch = debounce((query: string) => {
  elTreeRef.value?.filter(query);
}, 300);

function filterNode(keyword: string, node: TreeNodeData) {
  // 如果关键词为空，则显示所有节点
  if (!keyword) return true;
  // 检查节点名称是否包含关键词（支持模糊匹配）
  return node.title?.includes(keyword);
}

function handleTreeNodeClick(node: TreeNodeData) {
  emit('nodeClick', node);
}

onMounted(() => {});
</script>
<style scoped lang="scss">
$bg: #fafafa;
$treeSelectBg: #e6eaf5;

.course-file-category-tree-layout {
  background: $bg;

  :deep(.el-tree) {
    .el-tree-node__expand-icon {
      margin-left: 20px;
    }

    .el-tree-node__content {
      height: 32px;

      &:hover {
        background-color: $treeSelectBg;
      }
    }

    .el-tree-node.is-current > .el-tree-node__content {
      background-color: $treeSelectBg;

      .el-tree-node__label {
        color: var(--el-color-primary);
      }
    }
  }
}
</style>
