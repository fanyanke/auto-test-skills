<template>
  <div
    class="courseware-setting-layout relative flex-1 p-6 pb-[68px] overflow-hidden bg-white hide-scrollbar rounded-2xl"
  >
    <div class="max-h-full overflow-y-auto courseware-setting-container">
      <div class="pb-4 border-b border-gray-200 courseware-setting-header">
        <div class="text-2xl courseware-setting-title">课件设置</div>
        <div class="flex flex-col mt-3 courseware-setting-tips text-200">
          <span
            >1、目录由章和课件构成，课件为最小可学单位，有编创课件、练习、学科工具、资源四种类型；章为多个课件的集合，可将课程中的若干课件进行分类。</span
          >
          <span>2、每个课程最多添加200课件，单个课件可传大小1G。</span>
        </div>
      </div>
      <div
        class="flex items-center pt-5 courseware-setting-content"
        :class="{ '!items-start': formChapters.length >= 1 }"
      >
        <div class="left-tip">添加章节：</div>
        <div class="flex-1 right-content" :class="{ '-mt-0.5': formChapters.length >= 1 }">
          <ElForm
            class="flex flex-col gap-4"
            ref="formRef"
            :rules="formRules"
            :model="formChapters"
          >
            <div class="chapter-item" v-for="(chapter, index) in formChapters" :key="index">
              <ElFormItem
                :label="index === 0 ? '' : '章节名称：'"
                :prop="`formChapters[${index}].chapterName`"
              >
                <ElInput
                  v-model="chapter.chapterName"
                  placeholder="请输入章节名称，50个字以内"
                  maxlength="50"
                />
              </ElFormItem>
              <div class="p-5 border border-gray-200 rounded-lg courseware-info">
                <ElFormItem label="课件类型：" :prop="`formChapters[${index}].coursewareType`">
                  <ElSelect
                    class="max-w-[480px]"
                    v-model="chapter.coursewareType"
                    placeholder="请选择编创课件、练习、学科工具、资源"
                  >
                    <ElOption value="1">编创课件</ElOption>
                    <ElOption value="2">练习</ElOption>
                    <ElOption value="3">学科工具</ElOption>
                    <ElOption value="4">资源</ElOption>
                  </ElSelect>
                </ElFormItem>
                <ElFormItem label="上传资源：" :prop="`formChapters[${index}].coursewareFile`">
                  <ElUpload>
                    <div class="flex flex-col gap-4 upload-image rounded-xl">
                      <div
                        class="flex w-[200px] bg-[#fafafa] h-[112px] flex-col items-center justify-center upload-tip size-full"
                      >
                        <ElIcon class="mt-2"><Plus /></ElIcon>
                        <span class="text-100">上传封面</span>
                      </div>
                      <ElButton class="!bg-[#fafafa]" plain>选择系统资源</ElButton>
                    </div>
                  </ElUpload>
                </ElFormItem>
                <ElFormItem label="课件名称：" :prop="`formChapters[${index}].coursewareName`">
                  <ElInput
                    v-model="chapter.coursewareName"
                    placeholder="请输入课件名称，50个字以内"
                    maxlength="50"
                  />
                </ElFormItem>
              </div>
            </div>
          </ElForm>
          <ElButton
            class="w-full !bg-white hover:opacity-80 mt-4"
            type="primary"
            @click="addChapter"
            >添加章节</ElButton
          >
        </div>
      </div>
    </div>

    <SetupBtns :formRef="formRef!" />
  </div>
</template>
<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue';
import SetupBtns from './components/setup-btns/Index.vue';
import type { FormInstance } from 'element-plus';

const props = defineProps<{}>();

const emit = defineEmits<{}>();

const formRules = {
  chapterName: [
    { required: true, message: '请输入章节名称', trigger: 'blur' },
    { min: 2, max: 10, message: '长度在 2 到 10 个字符', trigger: 'blur' },
  ],
  coursewareType: [{ required: true, message: '请选择课件类型', trigger: 'blur' }],
  coursewareName: [
    { required: true, message: '请输入课件名称', trigger: 'blur' },
    { min: 2, max: 10, message: '长度在 2 到 10 个字符', trigger: 'blur' },
  ],
  coursewareFile: [{ required: true, message: '请上传课件文件', trigger: 'blur' }],
};

const formRef = ref<FormInstance | null>(null);

const formChapters = ref([
  {
    chapterName: '',
    coursewareType: '',
    coursewareName: '',
    coursewareFile: '',
  },
]);

function addChapter() {
  formChapters.value.unshift({
    chapterName: '',
    coursewareType: '',
    coursewareName: '',
    coursewareFile: '',
  });
}

onMounted(() => {});
</script>
<style scoped lang="scss">
.courseware-setting-container {
  .courseware-setting-content {
    .right-content {
      :deep(.el-button) {
        justify-content: left;
        color: var(--el-color-primary);
      }
      .courseware-info {
        .el-button {
          justify-content: center;
        }
      }
    }
  }
}
</style>
