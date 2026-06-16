import { defineStore } from 'pinia';
import {
  GetDepartmentService,
  GetDicValueTreeService,
  GetCourseTeacherListService,
  GetDepartmentListService,
} from '@/api';
import type { SelectedUserType } from '@/types/modules/department';
import type {
  UserRecord,
  DepartmentType,
  UserState,
  CourseCatalogData,
  ResourceList,
  CourseCatalogResponse,
  PageParamsType,
} from '@/types/modules/api/department';
import type {
  BCResource,
  SubjectToolResourceInfo,
  PracticeResourceInfo,
} from '@/types/modules/department';

const useDepartmentStore = defineStore('department', () => {
  // 部门列表
  const department = ref<DepartmentType[]>([]);

  // 部门列表loading
  const departmentLoading = ref(false);

  // 用户列表
  const userList = ref<UserRecord[]>([]);

  // 用户总量
  const userTotal = ref(0);

  // 课程文件分类列表
  const courseFileList = ref<CourseCatalogData>([]);

  // 当前平台等级树的唯一 id
  const courseFileId = ref('');

  // 系统资源列表
  const systemResourceList = ref<
    Array<BCResource | SubjectToolResourceInfo | PracticeResourceInfo>
  >([]);

  // 资源总量
  const resourceTotal = ref(0);

  // 展开的部门
  const expandedKeys = ref<string[]>([]);

  // 选中的部门
  const selectedDepartment = ref<string[]>([]);

  // 选中的人员
  const selectedPerson = ref<SelectedUserType[]>([]);

  // 选中的资源
  const selectedResource = ref<ResourceList>([]);

  // 用户状态列表
  const userStateList = ref<UserState[] | null>([]);

  // 关联教师列表
  const courseTeacherList = ref<any[]>([]);

  const courseTeacherTotal = ref(0);

  async function getDepartment() {
    departmentLoading.value = true;
    const res = await GetDepartmentListService();
    if (res.code === 0) {
      departmentLoading.value = false;
      setDepartment(res.data!);
    }
  }

  function setDepartment(departmentParam: DepartmentType[]) {
    department.value = departmentParam;
  }

  async function getCourseFileList() {
    try {
      const res = await GetDicValueTreeService({
        dicCode: 'course_file_catalog',
      });
      const data = res.data as CourseCatalogData;
      if (data) {
        const platform = data.find((item) => item.title === import.meta.env.VITE_PLATFORM_NAME);
        courseFileId.value = platform?.id || '';
        courseFileList.value = platform?.children || [];
      }
    } catch {
      courseFileList.value = [];
    }
  }

  return {
    department,
    departmentLoading,
    userList,
    courseFileList,
    courseFileId,
    systemResourceList,
    userTotal,
    resourceTotal,
    expandedKeys,
    setDepartment,
    getDepartment,
    selectedDepartment,
    selectedPerson,
    selectedResource,
    userStateList,
    courseTeacherList,
    courseTeacherTotal,
    getCourseFileList,
  };
});

export { useDepartmentStore };
