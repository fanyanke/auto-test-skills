<template>
  <div
    class="sticky top-0 z-10 header-layout"
    :class="{
      'is-login-page': isLoginPage,
      'is-home-page': isHomePage,
      'is-teacher-page': isTeacherRoute,
      'is-scrolled': isScrolled,
    }"
  >
    <ElHeader class="flex flex-flow items-center justify-between !pl-20 !pr-20 !h-full">
      <div class="flex items-center gap-6 left">
        <div @click="router.push('/')" class="flex items-center gap-2 cursor-pointer logo-layout">
          <img class="max-h-11" src="/logo.png" alt="" />
        </div>
      </div>

      <!-- 右侧用户只有登录才展示 -->
      <div class="right" v-if="!isLoginPage">
        <div class="flex items-center gap-6 user-layout">
          <div v-if="isStudent()" class="h-8 search">
            <ElInput
              v-model="classNumber"
              class="border-radius-el-input-append"
              placeholder="请输入课堂号"
            >
              <template #append>
                <ElButton
                  @click="handleEnterClazz"
                  class="!bg-primary items-center justify-center flex"
                  type="primary"
                  :icon="Search"
                >
                </ElButton>
              </template>
            </ElInput>
          </div>

          <!-- 教师当前学校展示 -->
          <div
            v-if="isTeacher() && localUserInfo?.school"
            class="current-school-tag flex items-center gap-1"
          >
            <ElIcon class="text-primary"><OfficeBuilding /></ElIcon>
            <span class="current-school-name text-sm">{{ localUserInfo.school }}</span>
          </div>

          <ElButton v-if="isTeacher() || isAdmin()" type="primary" @click="handleTeacherEnter">{{
            isTeacherRoute ? '学习中心' : '教学管理'
          }}</ElButton>
          <ElDropdown trigger="click" @command="handleCommandFunc">
            <span class="el-dropdown-link cursor-pointer">
              <ElAvatar :src="localUserInfo?.avatar || DefaultAvatar" />
            </span>
            <template #dropdown>
              <div class="school-dropdown-wrap">
                <!-- 平板端切换平台 -->
                <template v-if="isTablet() && platformList.length > 0">
                  <ElDivider class="!my-1" />
                  <ElDropdownMenu>
                    <ElDropdownItem class="platform-tip" disabled>切换平台</ElDropdownItem>
                    <ElDropdownItem
                      v-for="p in platformList"
                      :key="p.key"
                      class="platform-item"
                      :class="{ 'is-current': p.isCurrent }"
                      @click="handlePlatformSelect(p)"
                    >
                      <span>{{ p.label }}</span>
                      <ElIcon v-if="p.isCurrent" class="platform-check"
                        ><CircleCheckFilled
                      /></ElIcon>
                    </ElDropdownItem>
                  </ElDropdownMenu>
                </template>

                <!-- 教师切换学校区块（置顶） -->
                <template v-if="isTeacher() && (localUserInfo?.teacherSchools?.length ?? 0) > 0">
                  <div class="dropdown-school-block px-3 py-2">
                    <div class="dropdown-school-title text-xs text-gray-400 mb-2">切换当前学校</div>
                    <div
                      v-for="schoolItem in localUserInfo.teacherSchools"
                      :key="schoolItem.deptCode"
                      class="dropdown-school-item flex items-center justify-between gap-2 px-2 py-2 rounded-md cursor-pointer"
                      :class="{ 'is-current': schoolItem.deptCode === localUserInfo.deptCode }"
                      @click="handleChangeSchool(schoolItem)"
                    >
                      <span class="text-sm">{{ schoolItem.deptName }}</span>
                      <ElIcon v-if="schoolItem.deptCode === localUserInfo.deptCode" color="#22C384">
                        <CircleCheckFilled />
                      </ElIcon>
                    </div>
                  </div>
                  <ElDivider class="!my-1" />
                </template>

                <!-- 教学管理暂不显示个人中心 -->
                <ElDropdownMenu v-if="!isTeacherRoute">
                  <ElDropdownItem :command="CommandEnum.USER">个人中心</ElDropdownItem>
                </ElDropdownMenu>

                <ElDropdownMenu>
                  <ElDropdownItem :command="CommandEnum.ACTIVATE">激活码</ElDropdownItem>
                </ElDropdownMenu>

                <ElDropdownMenu>
                  <ElDropdownItem :command="CommandEnum.EXIT">退出登录</ElDropdownItem>
                </ElDropdownMenu>
              </div>
            </template>
          </ElDropdown>
        </div>
      </div>
    </ElHeader>
  </div>
