<template>
  <!-- 步骤控制器 -->
  <div class="absolute flex gap-4 bottom-6 right-6 step-layout">
    <template v-if="route.name === 'CoursewareSetting'">
      <ElButton type="primary" class="w-28" @click="router.push({ name: 'CourseManage' })"
        >预览</ElButton
      >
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
import { useCourseStore } from '@/stores/course';
import { useDepartmentStore } from '@/stores';
import { saveCourseService } from '@/api';

const courseStore = useCourseStore();
const departmentStore = useDepartmentStore();
const {} = storeToRefs(departmentStore);

const props = defineProps<{
  formRef: FormInstance;
}>();

const emit = defineEmits<{
  changeLoading: [val: boolean];
}>();

const router = useRouter();
const route = useRoute();

function nextStep() {
  props.formRef.validate(valid => {
    if (valid) {
      console.log('验证通过，下一步');
      router.push({ name: 'CoursewareSetting' });
    }
  });
}

function handleSave() {
  props.formRef.validate(valid => {
    if (valid) {
      emit('changeLoading', true);
      const params = courseStore.convertCourseInfoToInterface();
      saveCourseService(params)
        .then(res => {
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

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
