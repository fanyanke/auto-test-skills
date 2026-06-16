import { defineStore } from 'pinia';
import { getCourseLevelService, getBCCoursewareDetailService } from '@/api/modules/course';
import type { CourseLevel, CourseDetail, GiveLessonDataType } from '@/types/modules/api/course';
import type { Chapter } from '@/types/modules/course';
import type { BCResource, ResourceType } from '@/types/modules/department';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);
import { SysResourceType } from '@/utils/statusMap';
import { CompleteFileChecker } from '@/utils/FileTypeChecker';
import { useDepartmentStore } from './department';

type CourseInfo = {
  id?: string;
  // API 原始数据透传，避免字段丢失
  rawData: any;
  courseName: string;
  // 课程等级名称
  grade: string;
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
  completeRate: number;
  // 课件资源数
  resourceCount: number;
};

export const useCourseStore = defineStore(
  'course',
  () => {
    // 课程列表
    const courseList = ref<CourseDetail[]>([]);

    // 课程信息
    const courseInfo = reactive<CourseInfo>({
      rawData: {},
      courseName: '',
      // 课程等级名称
      grade: '',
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
      completeRate: 0,
      // 课件资源数
      resourceCount: 0,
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
            pseudoLiveConfig: {
              startTime: '',
              endTime: '',
              videoUrl: '',
              videoFileId: '',
              videoName: '',
              coverUrl: '',
              videoDuration: 0,
              markers: [],
            },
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

    async function getCourseLevel() {
      getCourseLevelService().then((res) => {
        if (res.code === 0) {
          courseLevelList.value = res.data || [];
        }
      });
    }

    getCourseLevel();

    /**
     * 录播课 MarkerContentType → 后端 contentType 数字
     * 1-工具 2-练习 3-资源 4-表单
     */
    const MARKER_CONTENT_TYPE_MAP: Record<string, number> = {
      tool: 1,
      exercise: 2,
      form: 4,
    };

    /**
     * 后端 contentType 数字 → 前端 MarkerContentType
     */
    const REVERSE_MARKER_CONTENT_TYPE_MAP: Record<number, string> = {
      1: 'tool',
      2: 'exercise',
      4: 'form',
    };

    /**
     * 将前端数据结构转为接口所需结构
     */
    function convertCourseInfoToInterface() {
      const raw = courseInfo.rawData || {};
      const isEdit = !!(courseInfo.id || raw.id);
      const {
        courseName,
        courseLevel,
        courseCategory,
        courseType,
        courseCycle,
        courseCover,
        courseIntroduce,
        selectedTeacher,
        viewPermission,
      } = courseInfo;
      const departmentStore = useDepartmentStore();
      const platformId = departmentStore.courseFileId;
      const [gradeId = '', gradeValueId = ''] = courseLevel;
      const [startTime = '', endTime = ''] = (courseCycle || []).map((item) =>
        item ? dayjs(item).format('YYYY-MM-DD HH:mm:ss') : '',
      );

      /**
       * 将课件节转为接口所需的 children 项
       * 录播课：fileList 为空数组 + recordVideo
       * 面授课：正常 fileList
       */
      function buildCoursewareChildren(courseware: any) {
        const { coursewareName, coursewareFile, pseudoLiveConfig, ...coursewareRest } = courseware;

        if (courseType === 1 && pseudoLiveConfig) {
          const pointList = (pseudoLiveConfig.markers || []).map((m: any) => ({
            pointSec: m.timeSeconds,
            title: m.title,
            answerDurationSec: m.duration * 60,
            contentType: MARKER_CONTENT_TYPE_MAP[m.contentType] ?? 1,
            refId: m.content?.id || '',
          }));

          const videoUrl = pseudoLiveConfig.videoUrl || '';
          return {
            ...coursewareRest,
            title: coursewareName,
            fileList: [],
            recordVideo: {
              videoUrl,
              videoName: pseudoLiveConfig.videoName || '',
              coverUrl: videoUrl ? `${videoUrl}?x-oss-process=video/snapshot,t_1,f_jpg,m_fast` : '',
              durationSec: pseudoLiveConfig.videoDuration || 0,
              startTime: pseudoLiveConfig.startTime || '',
              endTime: pseudoLiveConfig.endTime || '',
              pointList,
            },
          };
        }

        return {
          ...coursewareRest,
          title: coursewareName,
          fileList: (coursewareFile || []).map((file: any) => {
            if (file.fileId) return file;
            const { id, ...fileRest } = file;
            return {
              ...fileRest,
              ...(id ? { fileId: id } : {}),
            };
          }),
        };
      }

      // 编辑：透传原始数据，只覆盖前端修改的字段
      if (isEdit) {
        const dirList = coursewareInfo.value.map((chapter) => {
          const { chapterName, coursewareList, ...chapterRest } = chapter as any;
          return {
            ...chapterRest,
            title: chapterName,
            children: (coursewareList || []).map((courseware: any) =>
              buildCoursewareChildren(courseware),
            ),
          };
        });

        return {
          ...raw,
          title: courseName,
          content: courseIntroduce,
          courseCategory,
          isOnlineCourse: courseType,
          startTime,
          endTime,
          cover: courseCover,
          teacherIds: selectedTeacher.map((item) => item.userId),
          gradeId,
          gradeValueId,
          openType: viewPermission.radioVal,
          userList: viewPermission.selectedRole,
          deptCodes: viewPermission.selectedDepartment,
          courseId: platformId,
          dirList,
          gradeArr: [platformId, ...courseLevel],
          id: courseInfo.id || raw.id,
        };
      }

      // 创建：只传前端字段，不展开 API 原始数据
      const dirList = coursewareInfo.value.map((chapter) => ({
        title: chapter.chapterName,
        children: (chapter.coursewareList || []).map((courseware) =>
          buildCoursewareChildren(courseware),
        ),
      }));

      return {
        title: courseName,
        catId: '',
        content: courseIntroduce,
        courseCategory,
        isOnlineCourse: courseType,
        startTime,
        endTime,
        cover: courseCover,
        teacherIds: selectedTeacher.map((item) => item.userId),
        gradeId,
        gradeValueId,
        openType: viewPermission.radioVal,
        userList: viewPermission.selectedRole,
        courseId: platformId,
        dirList,
        state: 0,
        gradeArr: [platformId, ...courseLevel],
        isMust: false,
        personList: [],
        liveList: [],
        deptCodes: viewPermission.selectedDepartment,
      };
    }

    /**
     * 将接口返回结构转为前端展示结构
     */
    async function convertInterfaceToCourseInfo(data: CourseDetail) {
      if (!data) return;

      // 透传 API 原始数据，保存时原封不动回传避免字段丢失
      courseInfo.rawData = { ...data };

      const res = await getBCCoursewareDetailService(data.id!);
      if (res.data && res.data.dirList) {
        BCCoursewareList.value = collectAllFiles(res.data.dirList);
      }

      // 1. 恢复课程基础信息
      courseInfo.id = data.id || '';
      courseInfo.courseName = data.title || '';
      courseInfo.grade = data.grade || '';
      courseInfo.courseLevel = [data.gradeId, data.gradeValueId];
      courseInfo.courseCover = data.cover || '';
      courseInfo.courseCategory = data.courseCategory;
      courseInfo.courseType = Number(data.isOnlineCourse);
      courseInfo.courseIntroduce = data.contentText || '';
      courseInfo.selectedTeacher =
        data.teacherList?.map((item) => {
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
        data.userList?.map((item) => {
          return {
            userId: item.userId,
            realName: item.userId_dictText,
          };
        }) || [];
      courseInfo.viewPermission.selectedDepartment = data.deptCodes || [];
      courseInfo.periods = data.periods || 0;
      courseInfo.resourceCount = data.resourceCount || 0;
      courseInfo.participantCount = res?.data?.enterCount || 0;
      courseInfo.completeRate = res?.data?.completeRate || 0;

      // 3. 恢复课件/目录信息
      if (data.dirList && Array.isArray(data.dirList)) {
        coursewareInfo.value = data.dirList.map((chapter: any) => {
          return {
            ...chapter,
            id: chapter.id || '',
            chapterName: chapter.title || '',
            coursewareList: (chapter.children || []).map((courseware: any) => {
              const rv = courseware.recordVideo;
              const markers = (rv?.pointList || []).map((p: any) => ({
                id: `marker-${p.pointSec}-${p.title}`,
                time: dayjs.duration(p.pointSec, 'seconds').format('HH:mm:ss'),
                timeSeconds: p.pointSec,
                title: p.title,
                duration: (p.answerDurationSec || 0) / 60,
                contentType: REVERSE_MARKER_CONTENT_TYPE_MAP[p.contentType] || 'tool',
                content: p.refId
                  ? {
                      id: p.refId,
                      title: p.title,
                      fileType: REVERSE_MARKER_CONTENT_TYPE_MAP[p.contentType],
                    }
                  : undefined,
              }));

              return {
                ...courseware,
                id: courseware.id || '',
                coursewareName: courseware.title || '',
                coursewareFile: courseware.fileList || [],
                pseudoLiveConfig: rv
                  ? {
                      startTime: rv.startTime || '',
                      endTime: rv.endTime || '',
                      videoUrl: rv.videoUrl || '',
                      videoFileId: rv.videoFileId || '',
                      videoName: rv.videoName || '',
                      coverUrl: rv.coverUrl || '',
                      videoDuration: rv.durationSec || 0,
                      markers,
                    }
                  : undefined,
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
      courseInfo.rawData = {};
      courseInfo.courseName = '';
      courseInfo.grade = '';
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
      coursewareInfo.value = [
        {
          chapterName: '',
          coursewareList: [
            {
              coursewareName: '',
              coursewareFile: [],
              pseudoLiveConfig: {
                startTime: '',
                endTime: '',
                videoUrl: '',
                videoFileId: '',
                videoName: '',
                coverUrl: '',
                videoDuration: 0,
                markers: [],
              },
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

      dirList.forEach((item) => {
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
      // 确定编创课件资源：可能是单个文件资源，也可能是包含 coursewareFile 的课件容器
      const bcFile: any =
        courseware?.fileType === SysResourceType.BC
          ? courseware
          : courseware?.coursewareFile?.find(
              (item: ResourceType) => item.fileType === SysResourceType.BC,
            );

      if (!bcFile) return undefined;

      // BCCoursewareList 为空时（如创建课程预览），直接返回找到的编创课件
      if (!BCCoursewareList.value.length) return bcFile;

      // 在 BCCoursewareList 中查找匹配的编创课件（含更完整的数据）
      return BCCoursewareList.value.find((item) => item.id === bcFile.id) || bcFile;
    }

    /**
     * 查找当前课件中的 PPT 课件
     * @param courseware 课件对象
     */
    function findPPTCourseware(courseware: any) {
      // 确定 PPT 课件资源：可能是单个文件资源，也可能是包含 coursewareFile 的课件容器
      // 需要同时判断 fileType 为 OFFICE 且文件扩展名为 ppt/pptx
      const pptFile: any = CompleteFileChecker.isPPTFile(courseware)
        ? courseware
        : courseware?.coursewareFile?.find((item: ResourceType) =>
            CompleteFileChecker.isPPTFile(item),
          );

      return pptFile || undefined;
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
      findPPTCourseware,
    };
  },
  {
    persist: {
      pick: ['courseLevelList'],
    },
  },
);