</template>
<script setup lang="ts">
import { Search, OfficeBuilding, CircleCheckFilled } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { ref, onMounted, onUnmounted } from 'vue';
import useRouteStore from '@/stores/route';
import { useLayoutStore } from '@/stores/index';
import useSchoolSwitchStore from '@/stores/schoolSwitch';
import {
  isTeacher,
  isAdmin,
  isStudent,
  exitLoginFunc,
  storageLoginSuccessInfo,
  getUserInfo,
  getUnifyToken,
  checkNeedOpenActivationModal,
  checkStudentActivation,
} from '@/utils';
import { isTablet } from '@/utils/device';
import { changeBandSchoolService, getUserInfoService, enterClazzService } from '@/api';
import type { TeacherSchool } from '@/types/modules/user';

import DefaultAvatar from '@/assets/images/user/icon/默认头像.svg';
import { ClassUtil } from '@/utils/ClassUtil';
import { ErrorMsgEnum } from '@/utils/Const';

const router = useRouter();
const routeStore = useRouteStore();
const { isLoginPage, isHomePage, isTeacherRoute } = storeToRefs(routeStore);
const layoutStore = useLayoutStore();
const { activeCodeDialogVisible } = storeToRefs(layoutStore);

// 用户信息统一从 Local 读，用 ref 便于切换学校后更新展示
const localUserInfo = ref<ReturnType<typeof getUserInfo>>(getUserInfo());

function syncLocalUserInfo() {
  localUserInfo.value = getUserInfo();
}

enum CommandEnum {
  USER = 'user',
  EXIT = 'exit',
  ACTIVATE = 'activate',
}

interface PlatformItem {
  key: string;
  label: string;
  isCurrent: boolean;
}

const platformList = ref<PlatformItem[]>([]);

const CommandFuncMap = {
  [CommandEnum.USER]: () => {
    router.push('/user');
  },
  [CommandEnum.EXIT]: () => exitLoginFunc(router),
  [CommandEnum.ACTIVATE]: () => {
    activeCodeDialogVisible.value = true;
  },
};

function handleCommandFunc(command: CommandEnum) {
  CommandFuncMap[command]();
}

const isScrolled = ref(false);
const classNumber = ref('');

function handleScroll() {
  isScrolled.value = window.scrollY > 0;
}

function handleTeacherEnter() {
  // 检查用户学习平台是否已激活
  if (checkNeedOpenActivationModal()) {
    activeCodeDialogVisible.value = true;
    return;
  }

  router.push({ name: isTeacherRoute.value ? 'Home' : 'TeacherHome' });
}

onMounted(() => {
  syncLocalUserInfo();
  window.addEventListener('scroll', handleScroll);
  handleScroll();
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});

// 从登录页跳转后（首次登录）从 Local 同步一次，保证顶栏学校等展示
watch(
  () => router.currentRoute.value.name,
  (name) => {
    if (name !== 'Login') syncLocalUserInfo();
  },
);

const schoolSwitchStore = useSchoolSwitchStore();

async function handleChangeSchool(schoolItem: TeacherSchool) {
  if (schoolItem.deptCode === localUserInfo.value?.deptCode) return;
  try {
    const res = await changeBandSchoolService({ deptCode: schoolItem.deptCode });
    if ((res as any).code === 0 || (res as any).code === 200) {
      const userInfoRes = await getUserInfoService();
      const newUserInfo = (userInfoRes as any).data;
      if (newUserInfo) {
        storageLoginSuccessInfo(newUserInfo, getUnifyToken() ?? '');
        localUserInfo.value = newUserInfo;
        schoolSwitchStore.notifySchoolSwitched();
      }
      ElMessage.success(`已切换到 ${schoolItem.deptName}`);
    }
  } catch {
    // 错误已由请求拦截器统一处理
  }
}

