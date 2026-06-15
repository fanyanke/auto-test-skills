<template>
  <!-- 步骤控制器 -->
  <div class="absolute flex gap-4 bottom-6 right-6 step-layout">
    <template v-if="route.name === 'CoursewareSetting'">
      <ElButton type="primary" class="w-28" @click="previewCourse">预览</ElButton>
      <ElButton type="primary" class="w-28" @click="router.push({ name: 'CreateCourse' })"
        >上一步</ElButton
      >
    </template>
    <ElButton plain class="w-28" @click="router.push({ name: 'CourseManage' })">取消</ElButton>
    <ElButton v-if="route.name === 'CreateCourse'" class="w-28" type="primary" @click="nextStep"
      >下一步</ElButton
    >
    <ElButton
      type="primary"
      plain
      v-if="route.name === 'CoursewareSetting'"
      class="w-28"
      @click="handleSave"
      >保存</ElButton
    >
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useRouter, useRoute } from 'vue-router';
import type { FormInstance } from 'element-plus';
import { useCourseStore } from '@/stores';
import useRouteStore from '@/stores/route';
import { useDepartmentStore } from '@/stores';
import { saveCourseService } from '@/api';
import type { ResourceType } from '@/types/modules/department';
import { SysResourceType } from '@/utils/statusMap';
import { CompleteFileChecker } from '@/utils/FileTypeChecker';

const route = useRoute();
const router = useRouter();
const courseStore = useCourseStore();
const routeStore = useRouteStore();
const departmentStore = useDepartmentStore();
const {} = storeToRefs(departmentStore);

const props = defineProps<{
  formRef: FormInstance;
}>();

const emit = defineEmits<{
  changeLoading: [val: boolean];
}>();

/**
 * 校验录播课每节的开课时间区间
 */
function checkPseudoLiveTimeRange(): boolean {
  const chapters = courseStore.coursewareInfo;
  for (const chapter of chapters) {
    for (const cw of chapter.coursewareList) {
      if (!cw.pseudoLiveConfig) continue;
      const { startTime, endTime } = cw.pseudoLiveConfig;
      if (!startTime || !endTime) {
        ElMessage.warning(`请设置节"${cw.coursewareName || '未命名'}"的开课时间区间`);
        return false;
      }
    }
  }
  return true;
}

/**
 * 校验录播课每节是否都上传了视频
 */
function checkPseudoLiveVideoExists(): boolean {
  const chapters = courseStore.coursewareInfo;
  for (const chapter of chapters) {
    for (const cw of chapter.coursewareList) {
      if (!cw.pseudoLiveConfig) continue;
      if (!cw.pseudoLiveConfig.videoUrl) {
        ElMessage.warning(`请为节"${cw.coursewareName || '未命名'}"上传录播视频`);
        return false;
      }
    }
  }
  return true;
}

function nextStep() {
  props.formRef.validate((valid) => {
    if (valid) {
      router.push({ name: 'CoursewareSetting' });
    }
  });
}

/**
 * 检测当前课件每一节是否为有效格式（一：资源列表不为空、二：至少有一个编创课件或 PPT 课件）
 */
function checkAllSectionsHasCreative(dirList: { children: { fileList: ResourceType[] }[] }[]) {
  return dirList.every((dir) => {
    const { children } = dir;
    if (!children || children.length === 0) {
      ElMessage.warning('课件资源不能为空');
      return false;
    }

    const fileList = children.map((item) => item.fileList);

    const hasValidFile = fileList.every((item) =>
      // 检测每一节是否包含至少一个编创课件或 PPT 课件
      item.some(
        (item) => item.fileType === SysResourceType.BC || CompleteFileChecker.isPPTFile(item),
      ),
    );

    if (!hasValidFile) {
      ElMessage.warning('每一节至少包含一个编创课件或PPT课件');
      return false;
    }

    return true;
  });
}

function handleSave() {
  console.log(courseStore.coursewareInfo, '当前的课件-----');

  props.formRef.validate((valid) => {
    if (valid) {
      emit('changeLoading', true);
      const params = courseStore.convertCourseInfoToInterface();
      console.log(params, '请求参数-----');

      // return;

      // 录播课校验：开课时间 + 每节视频
      if (courseStore.courseInfo.courseType === 1) {
        if (!checkPseudoLiveTimeRange()) {
          emit('changeLoading', false);
          return;
        }
        if (!checkPseudoLiveVideoExists()) {
          emit('changeLoading', false);
          return;
        }
      } else {
        // 面授课校验：每节至少一个编创或PPT课件
        const hasCreative = checkAllSectionsHasCreative(params.dirList);
        if (!hasCreative) {
          emit('changeLoading', false);
          return;
        }
      }

      saveCourseService(params)
        .then((res) => {
          if (res.code === 0) {
            ElMessage.success('保存成功');
            // 保存成功后跳转到课程管理列表页
            nextTick(() => {
              router.push({ name: 'CourseManage' });
            });
          } else {
            ElMessage.error(res.msg || '保存失败，请稍后重试');
          }
        })
        .finally(() => {
          emit('changeLoading', false);
        });
    }
  });
}

function previewCourse() {
  props.formRef.validate((valid) => {
    if (!valid) return;

    // 录播课校验：开课时间 + 每节视频
    if (courseStore.courseInfo.courseType === 1) {
      if (!checkPseudoLiveTimeRange()) return;
      if (!checkPseudoLiveVideoExists()) return;
    }

    // 跳转前先给当前面包屑添加一个当前路由的信息用于回退
    const matched = route.matched.filter((record) => record.name !== 'TeacherHome');
    const currentItem = matched[matched.length - 1];

    if (currentItem) {
      routeStore.setExtraBreadcrumbs([
        {
          name: currentItem.meta?.title as string,
          path: currentItem.path,
          clickable: true,
        },
      ]);
    }

    // 如果courseStore.courseInfo.id存在，说明是更新课程，直接传递id
    // 如果courseStore.courseInfo.id不存在，说明是新增课程，传递createId标识
    router.push({
      name: 'TeacherCourseDetail',
      params: { id: courseStore.courseInfo.id || 'createId' },
      query: { preview: '1' },
    });
  });
}

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
