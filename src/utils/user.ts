import { ElMessageBox } from 'element-plus';
import { exitLoginService } from '@/api';
import { clearLoginSuccessInfo } from '@/utils';
import type { Router } from 'vue-router';
import { useImStore } from '@/stores/imStore';
import useUserStore from '@/stores/user';
import { useLayoutStore } from '@/stores';
import { getUserInfo } from '@/utils';
import { isStudent } from './storage';
import { ClassUtil, ClassOptionKey } from './ClassUtil';

/** 待处理的课堂信息（用于激活成功后判断是否跳转） */
let pendingClassInfo: any = null;

function getPendingClassInfo() {
  return pendingClassInfo;
}

function clearPendingClassInfo() {
  pendingClassInfo = null;
}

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

            // 清空 user store 的持久化数据
            const userStore = useUserStore();
            userStore.$reset();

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

/**
 * 检查学生激活状态，未激活时弹出提示框询问是否激活，确定后弹出激活码弹窗
 * @param groupInfo - IM群组信息，用于激活成功后判断册次并跳转课堂
 */
function checkStudentActivation(groupInfo?: any) {
  if (isStudent() && checkNeedOpenActivationModal()) {
    // 保存课堂信息，用于激活成功后比较册次
    pendingClassInfo = groupInfo || null;

    ElMessageBox.confirm('有正在进行的课堂，需要激活后才能进入，是否现在激活？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        const layoutStore = useLayoutStore();
        layoutStore.activeCodeDialogVisible = true;
      })
      .catch(() => {
        // 用户取消，清除待处理课堂信息
        pendingClassInfo = null;
      });
    return true;
  }
  return false;
}

export {
  exitLoginFunc,
  getUserLearnActiveState,
  checkNeedOpenActivationModal,
  checkStudentActivation,
  getPendingClassInfo,
  clearPendingClassInfo,
};
