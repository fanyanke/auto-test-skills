<template>
  <div
    class="relative flex-1 p-6 pb-[68px] overflow-hidden bg-white create-course-layout hide-scrollbar rounded-2xl"
  >
    <ElForm
      ref="formRef"
      :model="formState"
      :rules="formRules"
      label-width="auto"
      class="max-h-full overflow-y-auto hide-scrollbar"
    >
      <ElFormItem label="名称：" prop="courseName">
        <ElInput v-model="formState.courseName" placeholder="课程名称" />
      </ElFormItem>
      <ElFormItem label="等级：" prop="courseLevel">
        <ElCascader
          class="w-full"
          v-model="formState.courseLevel"
          placeholder="选择等级"
          :options="courseFileList"
          :props="{
            value: 'value',
            label: 'title',
          }"
        />
      </ElFormItem>
      <ElFormItem label="授课形式：">
        <ElRadioGroup v-model="formState.courseType">
          <!-- <ElRadio label="1" value="1">录播课程</ElRadio> -->
          <ElRadio label="2" value="2">面授课程</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem label="授课周期：">
        <ElDatePicker
          v-model="formState.courseCycle"
          type="daterange"
          range-separator="➡️"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
        />
      </ElFormItem>
      <ElFormItem label="课程展示图片：">
        <div class="upload-image-layout">
          <span>建议单张图片不超过1M，课程封面图将按照16:9显示，最佳分辨率：640*360</span>
          <ElUpload
            @change="handleUploadChange"
            @success="handleUploadSuccess"
            :file-list="fileList"
            class="upload-image"
            action="https://jsonplaceholder.typicode.com/posts/"
          >
            <div class="upload-image w-[200px] h-[112px] bg-[#fafafa] rounded-xl">
              <div
                class="flex flex-col items-center justify-center upload-tip size-full"
                v-if="!formState.courseCover"
              >
                <img
                  class="object-cover mx-auto w-9 h-9"
                  src="https://picsum.photos/36/36"
                  alt=""
                />
                <span class="text-100">上传封面</span>
              </div>
              <img
                v-else
                class="object-cover mx-auto size-full"
                :src="formState.courseCover"
                alt=""
              />
            </div>
          </ElUpload>
        </div>
      </ElFormItem>
      <ElFormItem class="w-full" label="课程介绍：">
        <div class="w-full course-introduce-layout">
          <span>简短概述课程内容，帮助学员快速了解任务</span>
          <ElInput
            maxlength="500"
            show-word-limit
            type="textarea"
            v-model="formState.courseIntroduce"
            :rows="4"
            resize="none"
          />
        </div>
      </ElFormItem>
      <ElFormItem label="讲师介绍：">
        <div class="flex flex-col teacher-introduce-layout">
          <span>介绍本课老师，建议丰富老师介绍内容，提升课程吸引力</span>
          <ElButton type="primary" plain class="w-[130px] h-12">
            <span class="flex items-center justify-center">
              <ElIcon><Plus /></ElIcon> <span class="">关联讲师</span>
            </span>
          </ElButton>
        </div>
      </ElFormItem>
      <ElFormItem class="w-full" label="查看权限：">
        <div class="flex flex-col w-full gap-4 view-permission-layout">
          <ElRadioGroup v-model="formState.viewPermission.radioVal">
            <ElRadio label="1">完全公开</ElRadio>
            <ElRadio label="2">部分学员</ElRadio>
          </ElRadioGroup>

          <DepartmentRoleSelector v-show="formState.viewPermission.radioVal === '2'" />
        </div>
      </ElFormItem>
    </ElForm>

    <SetupBtns v-if="formRef" :formRef="formRef!" />
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { Plus } from '@element-plus/icons-vue';
import type { FormInstance } from 'element-plus';
import DepartmentRoleSelector from '@/components/common/department-role-selector/Index.vue';
import SetupBtns from './components/setup-btns/Index.vue';
import { useCourseStore } from '@/stores/course';
import { useDepartmentStore } from '@/stores/department';

const departmentStore = useDepartmentStore();
const { courseFileList } = storeToRefs(departmentStore);
const { fileList, courseInfo: formState } = storeToRefs(useCourseStore());

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const formRules = {
  courseName: [
    { required: true, message: '请输入课程名称', trigger: 'blur' },
    { min: 2, max: 10, message: '长度在 2 到 10 个字符', trigger: 'blur' },
  ],
  courseLevel: [{ required: true, message: '请选择课程等级', trigger: 'blur' }],
};

const formRef = ref<FormInstance | null>(null);

function handleUploadChange(file: any) {
  console.log('Upload change', file);
}

function handleUploadSuccess() {
  console.log('Upload success');
}

onMounted(() => {
  departmentStore.getCourseFileList();
  departmentStore.getCourseTeacherList();
});
</script>
<style scoped lang="scss">
.create-course-layout {
  :deep(.el-form) {
    .el-form-item {
      max-width: 600px;
    }

    .el-form-item.w-full {
      max-width: 100%;
    }

    .teacher-introduce-layout {
    }
  }
}
</style>
