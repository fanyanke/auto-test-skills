<template>
  <div class="flex flex-col gap-4 department-role-selector-layout">
    <ElCard v-if="showDepartmentCard" header="参与机构范围">
      <div class="flex flex-col gap-2 p-3 bg-white search-layout">
        <ElCheckbox
          v-model:checked="checked"
          @change="
            (val) => {
              checked = val as boolean;
            }
          "
          label="级联选择下级"
        >
        </ElCheckbox>
        <ElInput
          placeholder="请输入关键词进行过滤"
          v-model="searchKeyword"
          @input="debouncedHandleSearchKeywordChange"
        />
      </div>
      <div class="mt-4 tree-layout" v-loading="departmentLoading">
        <ElTree
          :data="departmentStore.department"
          :props="treeProps"
          node-key="deptCode"
          :load="loadChildrenNode"
          :default-checked-keys="courseInfo.viewPermission.selectedDepartment"
          :default-expanded-keys="expandedKeys"
          show-checkbox
          @check-change="handleTreeCheckChange"
          :filter-node-method="filterNode"
          :check-strictly="!checked"
          ref="treeRef"
        />
      </div>
    </ElCard>
    <ElCard v-if="showPersonCard" header="参与人员范围">
      <div class="btn-layout">
        <ElButton type="primary" plain @click="selectUserDialogRef?.changeDialogVisible(true)"
          >选择人员</ElButton
        >
        <ElButton type="danger" plain @click="courseInfo.viewPermission.selectedRole = []"
          >清楚所有</ElButton
        >
      </div>
      <div class="flex flex-row gap-2 mt-2 select-person-layout">
        <ElTag
          v-for="person in courseInfo.viewPermission.selectedRole"
          :key="person.userId"
          closable
          @close="handlePersonClose(person)"
          type="primary"
          effect="plain"
        >
          {{ person.realName }}
        </ElTag>
      </div>
    </ElCard>

    <SelectUserDialog ref="selectUserDialogRef"> </SelectUserDialog>
  </div>
</template>
<script setup lang="ts">
import { debounce } from 'lodash-es';
import { storeToRefs } from 'pinia';
import type { TreeNodeData, ElTree } from 'element-plus';
import { useDepartmentStore } from '@/stores/department';
import { useCourseStore } from '@/stores';

import { GetDepartmentChildrenService } from '@/api';
import SelectUserDialog from '@/components/common/select-user-dialog/Index.vue';
import type { DepartmentType } from '@/types/modules/api/department';
import type { SelectedUserType } from '@/types/modules/department';

const props = withDefaults(
  defineProps<{
    showDepartmentCard?: boolean;
    showPersonCard?: boolean;
    treeProps?: {
      label: string;
      children: string;
      isLeaf: string;
    };
  }>(),
  {
    showDepartmentCard: true,
    showPersonCard: true,
  },
);

const defaultTreeProps = {
  label: (data: any) => (data.departType === 3 && data.grade ? `${data.grade}${data.deptName}` : data.deptName),
  children: 'children',
  isLeaf: 'isLeaf',
};

const treeProps = computed(() => props.treeProps || defaultTreeProps);

const emit = defineEmits<{}>();

const departmentStore = useDepartmentStore();
const courseStore = useCourseStore();

const treeRef = ref<InstanceType<typeof ElTree>>();
const selectUserDialogRef = ref<InstanceType<typeof SelectUserDialog>>();

const { department, expandedKeys, selectedDepartment, selectedPerson, departmentLoading } =
  storeToRefs(departmentStore);
const { courseInfo } = storeToRefs(courseStore);
// 是否级联选择下级
const checked = ref(false);
const searchKeyword = ref('');

/**
 * 树节点过滤函数
 * 用于根据关键词过滤树形结构中的节点，仅显示名称包含关键词的节点
 * @param {string} keyword - 搜索关键词，为空时不过滤
 * @param {TreeNodeData} node - 当前待过滤的树节点对象
 * @returns {boolean} 如果节点应被显示则返回 true，否则返回 false
 */
function filterNode(keyword: string, node: TreeNodeData) {
  // 如果关键词为空，则显示所有节点
  if (!keyword) return true;
  // 检查节点名称是否包含关键词（支持模糊匹配）
  return node.deptName.includes(keyword);
}

/**
 * 懒加载子节点函数
 * 当树节点展开时动态加载其子部门数据，支持根节点特殊处理和异常容错
 * @param {TreeNodeData} node - 当前需要加载子节点的父节点
 * @param {(data: TreeNodeData[]) => void} resolve - 加载完成后的回调函数，传入子节点数组
 */
