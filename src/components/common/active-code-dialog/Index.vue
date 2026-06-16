<template>
  <div class="active-code-dialog-container">
    <ElDialog
      width="25rem"
      :model-value="visible"
      title="激活码"
      :show-cancle="false"
      class="global-activation-code-dialog !p-6 !pt-4 !rounded-xl"
      :disable-confirm-auto-close="true"
      :lock-scroll="false"
      @confirm="handleConfirm"
      @cancel="handleCancel"
      @update:model-value="$emit('update:visible', $event)"
      align-center
    >
      <div class="dialog-content">
        <ElForm
          ref="formRef"
          :inline="true"
          :model="formState"
          :rules="rules"
          class="activation-code-form"
        >
          <ElFormItem prop="activationCode" class="activation-code-form-item">
            <ElInput
              class="zqzz type1 with-icon activation-code-input"
              v-model="formState.activationCode"
              autocomplete="off"
              placeholder="请输入15位或20位激活码"
              :maxlength="23"
              clearable
              @keydown.enter="handleConfirm"
              @input="handleActivationCodeInput"
              ref="inputRef"
            />
          </ElFormItem>
        </ElForm>

        <!-- 激活码信息展示 -->
        <div class="code-info-msg" v-if="codeInfo.content">
          <div class="info-item">激活内容：{{ codeInfo.content }}</div>
          <div class="info-item">激活内容有效期：{{ codeInfo.accountExpirationDateStr }}</div>
          <div class="info-item">激活码失效日期：{{ codeInfo.expirationDateStr }}</div>
        </div>
      </div>

      <div class="btn-submit w-full flex justify-center">
        <ElButton
          type="primary"
          class="w-4/6 !h-12 !rounded-3xl"
          :loading="confirmLoading"
          @click="handleConfirm"
          >确定</ElButton
        >
      </div>

      <!-- 在确定按钮下方添加文字内容 -->
      <template #footer>
        <div class="footer-text text-center text-base text-100">
          以上信息请正确填写，如有问题请联系客服。<br />
          客服电话：{{ Consts.ContactConst.SERVICE_TEL }}（工作日8:30-16:30）
        </div>
      </template>
    </ElDialog>
  </div>
</template>

<script lang="ts" setup>
import type { ActivationCodeRedeemParams, CheckActivationCodeResponse } from '@/api/modules/comm';
import { activationCodeService, checkActivationCodeService } from '@/api/modules/comm';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import Consts from '@/utils/Const';
import { verifyActiveCode } from '@/utils/validate';
import { getUserInfoService } from '@/api/modules/user';
import useUserStore from '@/stores/user';
import { storageUserInfo } from '@/utils/storage';

interface Props {
  visible: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  confirm: [];
  cancel: [];
  'update:visible': [value: boolean];
}>();

const userStore = useUserStore();

// 表单相关
const formRef = ref<FormInstance>();
const inputRef = ref();
const confirmLoading = ref(false);

const formState = ref({
  activationCode: '',
});

const codeInfo = ref<CheckActivationCodeResponse>({});

// 激活码验证器
const activationCodeValidator = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void,
) => {
  if (!value) {
    codeInfo.value = {};
    callback(new Error('请输入激活码'));
    return;
  }

  if (!verifyActiveCode(value)) {
    codeInfo.value = {};
    callback(new Error('激活码格式无效'));
    return;
  }

  // 校验激活码是否有效
  checkActivationCodeService(value)
    .then((res) => {
      if (res.data && res.data.errorMsg) {
        codeInfo.value = {};
        callback(new Error(res.data.errorMsg));
      } else {
        codeInfo.value = res.data || {};
        callback();
      }
    })
    .catch(() => {
      codeInfo.value = {};
      callback(new Error('激活码验证失败'));
    });
};

const rules: FormRules = {
  activationCode: [{ required: true, validator: activationCodeValidator, trigger: 'change' }],
};

