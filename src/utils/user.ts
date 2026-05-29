import { ElMessageBox } from 'element-plus';
import { nextTick } from 'vue';
import { exitLoginService } from '@/api';
import { clearLoginSuccessInfo } from '@/utils';
import type { Router } from 'vue-router';
import { useImStore } from '@/stores/imStore';
import useUserStore from '@/stores/user';
import { useLayoutStore } from '@/stores';
import { useDepartmentStore } from '@/stores/department';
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
function checkNeedOpenActivationModal(groupInfo?: any): boolean {
  const isActivate = getUserLearnActiveState();
  if (!isActivate) return true;

  // 已激活但有课堂信息时，检测当前授课等级是否已激活
  if (groupInfo?.introduction) {
    try {
      const intro = JSON.parse(groupInfo.introduction);
      const grade = intro.grade || '';
      if (grade) {
        const userStore = useUserStore();
        const activatedTitles = userStore.activatedGradeTitles;
        // 精确匹配已激活等级标题
        if (activatedTitles.includes(grade)) return false;

        // 模糊匹配：通过 courseFileList 反向查找 grade 对应等级，再校验 ID
        const activatedIds = userStore.userInfo?.aiStudyGradeValueIds || [];
        if (activatedIds.length > 0) {
          const departmentStore = useDepartmentStore();
          const matched = departmentStore.courseFileList.some(item => {
            // grade 匹配 item.title 或其 children 的 title
            const titleMatch =
              item.title === grade ||
              item.children?.some(child => child.title === grade);
            if (!titleMatch) return false;
            // 确认该等级下有已激活的册次 ID
            return item.children?.some(
              child => activatedIds.includes(child.id),
            );
          });
          if (matched) return false;
        }

        return true;
      }
    } catch {}
  }

  return false;
}

function showActivationPrompt(groupInfo?: any) {
  const layoutStore = useLayoutStore();
  layoutStore.pendingClassInfo = groupInfo || null;

  let grade = '';
  let sort = 1;
  try {
    const intro = JSON.parse(groupInfo?.introduction || '{}');
    grade = intro.grade || '';
    sort = intro.sort || 1;
  } catch {}

  const message = `[${grade}第${sort}课${groupInfo?.name}]正在授课中！激活对应等级码，立即加入课堂。`;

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
 * 检查学生激活状态，未激活时弹出激活码弹窗
 * - 已有正在授课且未进入的课堂时：先弹出询问确认弹窗
 * - 无待处理课堂时：直接弹出激活码弹窗
 * @param groupInfo - IM群组信息，用于激活成功后判断册次并跳转课堂
 * @param skipDialog - 仅设置待进入课堂按钮，不弹激活码弹窗
 */
function checkStudentActivation(groupInfo?: any, skipDialog = false) {
  if (!isStudent()) return false;

  const layoutStore = useLayoutStore();
  // 优先使用待处理课堂信息校验激活状态，确保等级激活检查不遗漏
  const checkInfo = layoutStore.pendingClassInfo || groupInfo;
  if (!checkNeedOpenActivationModal(checkInfo)) return false;

  // 已有正在授课且未进入的课堂，先弹出询问确认弹窗
  if (layoutStore.pendingClassInfo) {
    if (skipDialog) return true;
    // 新传入的 groupInfo 优先，否则使用已有的待处理课堂信息展示
    showActivationPrompt(groupInfo || layoutStore.pendingClassInfo);
  } else {
    // 无待处理课堂，设置待进入课堂按钮
    layoutStore.pendingClassInfo = groupInfo || null;
    if (!skipDialog) {
      nextTick(() => {
        layoutStore.activeCodeDialogVisible = true;
      });
    }
  }
  return true;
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
