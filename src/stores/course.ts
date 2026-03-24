import { defineStore } from 'pinia';
import { getCourseLevelService } from '@/api/modules/course';
import type { CourseLevel, CourseDetail } from '@/types/modules/api/course';
import type { Chapter } from '@/types/modules/course';
import type { ResourceType } from '@/types/modules/department';

type CourseInfo = {
  courseName: string;
  // 课程等级
  courseLevel: string[];
  // 授课形式
  courseType: number;
  // 授课周期
  courseCycle: string;
  // 课程封面
  courseCover: string;
  // 课程介绍
  courseIntroduce: string;
  // 选中教师
  selectedTeacher: any[];
  // 查看权限
  viewPermission: {
    radioVal: number;
    // 选中的部门
    selectedDepartment: any[];
    // 选中的角色
    selectedRole: any[];
  };
};

export const useCourseStore = defineStore('course', () => {
  // 课程列表
  const courseList = ref<CourseDetail[]>([]);

  // 课程信息
  const courseInfo = reactive<CourseInfo>({
    courseName: '',
    // 课程等级
    courseLevel: [],
    // 授课形式
    courseType: 0,
    // 授课周期
    courseCycle: '',
    // 课程封面
    courseCover: '',
    // 课程介绍
    courseIntroduce: '',
    // 选中教师
    selectedTeacher: [],
    // 查看权限
    viewPermission: {
      radioVal: 1,
      // 选中的部门
      selectedDepartment: [],
      // 选中的角色
      selectedRole: [],
    },
  });

  // 课件设置信息
  const coursewareInfo = ref<Chapter[]>([
    {
      chapterName: '',
      coursewareList: [
        {
          coursewareName: '',
          coursewareFile: [],
        },
      ],
    },
  ]);

  const courseLevelList = ref<CourseLevel[]>();

  async function getCourseLevel() {
    getCourseLevelService().then(res => {
      if (res.code === 0) {
        courseLevelList.value = res.data || [];
      }
    });
  }

  getCourseLevel();

  /**
   * 将前端数据结构转为接口所需结构
   */
  function convertCourseInfoToInterface() {
    let params;
    const {
      courseName: title,
      courseLevel,
      courseType: isOnlineCourse,
      courseCycle,
      courseCover: cover,
      courseIntroduce: content,
      selectedTeacher,
      viewPermission,
    } = courseInfo;
    const [courseId = '', gradeId = '', catId = ''] = courseLevel;

    // 授课周期，将日期格式转为字符串（el-picker的数据格式为["2026-03-05T16:00:00.000Z", "2026-03-06T16:00:00.000Z"]）
    const [startTime, endTime] = courseCycle;

    const {
      radioVal: openType,
      selectedRole: userList,
      selectedDepartment: deptCodes,
    } = viewPermission;

    const dirList: { title: string; children: { title: string; fileList: ResourceType[] }[] }[] =
      [];
    coursewareInfo.value.forEach(chapter => {
      const data: { title: string; children: { title: string; fileList: ResourceType[] }[] } = {
        title: '',
        children: [],
      };
      const { chapterName: title, coursewareList } = chapter;

      data.title = title;
      coursewareList.forEach(courseware => {
        const { coursewareName: title, coursewareFile: fileList } = courseware;
        data.children.push({
          title,
          fileList,
        });
      });
      dirList.push(data);
    });

    params = {
      title,
      catId,
      content,
      isOnlineCourse,
      startTime,
      endTime,
      cover,
      gradeId,
      openType,
      userList,
      courseId,
      dirList,
      state: 0,
      gradeArr: courseLevel,
      // 必传参数
      isMust: false,
      personList: [],
      liveList: [],
      deptCodes,
    };

    return params;
  }

  /**
   * 将接口返回结构转为前端展示结构
   */
  function convertInterfaceToCourseInfo(data: CourseDetail) {
    if (!data) return;

    // 1. 恢复课程基础信息
    courseInfo.id = data.id || '';
    courseInfo.courseName = data.title || '';
    courseInfo.courseLevel = data.gradeArr || [];
    courseInfo.courseCover = data.cover || '';
    courseInfo.courseType = Number(data.isOnlineCourse);
    courseInfo.courseIntroduce = data.contentText || '';
    courseInfo.viewPermission.radioVal = data.openType || 1;
    courseInfo.viewPermission.selectedRole = data.userList || [];
    courseInfo.viewPermission.selectedDepartment = data.deptCodes || [];

    // 2. 恢复课件/目录信息
    if (data.dirList && Array.isArray(data.dirList)) {
      coursewareInfo.value = data.dirList.map((chapter: any) => {
        return {
          chapterName: chapter.title || '',
          coursewareList: (chapter.children || []).map((courseware: any) => {
            return {
              coursewareName: courseware.title || '',
              coursewareFile: courseware.fileList || [],
            };
          }),
        };
      });
    }
  }

  return {
    courseList,
    courseInfo,
    coursewareInfo,
    courseLevelList,
    convertCourseInfoToInterface,
    convertInterfaceToCourseInfo,
  };
});