/**
 * 处理平板中的平台切换
 */
function handleSwitchPlatform() {
  if (!window.zqzz) return;
  try {
    const list = JSON.parse(window.zqzz.getAvailablePlatforms()) as PlatformItem[];
    platformList.value = list;
  } catch {
    // 获取失败静默处理
  }
}

/**
 * 切换平台
 * @param platform 平台信息
 */
function handlePlatformSelect(platform: PlatformItem) {
  if (platform.isCurrent) return;
  window.zqzz!.switchPlatform(platform.key);
}

async function handleEnterClazz() {
  if (!classNumber.value) {
    ElMessage.warning('请输入课堂号');
    return;
  }
  // 检查学生是否已激活
  if (checkStudentActivation()) return;
  try {
    const res = await enterClazzService({ classNumber: classNumber.value });
    if (res.code === 0 && res.data) {
      const { appId, catalogId, id, fileId } = res.data;
      console.log(res.data, '课堂信息');
      ElMessage.success('进入课堂中，请稍候...');
      setTimeout(() => {
        if (appId && fileId) {
          ClassUtil.gotoBCGiveClass({ appId, catalogId }, id, classNumber.value, fileId);
        } else if (!appId && fileId) {
          ClassUtil.gotoPPTGiveClass({ fileId, catalogId }, id, classNumber.value);
        } else if (!appId && !fileId && id) {
          // 如果没有 appId 并且没有 fileId，但是有 id，此处说明是录播课`
          ElMessage.error(`不支持的课堂类型，${ErrorMsgEnum.COMMON}`);
          ``;
        } else {
          ElMessage.error(`进入课堂失败，${ErrorMsgEnum.COMMON}`);
        }
      }, 1000);
    }
  } catch {
    // 错误已由请求拦截器统一处理
  }
}

onMounted(() => {
  syncLocalUserInfo();
  handleSwitchPlatform();
});

watch(
  () => schoolSwitchStore.switchTick,
  () => {
    syncLocalUserInfo();
  },
);
</script>
<style lang="scss" scoped>
.header-layout {
  height: 72px;
  background: var(--bg-headerBg);

  .right {
    .search {
      :deep(.el-input) {
        .el-input-group__append {
          width: 32px;
          max-height: 32px;
          padding: 0;
          .el-button {
            padding: 0;
            padding-top: 2px;
            max-width: 32px;
            max-height: 32px;
            border-top-left-radius: 0;
            border-bottom-left-radius: 0;

            &:hover {
              opacity: 0.8;
            }

            .el-icon {
              color: #fff;
            }
          }
        }
      }
    }

    .current-school-tag {
      .current-school-name {
        color: var(--el-color-primary);
        font-weight: 500;
        max-width: 160px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
}

.header-layout.is-login-page {
  background: var(--bg-headerBg);
}

.header-layout.is-home-page {
  background: transparent;
}

.header-layout.is-teacher-page {
  background: none;
}

.header-layout.is-scrolled {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(8px);
}

.school-dropdown-wrap {
  .dropdown-school-block {
    min-width: 180px;

    .dropdown-school-item {
      transition: background-color 0.2s;

      &:hover {
        background-color: var(--el-fill-color-light);
      }

      &.is-current {
        background-color: var(--el-color-primary-light-9);
        color: var(--el-color-primary);
        font-weight: 500;
      }
    }
  }

  :deep(.platform-tip) {
    font-size: 0.75rem;
    color: #999;
    padding: 0.5rem 1.25rem 0;
    pointer-events: none;
    cursor: default;
  }

  :deep(.platform-item) {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;

    .platform-check {
      color: var(--el-color-primary);
    }

    &.is-current {
      cursor: default;
      background-color: var(--el-dropdown-menuItem-hover-fill);
      color: var(--el-dropdown-menuItem-hover-color);
    }
  }
}
</style>
