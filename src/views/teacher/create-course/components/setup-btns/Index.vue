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
import { useRouter, useRoute } from 'vue-router';
import type { FormInstance } from 'element-plus';

const props = defineProps<{
  formRef: FormInstance;
}>();

const emit = defineEmits<{}>();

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
      console.log('验证通过，保存');
    }
  });
}

onMounted(() => {});
</script>
<style scoped lang="scss"></style>
