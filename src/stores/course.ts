import { defineStore } from 'pinia';
import { getCourseLevelService } from '@/api/modules/course';
import type { CourseLevel } from '@/types/modules/api/course';
import type { Chapter } from '@/types/modules/course';

export const useCourseStore = defineStore('course', () => {
  // 选中的文件
  const fileList = ref([]);
  // 课程信息
  const courseInfo = reactive({
    courseName: '',
    // 课程等级
    courseLevel: '',
    // 授课形式
    courseType: '2',
    // 授课周期
    courseCycle: '',
    // 课程封面
    courseCover: '',
    // 课程介绍
    courseIntroduce: '',
    // 讲师介绍
    teacherIntroduce: '',
    // 查看权限
    viewPermission: {
      radioVal: '2',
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

  return {
    fileList,
    courseInfo,
    coursewareInfo,
    courseLevelList,
  };
});
