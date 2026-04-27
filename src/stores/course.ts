import { defineStore } from 'pinia';
import { getCourseLevelService, getBCCoursewareDetailService } from '@/api/modules/course';
import type { CourseLevel, CourseDetail, GiveLessonDataType } from '@/types/modules/api/course';
import type { Chapter } from '@/types/modules/course';
import type { BCResource, ResourceType } from '@/types/modules/department';
import dayjs from 'dayjs';
import { SysResourceType } from '@/utils/statusMap';

type CourseInfo = {
  id?: string;
  courseName: string;
  // 课程等级
  courseLevel: string[];
  // 课程类别
  courseCategory: number;
  // 授课形式
  courseType: number;
  // 授课周期
  courseCycle: string[];
  // 课程封面
  courseCover: string;
  // 课程介绍
  courseIntroduce: string;
  // 选中教师
  selectedTeacher: { userId: string; realName: string }[];
  // 查看权限
  viewPermission: {
    radioVal: number;
    // 选中的部门
    selectedDepartment: any[];
    // 选中的角色
    selectedRole: { userId: string; realName: string }[];
  };
  // 课时数
  periods: number;
  // 参与人数
  participantCount: number;
  // 完成度
  completionRate: number;
};

export const useCourseStore = defineStore(
  'course',
  () => {
    // 课程列表
    const courseList = ref<CourseDetail[]>([]);

    // 课程信息
    const courseInfo = reactive<CourseInfo>({
      courseName: '',
      // 课程等级
      courseLevel: [],
      // 课程类别
      courseCategory: 2,
      // 授课形式
      courseType: 0,
      // 授课周期
      courseCycle: [],
      // 课时数
      periods: 0,
      // 参与人数
      participantCount: 0,
      // 完成度
      completionRate: 0,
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

    // 课件的编创资源信息
    const BCCoursewareList = ref<BCResource[]>([]);

    // 课程等级列表
    const courseLevelList = ref<CourseLevel[]>();

    // 授课班级列表
    const teachingClassList = ref<GiveLessonDataType[]>();

    /**
     * 课程资源数量计算属性
     */
    const courseResourceCountComputed = computed(() => {
      return coursewareInfo.value.reduce((acc, chapter) => {
        return (
          acc +
          chapter.coursewareList.reduce((acc, courseware) => {
            return acc + courseware.coursewareFile.length;
          }, 0)
        );
      }, 0);
    });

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
      let params: any;
      const {
        courseName: title,
        courseLevel,
        courseCategory,
        courseType: isOnlineCourse,
        courseCycle,
        courseCover: cover,
        courseIntroduce: content,
        selectedTeacher,
        viewPermission,
        id,
      } = courseInfo;
      const [courseId = '', gradeId = '', catId = ''] = courseLevel;

      // 授课周期，将日期格式转为字符串（el-picker的数据格式为["2026-03-05T16:00:00.000Z", "2026-03-06T16:00:00.000Z"]），需要转为"2026-03-05"和"2026-03-06"
      const [startTime = '', endTime = ''] = (courseCycle || []).map(item =>
        item ? dayjs(item).format('YYYY-MM-DD HH:mm:ss') : '',
      );

      const teacherIds = selectedTeacher.map(item => item.userId);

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
          // 移除id属性，替换为fileId
          fileList.forEach(file => {
            file.fileId = file.id;
            delete file.id;
          });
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
        courseCategory,
        isOnlineCourse,
        startTime,
        endTime,
        cover,
        teacherIds,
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

      if (id) {
        params.id = id;
      }

      return params;
    }

    /**
     * 将接口返回结构转为前端展示结构
     */
    async function convertInterfaceToCourseInfo(data: CourseDetail) {
      if (!data) return;

      const res = await getBCCoursewareDetailService(data.id!);
      if (res.data && res.data.dirList) {
        BCCoursewareList.value = collectAllFiles(res.data.dirList);
      }

      // 1. 恢复课程基础信息
      courseInfo.id = data.id || '';
      courseInfo.courseName = data.title || '';
      courseInfo.courseLevel = data.gradeArr || [data.courseId, data.gradeId, data.catId];
      courseInfo.courseCover = data.cover || '';
      courseInfo.courseType = Number(data.isOnlineCourse);
      courseInfo.courseIntroduce = data.contentText || '';
      courseInfo.selectedTeacher =
        data.teacherList?.map(item => {
          return {
            userId: item.teacherId,
            realName: item.teacherName,
          };
        }) || [];

      // 恢复授课周期，适配 el-picker
      if (data.startTime && data.endTime) {
        courseInfo.courseCycle = [data.startTime, data.endTime];
      } else {
        courseInfo.courseCycle = [];
      }

      // 2. 恢复权限设置
      courseInfo.viewPermission.radioVal = data.openType || 1;
      courseInfo.viewPermission.selectedRole =
        data.userList?.map(item => {
          return {
            userId: item.userId,
            realName: item.userId_dictText,
          };
        }) || [];
      courseInfo.viewPermission.selectedDepartment = data.deptCodes || [];
      courseInfo.periods = data.periods || 0;
      courseInfo.participantCount = data.participantCount || 0;
      courseInfo.completionRate = data.completionRate || 0;

      // 3. 恢复课件/目录信息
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

    /**
     * 重置课程信息
     */
    function resetCourseInfo() {
      courseInfo.id = '';
      courseInfo.courseName = '';
      courseInfo.courseLevel = [];
      courseInfo.courseCategory = 2;
      courseInfo.courseCover = '';
      courseInfo.courseType = 0;
      courseInfo.courseIntroduce = '';
      courseInfo.selectedTeacher = [];
      courseInfo.courseCycle = [];
      courseInfo.viewPermission.radioVal = 1;
      courseInfo.viewPermission.selectedRole = [];
      courseInfo.viewPermission.selectedDepartment = [];
      courseInfo.periods = 0;
      courseInfo.participantCount = 0;
      courseInfo.completionRate = 0;
      coursewareInfo.value = [
        {
          chapterName: '',
          coursewareList: [
            {
              coursewareName: '',
              coursewareFile: [],
            },
          ],
        },
      ];
    }

    /**
     * 递归收集所有层级中的 fileList 数据
     * @param {Array} dirList - 目录列表
     * @returns {Array} 扁平化后的文件数组
     */
    function collectAllFiles(dirList: any[]) {
      let allFiles: BCResource[] = [];

      // 1. 检查输入是否为数组且非空
      if (!Array.isArray(dirList)) return allFiles;

      dirList.forEach(item => {
        // 2. 如果当前节点有 fileList，将其加入结果集
        if (item.fileList && item.fileList.length > 0) {
          allFiles = allFiles.concat(item.fileList);
        }

        // 3. 如果当前节点有子节点，递归调用并将结果合并
        if (item.children && item.children.length > 0) {
          const childFiles = collectAllFiles(item.children);
          allFiles = allFiles.concat(childFiles);
        }
      });

      return allFiles;
    }

    /**
     * 查找当前课件中的编创课件
     * @param courseware 课件对象
     */
    function findBCCourseware(courseware: any) {
      console.log(courseware, 'courseware');

      let BC;
      if (courseware.id) {
        BC = BCCoursewareList.value.find(item => item.id === courseware.id);
      }

      return (
        BC ||
        BCCoursewareList.value.find(
          item =>
            courseware?.coursewareFile?.find(
              (item: ResourceType) => item.fileType === SysResourceType.BC,
            )?.id === item.id,
        )
      );
    }

    return {
      courseList,
      courseInfo,
      coursewareInfo,
      courseLevelList,
      BCCoursewareList,
      teachingClassList,
      getCourseLevel,
      convertCourseInfoToInterface,
      convertInterfaceToCourseInfo,
      resetCourseInfo,
      findBCCourseware,

      courseResourceCountComputed,
    };
  },
  {
    persist: {
      pick: ['courseLevelList'],
    },
  },
);
