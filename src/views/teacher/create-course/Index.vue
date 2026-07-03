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
      <!-- 任何身份都不需要展示课程类别，管理员只创建官方课、教师只创建个人课、只需要状态对应即可 -->
      <!-- <ElFormItem v-if="isAdmin()" label="类别：" prop="courseCategory" required>
        <ElRadioGroup v-model="formState.courseCategory">
          <ElRadio :value="1">官方课程</ElRadio>
        </ElRadioGroup>
      </ElFormItem> -->
      <ElFormItem label="授课形式：" prop="courseType">
        <ElRadioGroup v-model="formState.courseType" :disabled="!!route.params.id">
          <ElRadio :value="0">面授课程</ElRadio>

          <ElRadio v-if="isAdmin() && isDev" :value="1">录播课程</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem label="授课周期：" prop="courseCycle">
        <ElDatePicker
          v-model="formState.courseCycle"
          type="daterange"
          range-separator="➡️"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
        />
      </ElFormItem>
      <ElFormItem label="课程展示图片：" class="!max-w-full">
        <div class="upload-image-layout">
          <span>建议单张图片不超过1M，课程封面图将按照16:9显示，最佳分辨率：640*360</span>
          <ElUpload
            :file-list="fileList"
            v-bind="uploadConfig"
            class="upload-image"
            :accept="CompleteFileChecker.getFileExts('image', 'accept') as string"
            list-type="picture-card"
          >
            <div class="upload-image w-[200px] h-[112px] bg-[#fafafa] rounded-xl">
              <div
                class="flex flex-col items-center justify-center gap-1 pt-2 upload-tip size-full"
              >
                <ElIcon size="24px"><Plus /></ElIcon>
                <span class="text-100">上传封面</span>
              </div>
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
          <ElButton
            type="primary"
            plain
            class="w-[130px] h-12"
            @click="selectUserDialogRef?.changeDialogVisible(true)"
          >
            <span class="flex items-center justify-center">
              <ElIcon><Plus /></ElIcon> <span class="">关联讲师</span>
            </span>
          </ElButton>
          <div class="flex flex-row gap-2 mt-2 select-person-layout">
            <ElTag
              v-for="person in formState.selectedTeacher"
              :key="person.userId"
              closable
              @close="handlePersonClose(person)"
              type="primary"
              effect="plain"
            >
              {{ person.realName }}
            </ElTag>
          </div>
        </div>
      </ElFormItem>
      <ElFormItem class="w-full" label="查看权限：">
        <div class="flex flex-col w-full gap-4 view-permission-layout">
          <ElRadioGroup v-model="formState.viewPermission.radioVal">
            <ElRadio v-if="formState.courseType !== 1" :value="1">完全公开</ElRadio>
            <ElRadio :value="3">部分学员</ElRadio>
          </ElRadioGroup>

          <DepartmentRoleSelector v-show="formState.viewPermission.radioVal === 3" />
        </div>
      </ElFormItem>
    </ElForm>

    <SetupBtns v-if="formRef" :formRef="formRef!" />

    <SelectUserDialog
      role="teacher"
      :user-state-select="false"
      :user-dept-select="false"
      ref="selectUserDialogRef"
    >
      <template #table-data>
        <ElTableColumn reserve-selection align="center" type="selection" width="55"></ElTableColumn>
        <ElTableColumn
          show-overflow-tooltip
          align="center"
          label="账号"
          prop="userName"
        ></ElTableColumn>
        <ElTableColumn align="center" label="姓名" prop="realName"></ElTableColumn>
        <ElTableColumn
          show-overflow-tooltip
          align="center"
          label="省"
          prop="province"
        ></ElTableColumn>
        <ElTableColumn align="center" label="市" prop="city"></ElTableColumn>
        <ElTableColumn
          show-overflow-tooltip
          align="center"
          label="区"
          prop="county"
        ></ElTableColumn>
        <ElTableColumn align="center" label="学校" prop="school"></ElTableColumn>
      </template>
    </SelectUserDialog>
  </div>
