import { defineStore } from 'pinia';
import { GetDepartmentService } from '@/api';
import type { DepartmentType, SelectedUserType } from '@/types/modules/department';

const useDepartmentStore = defineStore('department', () => {
  // 部门列表
  const department = ref<DepartmentType[]>([]);

  // 展开的部门
  const expandedKeys = ref<string[]>([]);

  // 选中的部门
  const selectedDepartment = ref<string[]>([]);

  // 选中的人员
  const selectedPerson = ref<SelectedUserType[]>([]);

  async function getDepartment() {
    const res = await GetDepartmentService();
    setDepartment(res.data);
  }

  function setDepartment(departmentParam: any[]) {
    department.value = departmentParam;
  }

  return {
    department,
    expandedKeys,
    setDepartment,
    getDepartment,
    selectedDepartment,
    selectedPerson,
  };
});

export { useDepartmentStore };
