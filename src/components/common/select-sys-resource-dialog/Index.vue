<template>
  <div class="select-sys-resource-dialog-layout">
    <ElDialog
      destroy-on-close
      class="!w-[80%] max-h-[840px]"
      v-model="dialogVisible"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
      :top="top"
      @close="handleResetParams"
    >
      <template #header>
        <div class="flex items-center justify-between">
          <div class="text-2xl font-medium">{{ title }}</div>
          <ElIcon class="!text-2xl cursor-pointer hover:opacity-80" @click="handleClose"
            ><Close
          /></ElIcon>
        </div>
      </template>
      <div
        class="flex flex-row justify-between gap-6 border max-h-[744px] min-h-[744px] border-solid dialog-content border-[#f3f3f3] rounded-lg"
      >
        <div class="flex items-center gap-3 tree-layout">
          <CourseFileCategoryTree @reset="handleTreeReset" @node-click="handleTreeNodeClick" />
        </div>

        <div class="flex flex-col justify-between flex-1 right-main">
          <div class="flex flex-col gap-4 mt-6 list-layout">
            <div class="flex gap-4 search-layout">
              <ElInput
                class="max-w-52"
                v-if="props.showNameSelect"
                placeholder="请输入资源名称"
                v-model="searchKeyword"
                @input="debounceSearch"
                clearable
                @clear="systemResourceListParams.params.title = ''"
              ></ElInput>
              <ElButton
                type="primary"
                :disabled="!selectedResource.length"
                @click="handleConfirm"
                class="!text-white"
                >{{
                  selectedResource.length ? `确认${selectedResource.length}项` : '请勾选'
                }}</ElButton
              >
            </div>
            <div class="table-layout min-h-[570px] max-h-[570px] max-w-[1224px]">
              <ElTable
                v-loading="loading"
                max-height="35.625rem"
                @select="handleSelect"
                @select-all="handleSelectAll"
                border
                :data="systemResourceList"
                :header-cell-style="{ backgroundColor: '#f2f3f5' }"
                :row-key="(row) => row.id"
              >
                <ElTableColumn
                  reserve-selection
                  align="center"
                  type="selection"
                  width="55"
                ></ElTableColumn>
                <ElTableColumn
                  show-overflow-tooltip
                  align="center"
                  label="资源名称"
                  prop="title"
                ></ElTableColumn>
                <ElTableColumn align="center" label="资源大小" prop="fileSize"></ElTableColumn>
                <ElTableColumn
                  align="center"
                  label="资源类型"
                  prop="fileType_dictText"
                ></ElTableColumn>
              </ElTable>
            </div>
          </div>

          <div class="mb-6 pagination-layout">
            <CommonPagination
              v-if="showPagination"
              :current-page="systemResourceListParams.current"
              :page-size="systemResourceListParams.size"
              :total="resourceTotal"
              @current-change="handleCurrentChange"
              @size-change="handleSizeChange"
            />
          </div>
        </div>
      </div>
    </ElDialog>
  </div>
</template>
<script setup lang="ts">
import dayjs from 'dayjs';
import { debounce, cloneDeep } from 'lodash-es';
import { storeToRefs } from 'pinia';
import { Close } from '@element-plus/icons-vue';
import type { TreeNodeData } from 'element-plus';
import { useDepartmentStore } from '@/stores';
import CommonPagination from '../pagination/Index.vue';
import type { ResourceListParamsType, ResourceList } from '@/types/modules/api/department';
import CourseFileCategoryTree from '@/components/common/course-file-category-tree/Index.vue';
import { getSysResourceListService } from '@/api/modules/sysResource';
import { SysResourceType } from '@/utils/statusMap.ts';

const departmentStore = useDepartmentStore();
const {
  systemResourceList,
  resourceTotal,
  selectedResource: storeSelectedResource,
} = storeToRefs(departmentStore);