</template>
<script setup lang="ts">
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { Plus } from '@element-plus/icons-vue';
import type { FormInstance, UploadRawFile, UploadFile, UploadFiles } from 'element-plus';
import DepartmentRoleSelector from '@/components/common/department-role-selector/Index.vue';
import SetupBtns from './components/setup-btns/Index.vue';
import { useCourseStore } from '@/stores/course';
import { useDepartmentStore } from '@/stores/department';
import { getUploadConfig } from '@/utils/comm';
import { CompleteFileChecker } from '@/utils/FileTypeChecker';
import type { BaseResponse } from '@/types/modules/api';
import SelectUserDialog from '@/components/common/select-user-dialog/Index.vue';
import { getCourseDetailService } from '@/api';
import { isAdmin } from '@/utils/storage';

const route = useRoute();

const departmentStore = useDepartmentStore();
const { courseFileList } = storeToRefs(departmentStore);
const courseStore = useCourseStore();
const { courseInfo: formState } = storeToRefs(courseStore);

const uploadConfig = getUploadConfig(
  handleUploadSuccess,
  handleUploadError,
  handleUploadExceed,
  handleUploadBefore,
  handleUploadChange,
  '',
  {},
  false,
  2,
);

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const isDev = import.meta.env.DEV;

const formRules = {
  courseName: [
    { required: true, message: '请输入课程名称', trigger: 'blur' },
    { min: 2, max: 30, message: '长度在 2 到 30 个字符', trigger: 'blur' },
  ],
  courseLevel: [{ required: true, message: '请选择课程等级', trigger: 'blur' }],
  courseCategory: [{ required: true, message: '请选择课程类别', trigger: 'change' }],
  courseType: [{ required: true, message: '请选择授课形式', trigger: 'blur' }],
  courseCycle: [{ required: true, message: '请选择授课周期', trigger: 'blur' }],
  courseCover: [{ required: true, message: '请上传课程封面', trigger: 'blur' }],
};

const formRef = ref<FormInstance | null>(null);
const selectUserDialogRef = ref<InstanceType<typeof SelectUserDialog>>();

// 监听课程类型变化，录播课默认部分学员，面授课程保持状态不变
watch(
  () => formState.value.courseType,
  (newType) => {
    if (newType === 1) {
      // 切换到录播课，强制设置为部分学员
      formState.value.viewPermission.radioVal = 3;
    }
    // 切换到面授课程时，保持当前状态不变
  },
);

const fileList = ref<UploadFiles>([]);

function handleUploadBefore(file: UploadRawFile) {
  // 检测是否为图片类型
  if (!CompleteFileChecker.isFileType(file.name, 'image')) {
    ElMessage.error('请上传图片文件');
    return false;
  }

  // 检测文件大小，不可超过1M
  if (file.size > 1024 * 1024) {
    ElMessage.error('请上传小于1M的图片文件');
    return false;
  }

  return true;
}

function handleUploadChange(_file: UploadFile, newFileList: UploadFiles) {
  if (newFileList.length > 1) {
    // 如果超过1个，取最新的一个，实现覆盖效果
    fileList.value = [newFileList[newFileList.length - 1]!];
  } else {
    fileList.value = newFileList;
  }
}

function handleUploadSuccess(resp: BaseResponse<string | null>) {
  if (resp.code === 0 && resp.data) {
    formState.value.courseCover = resp.data;
  }
}

function handleUploadError() {}

function handleUploadExceed() {
  ElMessage.warning('每次只能上传一张封面图');
}

function handlePersonClose(person: { userId: string; realName: string }) {
  formState.value.selectedTeacher = formState.value.selectedTeacher.filter(
    (item: { userId: string; realName: string }) => item.userId !== person.userId,
  );
}

onMounted(async () => {
  // 管理员默认选中官方课程
  if (isAdmin() && !route.params.id) {
    formState.value.courseCategory = 1;
  }

  // 确保课程等级数据已加载
  if (courseFileList.value.length === 0) {
    await departmentStore.getCourseFileList();
  }

  if (route.params.id) {
    const id = route.params.id as string;
    getCourseDetailService({ id })
      .then((res) => {
        if (res.code === 0) {
          if (res.data) {
            courseStore.convertInterfaceToCourseInfo(res.data);
            if (res.data.cover) {
              fileList.value = [
                {
                  name: res.data.cover,
                  url: res.data.cover,
                  status: 'success',
                  uid: Date.now(),
                },
              ];
            }
          }
        }
      })
      .finally(() => {});
  }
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

  .upload-image-layout {
    :deep(.el-upload-list__item-actions) {
      display: none !important;
    }
  }
}
</style>
