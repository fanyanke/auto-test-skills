<template>
  <div class="select-user-dialog-layout">
    <ElDialog
      class="!w-[80%]"
      v-model="dialogVisible"
      title="选择用户"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false"
      :top="top"
      @close="handleResetParams"
    >
      <template #header>
        <div class="flex items-center justify-between">
          <div class="text-2xl font-medium">选择用户</div>
          <ElIcon class="!text-2xl cursor-pointer hover:opacity-80" @click="handleClose"
            ><Close
          /></ElIcon>
        </div>
      </template>
      <div class="flex flex-col gap-4 dialog-content">
        <div class="flex items-center gap-3 search-layout">
          <ElSelect
            v-model="userState"
            @change="handleUserStateChange"
            class="max-w-52"
            v-if="props.userStateSelect"
            placeholder="请选择用户状态"
          >
            <ElOption
              v-for="item in userStateList"
              :key="item.id"
              :label="item.title"
              :value="item.value"
            ></ElOption>
          </ElSelect>
          <ElTreeSelect
            class="max-w-52"
            v-if="props.userDeptSelect"
            placeholder="请选择用户部门"
            :data="departmentStore.department"
            :props="treeProps"
            lazy
            node-key="deptCode"
            :load="loadChildrenNode"
            :expand-on-click-node="false"
            @node-click="handleTreeNodeClick"
            clearable
            @clear="handleTreeClear"
            v-model="userListParams.params.deptCode"
            ref="selectTreeRef"
          >
          </ElTreeSelect>
          <ElInput
            class="max-w-52"
            v-if="props.userNameSelect"
            placeholder="账号/姓名"
            v-model="searchKeyword"
            @input="debounceSearch"
            clearable
            @clear="userListParams.params.userName = ''"
          ></ElInput>
          <ElButton type="primary" @click="handleConfirm">{{
            selectedPersonPage.length ? `确认${selectedPersonPage.length}项` : '请勾选用户'
          }}</ElButton>
        </div>

        <div class="user-list-layout min-h-[540px] max-h-[540px]">
          <ElTable
            v-loading="loading"
            max-height="33.75rem"
            @select="handleSelect"
            @select-all="handleSelectAll"
            border
            :data="role === 'student' ? userList : courseTeacherList"
            :header-cell-style="{ backgroundColor: '#f2f3f5' }"
            :row-key="(row) => row.id"
          >
            <slot name="table-data">
              <ElTableColumn
                reserve-selection
                align="center"
                type="selection"
                width="55"
              ></ElTableColumn>
              <ElTableColumn
                show-overflow-tooltip
                align="center"
                label="账号"
                prop="userName"
              ></ElTableColumn>
              <ElTableColumn align="center" label="姓名" prop="realName"></ElTableColumn>
              <ElTableColumn align="center" label="手机号" prop="mobile"></ElTableColumn>
              <ElTableColumn
                show-overflow-tooltip
                align="center"
                label="邮箱"
                prop="email"
              ></ElTableColumn>
              <ElTableColumn
                show-overflow-tooltip
                align="center"
                label="状态"
                prop="state_dictText"
              ></ElTableColumn>
            </slot>
          </ElTable>
        </div>

        <div class="pagination-layout">
          <CommonPagination
            v-if="showPagination"
            :current-page="userListParams.current"
            :page-size="userListParams.size"
            :total="props.role === 'teacher' ? courseTeacherTotal : userTotal"
            @current-change="handleCurrentChange"
            @size-change="handleSizeChange"
          />
        </div>
      </div>
    </ElDialog>
  </div>
</template>
<script setup lang="ts">
import { debounce } from 'lodash-es';
import { storeToRefs } from 'pinia';
import { Close } from '@element-plus/icons-vue';
import type { TreeNodeData, ElTreeSelect } from 'element-plus';
import { useDepartmentStore, useCourseStore } from '@/stores';
import {
  GetUserListService,
  GetDicValueTreeService,
  GetDepartmentChildrenService,
  GetCourseTeacherListService,
} from '@/api';
import CommonPagination from '../pagination/Index.vue';
import type { UserListParamsType, UserRecord } from '@/types/modules/api/department';
import type { SelectedUserType } from '@/types/modules/department';
import type { DepartmentType } from '@/types/modules/api/department';

const departmentStore = useDepartmentStore();
const courseStore = useCourseStore();
const {
  selectedPerson,
  userList,
  userStateList,
  userTotal,
  courseTeacherList,
  courseTeacherTotal,
} = storeToRefs(departmentStore);
const { courseInfo } = storeToRefs(courseStore);

const defaultTreeProps = {
  label: 'deptName',
  children: 'children',
  isLeaf: 'isLeaf',
};

const props = withDefaults(
  defineProps<{
    userStateSelect?: boolean;
    userDeptSelect?: boolean;
    userNameSelect?: boolean;
    showPagination?: boolean;
    top?: string;
    treeProps?: {
      label: string;
      children: string;
      isLeaf: string;
    };
    role?: 'teacher' | 'student';
  }>(),
  {
    // 是否显示用户状态筛选
    userStateSelect: true,
    // 是否显示用户部门筛选
    userDeptSelect: true,
    // 是否显示用户名字筛选
    userNameSelect: true,
    // 是否显示分页
    showPagination: true,
    top: '12vh',
    role: 'student',
  },
);

const emit = defineEmits<{}>();

const dialogVisible = ref<boolean>(false);
// 页面级的选中内容，这个只用于页面展示，只有点击确定才会将这个状态更新到store中，如果点击取消需要重置这个状态
const selectedPersonPage = ref<SelectedUserType[]>(
  props.role === 'student'
    ? [...courseInfo.value.viewPermission.selectedRole]
    : [...courseInfo.value.selectedTeacher],
);
const loading = ref<boolean>(false);
const searchKeyword = ref<string>('');
const userState = ref<string>('');

