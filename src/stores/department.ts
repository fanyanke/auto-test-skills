import { defineStore } from 'pinia';
import { GetDepartmentService, GetDicValueTreeService, GetCourseTeacherListService } from '@/api';
import type { SelectedUserType } from '@/types/modules/department';
import type {
  UserRecord,
  DepartmentType,
  UserState,
  CourseCatalogData,
  ResourceList,
  CourseCatalogResponse,
} from '@/types/modules/api/department';
import type {
  BCResource,
  SubjectToolResourceInfo,
  PracticeResourceInfo,
} from '@/types/modules/department';

const useDepartmentStore = defineStore('department', () => {
  // 部门列表
  const department = ref<DepartmentType[]>([]);

  // 用户列表
  const userList = ref<UserRecord[]>([]);

  // 用户总量
  const userTotal = ref(0);

  // 课程文件分类列表
  const courseFileList = ref<CourseCatalogData>([]);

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

  async function getDepartment() {
    const res = await GetDepartmentService();
    setDepartment(res.data);
  }

  function setDepartment(departmentParam: any[]) {
    department.value = departmentParam;
  }

  async function getCourseFileList() {
    GetDicValueTreeService({
      dicCode: 'course_file_catalog',
    }).then(res => {
      courseFileList.value = res.data || [];
    });
  }

  function getCourseTeacherList() {
    GetCourseTeacherListService().then(res => {
      courseTeacherList.value = res.data || [];
    });
  }

  return {
    department,
    userList,
    courseFileList,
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
    getCourseFileList,
    getCourseTeacherList,
  };
});

export { useDepartmentStore };
