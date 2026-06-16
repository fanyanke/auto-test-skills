<template>
  <div class="user-group-info-dialog-layout">
    <ElDialog align-center class="max-w-[600px]" v-model="dialogVisible" :title="props.title">
      <slot name="content">
        <ElForm label-width="auto">
          <ElFormItem label="账号：">
            <span>{{ studentInfo.userName }}</span>
          </ElFormItem>
          <ElFormItem label="姓名：">
            <span>{{ studentInfo.realName }}</span>
          </ElFormItem>
          <ElFormItem label="班级信息：">
            <div
              v-if="classList.length"
              class="flex flex-col gap-2 max-h-[160px] overflow-y-auto w-full"
            >
              <div v-for="item in classList" :key="item.id" class="flex items-center gap-2">
                <span>{{ item.gradeName }} {{ item.className }}</span>
                <ElTag
                  :color="getProgressStyle(item.progress).bg"
                  class="!border-none px-3 !text-white items-center gap-1"
                >
                  <img
                    class="size-4 max-w-4 max-h-4"
                    :src="getProgressStyle(item.progress).icon"
                    alt=""
                  />
                  <span>{{ item.progress || '未分班' }}</span>
                </ElTag>
              </div>
            </div>
            <span v-else>暂无班级信息</span>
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

/**
 * 展平并筛选已加入的班级列表
 * 从嵌套的 departs 结构中提取每个等级下有班级的项
 */
const classList = computed(() => {
  const result: { id: string; gradeName: string; className: string; progress: string }[] = [];
  props.studentInfo.departs?.forEach((level: any) => {
    level.departs?.forEach((cls: any) => {
      result.push({
        id: cls.id,
        gradeName: level.gradeName,
        className: cls.className,
        progress: cls.progress,
      });
    });
  });
  return result;
});

const changeDialogVisible = (visible: boolean = true) => {
  dialogVisible.value = visible;
};

/**
 * 安全获取进度对应的样式配置
 * @param progress - 进度状态，为空或不在映射表中时回退到"未分班"
 */
function getProgressStyle(progress?: string) {
  const key = progress || '未分班';
  return (
    CLASS_PROGRESS_BG_COLOR[key as keyof typeof CLASS_PROGRESS_BG_COLOR] ||
    CLASS_PROGRESS_BG_COLOR['未分班']
  );
}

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

    .el-dialog__body {
      max-height: 400px;
      overflow-y: auto;
    }
  }
}
</style>
