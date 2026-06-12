<template>
  <div class="login-page-wrapper size-full">
    <div class="login-layout relative size-full">
      <div class="login-form rounded-lg absolute right-56 size-full top-40">
        <div class="welcome text-4xl text-center mb-8">您好，欢迎登录</div>
        <!-- 输入区域 -->
        <ElForm ref="loginFormRef" :model="formState" :rules="rules">
          <ElFormItem prop="account">
            <ElInput
              maxlength="18"
              class="h-14"
              v-model="formState.account"
              placeholder="请输入账号/手机号/身份证号"
            />
          </ElFormItem>
          <ElFormItem prop="password">
            <ElInput
              class="h-14"
              v-model="formState.password"
              placeholder="请输入密码"
              show-password
            />
          </ElFormItem>
        </ElForm>

        <!-- 协议区域 -->
        <div class="flex items-center">
          <ElTooltip
            :visible="agreeTooltipVisible"
            placement="top"
            content="请先阅读并同意用户协议与隐私政策"
          >
            <ElCheckbox v-model="agree"> </ElCheckbox>
          </ElTooltip>

          <div class="agree-text pl-2">
            <span> 同意 </span>
            <span
              @click="handleAgreeClick(AgreeEnum.USER)"
              class="cursor-pointer"
              style="color: var(--color-primary)"
            >
              《用户协议》
            </span>
            <span>与</span>
            <span
              @click="handleAgreeClick(AgreeEnum.PRIVACY)"
              class="cursor-pointer"
              style="color: var(--color-primary)"
            >
              《隐私政策》
            </span>
          </div>
        </div>

        <!-- 密码操作 -->
        <!-- <div class="flex items-center justify-between">
          <ElCheckbox v-model="rememberPassword" label="记住密码" />
          <ElButton type="text">忘记密码？</ElButton>
        </div> -->

        <!-- 登录按钮 -->
        <ElButton
          :loading="loginLoading"
          id="captcha-button"
          class="w-full !h-14 mt-8"
          type="primary"
          >登录</ElButton
        >
      </div>
    </div>
    <div id="captcha-element"></div>

    <ProtocolDialog
      v-model:visible="showUserAgreementDialog"
      title="用户协议"
      :content="userAgreementContent"
    />
    <ProtocolDialog
      v-model:visible="showPrivacyPolicyDialog"
      title="隐私政策"
      :content="privacyPolicyContent"
    />
  </div>
</template>

<script lang="ts" setup>
import type { FormInstance } from 'element-plus';
import { ElMessage } from 'element-plus';
import { useRouter, useRoute } from 'vue-router';
import '@/lib/AliyunCaptcha';
import { loginSevice, checkLoginVerifyService, getUserInfoService } from '@/api';
import { isAccountValid } from '@/utils/validate';
import { encrypt } from '@/utils/CryptoUtil';
import { ResponseCode } from '@/utils/Const';
import useUserStore from '@/stores/user';
import { useImStore } from '@/stores/imStore';
import {
  storageLoginSuccessInfo,
  getRememberPassword,
  storageRememberPassword,
  clearRememberPassword,
  isTeacher,
  isAdmin,
} from '@/utils/storage';
import { formatAxis } from '@/utils';
import ProtocolDialog from '@/components/common/protocol-content/ProtocolDialog.vue';
import {
  userAgreementContent,
  privacyPolicyContent,
  legalNoticeContent,
} from '@/utils/protocolContent';
import { HeaderParamConst, StoreConst } from '@/utils/Const';

const userStore = useUserStore();
const imStore = useImStore();

const router = useRouter();
const route = useRoute();

/**
 * 验证账号/身份证/手机号
 */
const validateAccount = (_rule: any, value: string, callback: any) => {
  const validRes = isAccountValid(value);
  if (validRes === '') {
    callback(new Error('账号/手机号/身份证号不能为空'));
  } else if (!validRes) {
    callback(new Error('账号/手机号/身份证号格式不正确'));
  } else {
    callback();
  }
};

const rules = {
  account: [{ required: true, validator: validateAccount, trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 18, message: '密码长度6-18位', trigger: 'blur' },
  ],
};

enum AgreeEnum {
  USER = 'user',
  PRIVACY = 'privacy',
}

const loginFormRef = ref<FormInstance>();

const formState = reactive({
  account: '',
  password: '',
});
const agree = ref(false);
const agreeTooltipVisible = ref(false);
const rememberPassword = ref(false);
const loginLoading = ref(false);
const showUserAgreementDialog = ref(false);
const showPrivacyPolicyDialog = ref(false);
const certifyId = ref('');