const props = withDefaults(
  defineProps<{
    showPagination?: boolean;
    top?: string;
    title: string;
    treeProps?: {
      parent: string;
      value: string;
      label: string;
      children: string;
    };
    sysResourceType: string;
    showNameSelect?: boolean;
    courseware?: any;
  }>(),
  {
    // 是否显示分页
    showPagination: true,
    top: '6vh',
    showNameSelect: true,
  },
);

const emit = defineEmits<{
  select: [];
}>();

const dialogVisible = ref<boolean>(false);
const loading = ref<boolean>(false);
const searchKeyword = ref<string>('');
const selectedResource = ref<ResourceList>(cloneDeep(storeSelectedResource.value || []));

const systemResourceListParams = ref<ResourceListParamsType>({
  current: 1,
  size: 10,
  t: dayjs().valueOf(),
  params: {
    fileType: props.sysResourceType || '',
    includeFileTypes: [],
    platformName: '',
    queryTmpl: props.sysResourceType === SysResourceType.EXERCISE ? 2 : 0,
  },
});

function changeDialogVisible(value: boolean) {
  nextTick(() => {
    dialogVisible.value = value;
  });

  if (value) {
    // 获取前先更新fileType和queryTmpl，并重置分页
    systemResourceListParams.value.params.fileType = props.sysResourceType;
    systemResourceListParams.value.params.queryTmpl =
      props.sysResourceType === SysResourceType.EXERCISE ? 2 : 0;
    systemResourceListParams.value.current = 1;

    if (!props.sysResourceType) {
      // 将数据置空
      systemResourceList.value = [];
      resourceTotal.value = 0;
      return;
    }

    getResourceList();
  }
}

function handleTreeReset() {
  systemResourceListParams.value.params.catId = '';
  getResourceList();
}

function handleResetParams() {
  systemResourceListParams.value.current = 1;
  systemResourceListParams.value.size = 10;
  systemResourceListParams.value.t = dayjs().valueOf();
}

function handleTreeNodeClick(node: TreeNodeData) {
  systemResourceListParams.value.params.catId = node.value || node.id || '';
  // 修改请求参数
  getResourceList();
}

function handleSearchKeywordChange(value: string) {
  systemResourceListParams.value.params.title = value;
  getResourceList();
}

const debounceSearch = debounce(handleSearchKeywordChange, 300);

function handleSelectAll(selection: ResourceList) {
  selectedResource.value = selection;
}

function handleSelect(selection: ResourceList) {
  selectedResource.value = selection;
}

function handleConfirm() {
  if (!selectedResource.value.length) {
    return;
  }
  // 将勾选的内容更新到store中
  storeSelectedResource.value = cloneDeep(selectedResource.value);

  selectedResource.value = [];

  emit('select');

  changeDialogVisible(false);
}

function handleClose() {
  handleResetParams();
  changeDialogVisible(false);
}

/**
 * 处理页码变化
 * @param page 页码
 */
function handleCurrentChange(page: number) {
  systemResourceListParams.value.current = page;
  getResourceList();
}

/**
 * 处理每页数量变化
 * @param size 每页数量
 */
function handleSizeChange(size: number) {
  systemResourceListParams.value.size = size;
  systemResourceListParams.value.current = 1; // 重置为第一页
  getResourceList();
}

function getResourceList() {
  loading.value = true;
  getSysResourceListService(systemResourceListParams.value)
    .then((res) => {
      if (res.code === 0) {
        systemResourceList.value = res.data?.records || [];
        resourceTotal.value = res.data?.total || 0;
      }
    })
    .finally(() => {
      nextTick(() => {
        loading.value = false;
      });
    });
}

onMounted(() => {});

defineExpose({ changeDialogVisible });
</script>
<style scoped lang="scss">
.select-sys-resource-dialog-layout {
  :deep(.el-overlay-dialog) {
    overflow: hidden;
  }
}
</style>
