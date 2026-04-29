import { ElMessageBox } from 'element-plus';
import { exitLoginService } from '@/api';
import { clearLoginSuccessInfo } from '@/utils';
import type { Router } from 'vue-router';
import { useImStore } from '@/stores/imStore';
import { getUserInfo } from '@/utils';

/**
 * 退出登录
 * @param router - 路由实例
 */
function exitLoginFunc(router: Router) {
  ElMessageBox({
    closeOnClickModal: false,
    closeOnPressEscape: false,
    showClose: false,
    lockScroll: false,
    type: 'warning',
    title: '提示',
    message: '确定要退出登录吗？',
    showCancelButton: true,
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    buttonSize: 'default',
    customClass: 'messageBox logout-message',
    beforeClose: (action, instance, done) => {
      if (action === 'cancel') {
        done();
        return;
      }
      instance.confirmButtonLoading = true;
      instance.confirmButtonText = '退出中...';
      exitLoginService()
        .then(resp => {
          if (resp.code === 0) {
            clearLoginSuccessInfo();
            done();

            const imStore = useImStore();
            imStore.logoutIM();

            setTimeout(() => {
              instance.confirmButtonLoading = false;
              router.push('/login');
            }, 300);
          } else {
            done();
            ElMessage.error(resp.msg);
          }
        })
        .catch(error => {
          done();
        })
        .finally(() => {
          instance.confirmButtonLoading = false;
        });
    },
  });
}
/**
 * 获取用户学习平台激活状态
 */
function getUserLearnActiveState() {
  const user = getUserInfo();
  if (!user) {
    return false;
  }
  return user.isActivateAiStudy;
}

/**
 * 检查是否需要打开激活码弹窗
 * @returns {boolean} true: 需要打开, false: 不需要打开
 */
function checkNeedOpenActivationModal(): boolean {
  const isActivate = getUserLearnActiveState();
  // 如果未激活直接返回 true
  if (!isActivate) {
    return true;
  } else {
    console.log('用户激活了');
    return false;
  }
}

export { exitLoginFunc, getUserLearnActiveState, checkNeedOpenActivationModal };