async function loadChildrenNode(node: TreeNodeData, resolve: (data: TreeNodeData[]) => void) {
  // 处理根节点（level 为 0）的特殊逻辑
  if (node.level === 0) {
    // 如果部门数据尚未加载或为空，直接返回空数组
    if (!department.value || department.value.length === 0) {
      resolve([]);
    } else {
      // 检测是否有已选中的部门，若有则触发路径回显逻辑
      if (courseInfo.value.viewPermission.selectedDepartment.length) {
        loadSelectedDepartmentsPath();
      }
    }
  } else {
    // 非根节点：通过 API 请求加载子部门数据
    try {
      // 获取当前节点的部门编码
      const deptCode = node?.data?.deptCode || '';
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
          isLeaf: item.hasChildren ? false : true,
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
}

/**
 * 加载已选中部门的路径并回显选中状态
 * 在组件挂载或数据更新后，自动展开并选中之前保存的部门节点
 */
async function loadSelectedDepartmentsPath() {
  // 如果没有选中的部门，则直接返回
  if (
    !courseInfo.value.viewPermission.selectedDepartment ||
    courseInfo.value.viewPermission.selectedDepartment.length === 0
  )
    return;

  try {
    // 等待 DOM 更新完成，确保树组件已就绪
    await nextTick();
    // 设置树组件的选中键值，恢复用户之前的选择状态
    treeRef.value?.setCheckedKeys(courseInfo.value.viewPermission.selectedDepartment);

    // 调用展开逻辑，逐级展开到选中的节点路径
    await expandToSelectedNodes();
  } catch (error) {
    // 捕获并记录回显过程中的错误，避免影响主流程
    console.error('回显加载失败:', error);
  } finally {
    // 预留清理逻辑位置（当前无需特殊处理）
  }
}

/**
 * 展开所有选中节点的路径
 * 遍历每个选中的部门编码，逐个加载并展开其祖先节点路径
 */
async function expandToSelectedNodes() {
  // 遍历所有选中的部门编码
  for (const deptCode of courseInfo.value.viewPermission.selectedDepartment) {
    // 对每个部门执行路径加载和展开操作
    await loadAndExpandPath(deptCode);
  }

  // 等待 DOM 更新，确保所有节点展开后再设置选中状态，避免渲染冲突
  await nextTick();
  // 再次确认选中状态，保证视觉与数据一致
  treeRef.value?.setCheckedKeys(courseInfo.value.viewPermission.selectedDepartment);
}

/**
 * 加载并展开指定部门节点的完整路径
 * 从根节点开始查找目标节点的路径，并逐级展开其所有父节点
 * @param {string} deptCode - 目标部门的唯一编码
 */
async function loadAndExpandPath(deptCode: string) {
  // 查找从根节点到目标节点的完整路径（包含所有祖先节点编码）
  const pathToLoad = (await findPathToNode(deptCode)) || [];

  // 遍历路径中的每个父节点（不包括目标节点本身），执行展开操作
  for (let i = 0; i < pathToLoad.length - 1; i++) {
    const parentCode = pathToLoad[i] || '';

    // 如果该父节点尚未在展开列表中，则添加到展开状态集合
    if (!expandedKeys.value.includes(parentCode)) {
      expandedKeys.value.push(parentCode);
    }

    // 获取树组件中对应的节点实例
    const node = treeRef.value?.getNode(parentCode);
    // 手动设置节点为展开状态，确保 UI 立即响应
    if (node) {
      node.expanded = true;
    }
  }
}

/**
 * 查找目标节点在树结构中的完整路径
 * 优先在已加载的内存数据中递归查找，若未找到则动态加载缺失的子节点继续搜索
 * @param {string} deptCode - 目标部门的唯一编码
 * @returns {Promise<string[] | null>} 返回从根节点到目标节点的路径编码数组，未找到则返回 null
 */
async function findPathToNode(deptCode: string): Promise<string[] | null> {
  /**
   * 内部递归函数：在当前节点数组中深度优先搜索目标节点
   * @param {TreeNodeData[]} nodes - 当前层级的节点数组
   * @param {string} target - 目标部门编码
   * @param {string[]} currentPath - 当前已累积的路径
   * @returns {string[] | null} 找到的路径或 null
   */
  const findInTree = (
    nodes: TreeNodeData[],
    target: string,
    currentPath: string[] = [],
  ): string[] | null => {
    for (const node of nodes) {
      // 构建新路径：当前路径 + 当前节点编码
      const newPath: string[] = [...currentPath, node.deptCode];

      // 如果当前节点即为目标节点，返回完整路径
      if (node.deptCode === target) {
        return newPath;
      }

      // 如果当前节点有子节点，则递归进入子树继续查找
      if (node.children && node.children.length > 0) {
        const result: string[] | null = findInTree(node.children, target, newPath);
        // 若在子树中找到目标，直接返回结果
        if (result) return result;
      }
    }
    // 当前层级未找到目标，返回 null
    return null;
  };

  // 第一步：在已加载的根部门数据中尝试查找
  let foundPath = findInTree(department.value, deptCode);
  if (foundPath) {
    return foundPath;
  }

  // 第二步：若内存中未找到，说明目标节点位于未加载的子树中，需递归加载并搜索
  return await loadPathRecursively(deptCode);
}

/**
 * 递归加载子节点并查找目标路径
 * 当目标节点不在已加载数据中时，动态加载其祖先节点的子数据，直至找到目标
 * @param {string} deptCode - 目标部门编码
 * @param {TreeNodeData[] | null} currentNodes - 当前处理的节点数组（默认为根节点）
 * @param {string[]} currentPath - 当前已累积的路径
 * @returns {Promise<string[] | null>} 找到的路径或 null
 */
async function loadPathRecursively(
  deptCode: string,
  currentNodes = null,
  currentPath: string[] = [],
): Promise<string[] | null> {
  // 确定当前要遍历的节点集合（首次调用时为根节点）
  const nodes = (currentNodes || department.value) as TreeNodeData[];

  for (const node of nodes) {
    // 更新路径：加入当前节点编码
    const newPath = [...currentPath, node.deptCode];

    // 如果当前节点就是目标节点，返回完整路径
    if (node.deptCode === deptCode) {
      return newPath;
    }

    // 如果当前节点是非叶子节点且子节点尚未加载，则发起异步请求加载
    if (!node.isLeaf && (!node.children || node.children.length === 0)) {
      try {
        // 调用 API 获取子部门数据
        const response = await GetDepartmentChildrenService(node.deptCode);
        // 将返回数据格式化为树节点结构并赋值给当前节点的 children 属性
        node.children = response.data.map((item) => ({
          ...item,
          isLeaf: item.hasChildren ? false : true,
          children: [],
        }));
      } catch (error) {
        // 记录加载失败错误，跳过该分支继续搜索其他路径
        console.error('加载子节点失败:', error);
        continue;
      }
    }

    // 如果当前节点已有子节点（无论是预加载还是刚加载），则递归深入子树查找
    if (node.children && node.children.length > 0) {
      const result = await loadPathRecursively(deptCode, node.children, newPath);
      // 若在子树中找到目标路径，立即向上返回
      if (result) return result;
    }
  }

  // 所有分支均未找到目标节点，返回 null
  return null;
}

// 创建防抖版本的搜索关键词变化处理函数，延迟 300ms 执行以避免频繁触发
const debouncedHandleSearchKeywordChange = debounce(handleSearchKeywordChange, 300);

/**
 * 处理搜索关键词变化
 * 调用树组件的过滤方法，实时筛选显示匹配的节点
 * @param {string} val - 用户输入的搜索关键词
 */
function handleSearchKeywordChange(val: string) {
  // 执行树组件内置的节点过滤逻辑
  treeRef.value?.filter(val);
}

/**
 * 处理树节点复选框状态变化
 * 同步树组件的选中状态到全局 store，保持数据一致性
 */
function handleTreeCheckChange() {
  // 获取树组件中所有被选中的节点键值（部门编码）
  const checkedKeys = treeRef.value?.getCheckedKeys() || [];
  // 将选中结果更新到响应式状态中，供其他组件使用
  courseInfo.value.viewPermission.selectedDepartment = checkedKeys as string[];
}

function handlePersonClose(person: SelectedUserType) {
  courseInfo.value.viewPermission.selectedRole =
    courseInfo.value.viewPermission.selectedRole.filter((item) => item.userId !== person.userId);
}

onMounted(() => {
  departmentStore.getDepartment();
});
</script>
<style scoped lang="scss">
.department-role-selector-layout {
  .el-card {
    background-color: #fafafa;
    .el-card__body {
      .tree-layout {
        .el-tree {
          padding: 12px 6px;
        }
      }
    }
  }
}
</style>