const userListParams = ref<UserListParamsType>({
  current: 1,
  size: 10,
  t: Date.now(),
  params: {
    deptCode: '',
    excludeDeparts: [],
    excludeGroups: [],
    excludes: [],
    state: '0',
    userName: '',
  },
});

const treeProps = computed(() => {
  return props.treeProps || defaultTreeProps;
});

function changeDialogVisible(value: boolean) {
  dialogVisible.value = value;
}

function handleResetParams() {
  userListParams.value.current = 1;
  userListParams.value.size = 10;
  userListParams.value.t = Date.now();
  userListParams.value.params.deptCode = '';
  userListParams.value.params.excludeDeparts = [];
  userListParams.value.params.excludeGroups = [];
  userListParams.value.params.excludes = [];
  userListParams.value.params.state = '0';
  userListParams.value.params.userName = '';
  userListParams.value.params.username = '';
}

function handleUserStateChange(val: '0' | '1' | '2') {
  userListParams.value.params.state = val;
  getUserList();
}

/**
 * 懒加载子节点函数
 * 当树节点展开时动态加载其子部门数据，支持根节点特殊处理和异常容错
 * @param {TreeNodeData} node - 当前需要加载子节点的父节点
 * @param {(data: TreeNodeData[]) => void} resolve - 加载完成后的回调函数，传入子节点数组
 */
async function loadChildrenNode(node: TreeNodeData, resolve: (data: TreeNodeData[]) => void) {
  // 非根节点：通过 API 请求加载子部门数据
  try {
    // 获取当前节点的部门编码
    const deptCode = node?.data?.deptCode || '';
    if (!deptCode) return;
    // 调用后端服务获取子部门列表
    const response = await GetDepartmentChildrenService(deptCode);
    let data: DepartmentType[] = [];

    // 判断接口响应是否成功（code 为 0 表示成功）
    if (response.code === 0) {
      data = response.data;
    }

    // 将原始数据转换为树节点所需格式，标记是否为叶子节点
    const children = data.map((item: DepartmentType) => {
      return {
        ...item,
        // 如果有子节点则标记为非叶子节点，否则为叶子节点
        isLeaf: !item.hasChildren,
        // 初始化子节点数组为空，后续按需加载
        children: [],
      };
    });

    // 将处理后的子节点数据返回给树组件
    resolve(children);
  } catch (error) {
    // 捕获异常并返回空数组，防止因单次加载失败导致树组件卡死
    resolve([]);
  }
}

function handleTreeNodeClick(node: TreeNodeData) {
  const { value } = node;

  // 修改请求参数
  userListParams.value.params.deptCode = value;
  getUserList();
}

function handleTreeClear() {
  userListParams.value.params.deptCode = '';
  getUserList();
}

function handleSearchKeywordChange(value: string) {
  userListParams.value.params.userName = value;
  getUserList();
}

const debounceSearch = debounce(handleSearchKeywordChange, 300);

function updateSelectedPerson(selection: UserRecord[]) {
  const selected = selection.map((item: UserRecord) => {
    return { userId: item.id, realName: item.realName };
  });
  selectedPersonPage.value = selected;
}

function resetSelectedPerson() {
  selectedPersonPage.value = [...courseInfo.value.viewPermission.selectedRole];
  courseInfo.value.viewPermission.selectedRole = [];
}

function handleSelectAll(selection: UserRecord[]) {
  updateSelectedPerson(selection);
}

function handleSelect(selection: UserRecord[]) {
  updateSelectedPerson(selection);
}

function handleConfirm() {
  if (!selectedPersonPage.value.length) {
    ElMessage.warning('请勾选用户');
    return;
  }
  if (props.role === 'student') {
    courseInfo.value.viewPermission.selectedRole = selectedPersonPage.value;
  } else if (props.role === 'teacher') {
    courseInfo.value.selectedTeacher = selectedPersonPage.value;
  }
  changeDialogVisible(false);
}

function handleClose() {
  resetSelectedPerson();
  handleResetParams();
  changeDialogVisible(false);
}

/**
 * 处理页码变化
 * @param page 页码
 */
function handleCurrentChange(page: number) {
  userListParams.value.current = page;
  getUserList();
}

/**
 * 处理每页数量变化
 * @param size 每页数量
 */
function handleSizeChange(size: number) {
  userListParams.value.size = size;
  userListParams.value.current = 1; // 重置为第一页
  getUserList();
}

function getUserList() {
  loading.value = true;
  const GetListService =
    props.role === 'teacher' ? GetCourseTeacherListService : GetUserListService;

  const params = userListParams.value;
  props.role === 'teacher' && (params.params = { userName: params.params.userName });

  GetListService(userListParams.value)
    .then((res) => {
      if (props.role === 'teacher') {
        courseTeacherList.value = res.data?.records || [];
        courseTeacherTotal.value = res.data?.total || 0;
      } else if (props.role === 'student') {
        userList.value = res.data?.records || [];
        userTotal.value = res.data?.total || 0;
      }
    })
    .finally(() => {
      nextTick(() => {
        loading.value = false;
      });
    });
}

onMounted(() => {
  props.userDeptSelect &&
    GetDicValueTreeService().then((res) => {
      userStateList.value = res.data || [];
      userState.value = res.data?.[0]?.value || '';
    });
  getUserList();
});

defineExpose({ changeDialogVisible });
</script>
<style scoped lang="scss"></style>