// 处理激活码输入，只允许大写字母和数字
const handleActivationCodeInput = (value: string) => {
  // 移除所有非字母数字字符
  let cleanValue = value.replace(/[^A-Za-z0-9\-]/g, '');

  // 转换为大写
  cleanValue = cleanValue.toUpperCase();

  // 限制最大长度
  if (cleanValue.length > 23) {
    cleanValue = cleanValue.substring(0, 23);
  }

  // 更新表单值
  formState.value.activationCode = cleanValue;
};

// 确认激活
const handleConfirm = async () => {
  if (!formRef.value) return;

  confirmLoading.value = true;
  try {
    const valid = await formRef.value.validate();
    if (valid) {
      const res = await activationCodeService({
        departId: '',
        activationCode: encodeURI(formState.value.activationCode),
        gradeValueId: '',
        catId: '',
        type: '',
        platformName: import.meta.env.VITE_PLATFORM_NAME,
      });

      if (res.code === 0) {
        ElMessage.success('激活成功');

        // 获取用户信息
        const getUserInfo = await getUserInfoService();
        const { code, data } = getUserInfo;

        if (code === 0 && data) {
          userStore.setUserInfo(data);
          storageUserInfo(data);
        }

        // 等待最新用户信息加载结束再触发 confrim
        await nextTick();
        emit('confirm');
        emit('update:visible', false);
        if (formRef.value) {
          formRef.value.resetFields();
        }
        codeInfo.value = {};
      } else {
        ElMessage.error(res.msg || '激活失败');
      }
    }
  } catch (err: unknown) {
    console.error('激活码激活失败:', err);
    if (err && typeof err == 'object' && 'msg' in err) {
      ElMessage.error(err.msg || '激活失败');
    }
  } finally {
    confirmLoading.value = false;
  }
};

// 取消操作
const handleCancel = () => {
  emit('cancel');
  emit('update:visible', false);
  // 重置表单和状态
  if (formRef.value) {
    formRef.value.resetFields();
  }
  codeInfo.value = {};
};

// 监听对话框打开状态，重置表单
watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      // 对话框打开时重置状态
      if (formRef.value) {
        formRef.value.resetFields();
      }
      codeInfo.value = {};
      // 聚焦到输入框
      nextTick(() => {
        inputRef.value?.focus();
      });
    } else {
      // 对话框关闭时也清空状态
      codeInfo.value = {};
    }
  },
);
</script>

<style lang="scss" scoped>
.active-code-dialog-container {
  :deep(.el-dialog.global-activation-code-dialog) {
    display: flex;
    flex-direction: column;

    .el-dialog__header {
      .el-dialog__title {
        font-size: 20px;
        font-weight: 600;
      }
    }

    .dialog-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      padding: 30px 0;
      gap: 24px;

      .activation-code-form {
        width: 100%;
      }

      .activation-code-form-item {
        width: 100%;
        margin: 0;
      }

      .activation-code-input {
        width: 100%;
        height: 48px;
        font-size: 18px;
        color: var(--font-color-2);

        :deep(.el-input__wrapper) {
          height: 48px;
          border-radius: 8px !important;
          border: 1px solid var(--el-border-color);
          transition: border-color 0.3s ease;
          min-height: auto;
          padding: 1px 0 1px 11px;

          &:hover {
            border-color: var(--el-border-color-hover);
          }

          &.is-focus {
            border-color: var(--base-color);
            box-shadow: 0 0 0 1px var(--base-color);
          }
        }

        :deep(.el-input__inner) {
          font-size: 16px;
          letter-spacing: 1px;
          color: var(--font-color);
        }

        :deep(.el-input__inner::placeholder) {
          color: var(--font-color-2);
        }
      }

      .code-info-msg {
        width: 100%;
        background-color: #f5f5f5;
        border-radius: 8px;
        padding: 12px;

        .info-item {
          display: flex;
          align-items: start;
          font-size: 16px;
          line-height: 22px;
          color: var(--font-color-2);
        }
      }
    }
  }
}
</style>