function loginSubmitFunc() {
  // 对输入进行校验
  loginFormRef.value?.validate((valid) => {
    if (valid) {
      const param = {
        username: encrypt(formState.account),
        password: encrypt(formState.password),
        certifyId: certifyId.value,
      };
      // 登录
      loginSevice(param)
        .then(async (resp) => {
          const { data } = resp;

          if (resp.code === ResponseCode.SUCCESS && data && data.id) {
            // 获取用户信息
            const {
              code,
              data: userInfoData,
              msg,
            } = await getUserInfoService({
              [HeaderParamConst.UNIFY_TOKEN_KEY]: data.token,
            });
            if (code !== 0) {
              ElMessage.error(msg || '获取用户信息失败，请尝试重新登录');
              return;
            }

            if (code === 0 && userInfoData) {
              // 如果未激活直接提示不进行后续操作
              if (!isAdmin(userInfoData)) {
                if (!userInfoData.isActivate) {
                  ElMessage.error('账号未激活，请先激活账号');
                  return;
                }
              }

              // 给 userInfoData 中添加 userSig
              if (!userInfoData.userSig && data.userSig) {
                userInfoData['userSig'] = data.userSig;
              }
            }

            // 处理记住密码
            if (rememberPassword.value) {
              // 保存加密后的账号密码
              storageRememberPassword(formState.account, formState.password);
            } else {
              // 清除记住的密码
              clearRememberPassword();
            }

            // 生成 IM 用户 ID，开发环境添加前缀、生产环境暂不添加
            const imPrefix =
              import.meta.env.DEV && userInfoData[StoreConst.IM_USER_PREFIX]
                ? `${userInfoData[StoreConst.IM_USER_PREFIX]}-`
                : '';
            const imUserID = `${imPrefix}${data.id}`;

            // 登录im
            imStore
              .loginIM({
                userID: imUserID,
                userSig: data.userSig || '',
              })
              .then((res) => {
                console.log('im登录成功', res);
              })
              .catch((err) => {
                console.log('im登录失败', err);
                ElMessage.error('IM登录失败，请重新登录');
                return;
              });

            // 登录成功将用户信息与token存储到store
            userStore.setUserInfo(userInfoData);
            userStore.setToken(data.token);
            storageLoginSuccessInfo(userInfoData, data.token);

            // 获取redirect
            const redirect = route.query.redirect || '/';
            // 跳转到首页
            router.push(redirect as string);
            setTimeout(() => {
              ElMessage.success(formatAxis(new Date()) + '，欢迎回来！');
            }, 200);
          } else {
            ElMessage.error(resp.msg);
          }
        })
        .finally(() => {
          loginLoading.value = false;
        });
    }
  });
}

/*---------- 滑块验证码 ---------*/
async function captchaVerifyCallback(captchaVerifyParam: string) {
  // 校验输入的格式
  loginFormRef.value?.validate((valid) => {
    if (!valid) {
      // 如果输入格式不符唤起错误提示
      loginFormRef.value?.validateField();
      loginLoading.value = false;
      return;
    }
  });
  // 检查是否勾选了同意协议
  if (!agree.value) {
    agreeTooltipVisible.value = true;
    setTimeout(() => {
      agreeTooltipVisible.value = false;
    }, 2500);
    return;
  }

  certifyId.value = JSON.parse(captchaVerifyParam).certifyId || '';

  loginLoading.value = true;
  const verifyCodeRes = await checkLoginVerifyService({ captchaVerifyParam });
  return {
    captchaResult: verifyCodeRes.data.verifyResult,
  };
}

function onBizResultCallback(bizResult: boolean) {
  if (bizResult) {
    loginSubmitFunc();
  }
}

function handleAgreeClick(type: AgreeEnum) {
  if (type === AgreeEnum.USER) {
    showUserAgreementDialog.value = true;
  } else if (type === AgreeEnum.PRIVACY) {
    showPrivacyPolicyDialog.value = true;
  }
}

// 监听记住密码复选框变化
const watchRememberPassword = watch(rememberPassword, (newVal) => {
  // 如果取消勾选记住密码，立即清除存储
  if (!newVal) {
    clearRememberPassword();
  }
});

onMounted(() => {
  // 检查是否有记住的密码，如果有则自动填充
  const remembered = getRememberPassword();
  if (remembered) {
    formState.account = remembered.account;
    formState.password = remembered.password;
    rememberPassword.value = true;
  }

  /*---------- 滑块验证码 ---------*/
  window.initAliyunCaptcha?.({
    SceneId: 'b5s5iei6', // 场景ID。根据步骤二新建验证场景后，您可以在验证码场景列表，获取该场景的场景ID
    prefix: 'yzoec0', // 身份标。开通阿里云验证码2.0后，您可以在控制台概览页面的实例基本信息卡片区域，获取身份标
    mode: 'popup', // 验证码模式。popup表示要集成的验证码模式为弹出式。无需修改
    element: '#captcha-element', // 页面上预留的渲染验证码的元素，与原代码中预留的页面元素保持一致。
    button: '#captcha-button', // 触发验证码弹窗的元素。button表示单击登录按钮后，触发captchaVerifyCallback函数。您可以根据实际使用的元素修改element的值
    captchaVerifyCallback: captchaVerifyCallback, // 业务请求(带验证码校验)回调函数，无需修改
    onBizResultCallback: onBizResultCallback, // 业务请求结果回调函数，无需修改
    language: 'cn', // 验证码语言类型，支持简体中文（cn）、繁体中文（tw）、英文（en）
  });
});

onUnmounted(() => {
  // 必须删除相关元素，否则再次mount多次调用 initAliyunCaptcha 会导致多次回调 captchaVerifyCallback
  document.getElementById('aliyunCaptcha-mask')?.remove();
  document.getElementById('aliyunCaptcha-window-popup')?.remove();
  watchRememberPassword();
});
</script>

<style lang="scss" scoped>
.login-layout {
  .login-form {
    width: 520px;
    height: 454px;
    padding: 40px 42px 40px 38px;
    background: var(--bg-loginForm);
    border-radius: 12px;
    box-shadow: var(--bs-loginForm);
    backdrop-filter: blur(4px);

    .welcome {
      color: var(--text-50);
      font-weight: 500;
    }

    .el-form-item {
      margin-bottom: 32px;
    }

    .agree-text {
      font-size: 14px;
      color: var(--text-checkLabel);
      font-weight: 500;
    }
  }
}
</style>
