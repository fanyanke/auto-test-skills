<template>
  <div class="homework-view-dialog">
    <ElDialog align-center v-model="dialogVisible" title="" class="" destroy-on-close>
      <template #header>
        <div class="homework-header flex gap-4 flex-col">
          <!-- 用户名 -->
          <div class="user-name">{{ studentName }}</div>
          <!-- 作业标题 -->
          <div class="homework-title">{{ practiceName }}</div>
        </div>
      </template>

      <div class="homework-body w-[1052px] h-[592px]">
        <!-- 传递的属性未通过props接收会被注入到attrs中 -->
        <HomeworkViewIframe :homework="homework || {}" />
      </div>

      <template #footer>
        <!-- 评价 -->
        <div class="evaluate-area flex items-center justify-between">
          <!-- 左侧小红花 -->
          <div class="evaluate-left">
            <div class="red-flower">
              <ElTooltip placement="top" effect="dark" :content="redFlower ? '-1' : '+1'">
                <img
                  @click="handleAwardRedFlower"
                  class="size-6 cursor-pointer opacity-60 hover:opacity-100"
                  :class="{ 'opacity-100': redFlower }"
                  :src="RedFlowerIcon"
                  alt=""
                />
              </ElTooltip>
            </div>
          </div>
          <!-- 右侧优良中 -->
          <div class="evaluate-right">
            <ElRadioGroup v-model="evaluate" @change="handleEvaluateChange">
              <ElRadio value="优" label="优">优</ElRadio>
              <ElRadio value="良" label="良">良</ElRadio>
              <ElRadio value="中" label="中">中</ElRadio>
            </ElRadioGroup>
          </div>
        </div>

        <!-- 下一位 -->
        <div class="next-student mt-6" v-if="props.showNextStudent">
          <ElButton class="w-[120px] !h-10" type="primary" @click="handleNextStudent()"
            >下一位</ElButton
          >
        </div>
      </template>
    </ElDialog>
  </div>
</template>
<script setup lang="ts">
import HomeworkViewIframe from '../homework-view-iframe/Index.vue';
import RedFlowerIcon from '@/assets/images/course/小红花.svg';
import { awardRedFlowerService, correctClazzUserWorksService } from '@/api';
import type { StudentPracticeHomeworkType } from '@/types/modules/class';
import type {} from 'element-plus';

const props = withDefaults(
  defineProps<{
    showNextStudent?: boolean;
    studentName: string;
    practiceName: string;
    homework: StudentPracticeHomeworkType;
    // 小红花变动是否刷新
    isRefreshRedFlower?: boolean;
  }>(),
  {
    showNextStudent: false,
    isRefreshRedFlower: false,
  },
);

const emit = defineEmits<{
  handleNext: [() => void];
  'update:refresh': [() => void];
}>();

const dialogVisible = ref(false);

const evaluate = ref(props.homework?.score || '');
const redFlower = ref(props.homework?.redFlower || 0);

const homework = computed<StudentPracticeHomeworkType>(() => {
  return props.homework;
});

watch(
  () => homework.value,
  (newVal) => {
    evaluate.value = newVal?.score || '';
    redFlower.value = newVal?.redFlower || 0;
  },
  { deep: true },
);

function changeDialogVisible(visible: boolean = true) {
  dialogVisible.value = visible;
}

function handleAwardRedFlower() {
  if (!homework.value || !homework.value.id) return;
  awardRedFlowerService({
    amount: redFlower.value ? -1 : 1,
    userWorksId: homework.value.id,
  }).then((res) => {
    if (res.code === 0) {
      redFlower.value = redFlower.value ? 0 : 1;
      if (props.isRefreshRedFlower) {
        emit('update:refresh', () => {});
      }
    }
  });
}

function handleEvaluateChange(value: any) {
  if (!homework.value || !homework.value.id) return;
  const params = { ...homework.value };
  params.score = value;
  correctClazzUserWorksService(params)
    .then((res) => {
      if (res.code === 0) {
        // 主要为了实时更新列表页优良中状态
        emit('update:refresh', () => {});
      }
    })
    .catch(() => {
      evaluate.value = homework.value.score || '';
    });
}

function handleNextStudent() {
  emit('handleNext', () => {});
}

onMounted(() => {});

defineExpose({
  changeDialogVisible,
});
</script>
<style scoped lang="scss">
.homework-view-dialog {
  :deep(.el-dialog) {
    border-radius: 24px;
    width: 1100px;
    // height: 834px;
    padding: 24px;

    .el-dialog__footer {
    }
  }
}
</style>
