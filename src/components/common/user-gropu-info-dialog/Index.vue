<template>
  <div class="user-group-info-dialog-layout">
    <ElDialog
      align-center
      class="max-w-[600px] max-h-[302px] min-h-[302px]"
      v-model="dialogVisible"
      :title="props.title"
    >
      <slot name="content">
        <ElForm label-width="auto">
          <ElFormItem label="账号：">
            <span>{{ studentInfo.userName }}</span>
          </ElFormItem>
          <ElFormItem label="姓名：">
            <span>{{ studentInfo.realName }}</span>
          </ElFormItem>
          <ElFormItem label="班级信息：">
            <div v-for="item in studentInfo.departs" :key="item.id" class="flex items-center gap-2">
              <div class="class-info">
                <span>{{ studentInfo.qualityLevelName }}/</span>
                <span>{{ item.grade }}/</span>
                <span>{{ item.className }}</span>
              </div>
              <!-- 班级状态 -->
              <div class="class-state">
                <ElTag
                  :color="CLASS_PROGRESS_BG_COLOR[item.progress || '未分班'].bg"
                  class="!border-none px-3 !text-white items-center gap-1"
                >
                  <img
                    class="size-4 max-w-4 max-h-4"
                    :src="CLASS_PROGRESS_BG_COLOR[item.progress || '未分班'].icon"
                    alt=""
                  />
                  <span>
                    {{ item.progress || '未分班' }}
                  </span>
                </ElTag>
              </div>
            </div>
          </ElFormItem>
        </ElForm>
      </slot>

      <template #footer>
        <ElButton
          class="!h-12 w-60 !rounded-xl !text-xl"
          type="primary"
          @click="dialogVisible = false"
          >确认</ElButton
        >
      </template>
    </ElDialog>
  </div>
</template>
<script setup lang="ts">
import type { StudentDetailType } from '@/types/modules/class';
import { CLASS_PROGRESS_BG_COLOR } from '@/utils/statusMap';

const props = withDefaults(
  defineProps<{
    title?: string;
    studentInfo: StudentDetailType;
  }>(),
  {
    title: '学生信息',
  },
);

const emit = defineEmits<{}>();

const dialogVisible = ref(false);

const changeDialogVisible = (visible: boolean = true) => {
  dialogVisible.value = visible;
};

onMounted(() => {});

defineExpose({
  changeDialogVisible,
});
</script>
<style scoped lang="scss">
.user-group-info-dialog-layout {
  :deep(.el-dialog) {
    border-radius: 16px;
    padding: 24px;

    .el-form {
      .el-form-item__label {
        color: var(--text-200);
      }
      .el-form-item__content {
        color: var(--text-50);
        font-size: 16px;

        .el-tag {
          .el-tag__content {
            display: flex;
            align-items: center;
            gap: 6px;
          }
        }
      }
    }

    .el-dialog__footer {
      text-align: center;
    }
  }
}
</style>
