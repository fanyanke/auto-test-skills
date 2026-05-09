import { ElMessageBox } from 'element-plus';
import { nextTick } from 'vue';
import { exitLoginService } from '@/api';
import { clearLoginSuccessInfo } from '@/utils';
import type { Router } from 'vue-router';
import { useImStore } from '@/stores/imStore';
import useUserStore from '@/stores/user';
import { useLayoutStore } from '@/stores';
import { getUserInfo } from '@/utils';
import { isStudent, isAdmin } from './storage';
import { ClassUtil, ClassOptionKey } from './ClassUtil';

function getPendingClassInfo() {
  const layoutStore = useLayoutStore();
  return layoutStore.pendingClassInfo;
}

function clearPendingClassInfo() {
  const layoutStore = useLayoutStore();
  layoutStore.pendingClassInfo = null;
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

            // 清空 layout store 中的待处理课堂信息
            const layoutStore = useLayoutStore();
            layoutStore.pendingClassInfo = null;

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
  // 管理员默认已激活
  if (isAdmin()) return true;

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
 * 弹出激活提示弹窗，确定后打开激活码弹窗
 * @param groupInfo - IM群组信息，用于激活成功后判断册次并跳转课堂
 */
function showActivationPrompt(groupInfo?: any) {
  const layoutStore = useLayoutStore();
  layoutStore.pendingClassInfo = groupInfo || null;

  const grade = groupInfo?.grade || '';
  const courseName = groupInfo?.name || '';
  const message = `[${grade}-第1课-${courseName}]正在授课中！激活对应等级码，立即加入课堂。`;

  ElMessageBox.confirm(message, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    lockScroll: false
  })
    .then(() => {
      nextTick(() => {
        layoutStore.activeCodeDialogVisible = true;
      });
    })
    .catch(() => {
      // 用户取消，保留课堂信息用于悬浮按钮唤起
    });
}

/**
 * 检查学生激活状态，未激活时弹出提示框询问是否激活，确定后弹出激活码弹窗
 * @param groupInfo - IM群组信息，用于激活成功后判断册次并跳转课堂
 */
function checkStudentActivation(groupInfo?: any) {
  if (isStudent() && checkNeedOpenActivationModal()) {
    showActivationPrompt(groupInfo);
    return true;
  }
  return false;
}

export {
  exitLoginFunc,
  getUserLearnActiveState,
  checkNeedOpenActivationModal,
  checkStudentActivation,
  showActivationPrompt,
  getPendingClassInfo,
  clearPendingClassInfo,
};
