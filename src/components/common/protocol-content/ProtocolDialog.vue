<template>
  <ElDialog
    v-model="dialogVisible"
    :title="title"
    :width="width"
    :show-cancle="false"
    :show-confirm="false"
    :show-close="true"
    :disable-confirm-auto-close="true"
    :lock-scroll="false"
    top="20vh"
    class="protocol-dialog"
    @cancel="handleClose"
    @update:visible="$emit('update:visible', $event)"
  >
    <div class="dialog-content">
      <ElScrollbar class="content-scrollbar no-bar">
        <div class="content-text">
          <div v-for="(data, index) in content" :key="`protocal-text-${index}`">
            <p class="label" v-if="index > 0 || data.label" v-html="data.label"></p>
            <p
              class="info"
              v-for="(info, infoIndex) in data.infos"
              :key="`protocal-info-${infoIndex}`"
              v-html="info"
            ></p>
          </div>
        </div>
      </ElScrollbar>
    </div>
  </ElDialog>
</template>

<script lang="ts" setup>
interface Props {
  visible: boolean;
  title?: string;
  content?: {
    label?: string;
    infos: string[];
  }[];
  width?: string;
}

const props = withDefaults(defineProps<Props>(), {
  title: '协议',
  content: () => [],
  width: '50rem',
  visible: false,
});

const emit = defineEmits<{
  close: [];
  'update:visible': [value: boolean];
}>();

const dialogVisible = computed({
  get: () => props.visible,
  set: (value: boolean) => {
    emit('update:visible', value);
  },
});

const handleClose = () => {
  emit('close');
  emit('update:visible', false);
};
</script>

<style lang="scss" scoped>
.dialog-content {
  display: flex;
  flex-direction: column;
  height: 400px;

  :deep(.el-scrollbar__wrap) {
    height: 100% !important;
  }

  .content-scrollbar {
    flex: 1;
    background-color: #f5f5f5;
    border-radius: 8px;
    min-height: 0;
  }

  .content-text {
    text-indent: 32px;
    padding: 8px 32px;
    font-size: 16px;
    line-height: 30px;
    color: #000;
  }
}
</style>

<style lang="scss">
.protocol-dialog {
  border-radius: 16px !important;
  padding: 20px !important;

  .el-dialog__title {
    font-weight: bold;
    font-size: 20px;
  }

  .el-dialog__close {
    font-size: 24px !important;
  }

  .dialog-content {
    .bold {
      font-weight: bold;
    }
  }
  .el-dialog__footer {
    display: none;
  }
}
</style>
