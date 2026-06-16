<template>
  <div class="user-info-layout main-center-layout flex flex-row overflow-hidden">
    <div class="left-layout w-72 self-stretch pt-14 pb-6 flex flex-col">
      <div class="user-header flex flex-col items-center mb-6">
        <ElAvatar class="!size-24 mb-5" :src="avatar || DefaultAvatar" />
        <span class="mb-1">{{ userName }}</span>
        <span class="text-100">{{ mobile || '暂未绑定' }}</span>
      </div>
      <div class="info-menu flex flex-col">
        <div
          class="account-info-menu flex items-center justify-center gap-2 cursor-pointer"
          :class="{ active: activeMenu === 'account' }"
          @click="activeMenu = 'account'"
        >
          <img class="text-base size-5" :src="AccountInfoIcon" alt="icon" />
          <span>账号信息</span>
        </div>
        <div
          class="user-info-menu flex items-center justify-center gap-2 cursor-pointer"
          :class="{ active: activeMenu === 'user' }"
          @click="activeMenu = 'user'"
        >
          <img class="size-5" :src="UserInfoIcon" alt="icon" />
          <span>用户信息</span>
        </div>
        <div
          class="active-info-menu flex items-center justify-center gap-2 cursor-pointer"
          :class="{ active: activeMenu === 'activate' }"
          @click="activeMenu = 'activate'"
        >
          <img class="size-5" :src="UserInfoIcon" alt="icon" />
          <span>激活内容</span>
        </div>
      </div>
      <div
        class="out-login flex items-center justify-center gap-2 mt-auto cursor-pointer"
        @click="exitLoginFunc(router)"
      >
        <ExitIcon />
        <span>退出登录</span>
      </div>
    </div>
    <div class="right-layout flex-1">
      <div v-if="activeMenu === 'account'" class="account-layout w-full rounded-lg p-5">
        <div class="title-header flex items-center gap-2 text-50 text-lg mb-4">
          <span class="line rounded-xl h-5 w-1"></span>
          <span>账号信息</span>
        </div>
        <div class="content flex gap-5 flex-col">
          <div class="flex" v-for="(value, key) in accountInfo" :key="key">
            <span class="left text-right text-200 text-lg">{{ key + '：' }}</span>
            <span class="right flex-1 text-left text-50 text-xl">{{ value }}</span>
          </div>
        </div>
      </div>
      <div v-else-if="activeMenu === 'user'" class="user-info-layout w-full rounded-lg p-5">
        <div class="title-header flex items-center gap-2 text-50 text-lg mb-4">
          <span class="line rounded-xl h-5 w-1"></span>
          <span>用户信息</span>
        </div>
        <div class="content flex gap-5 flex-col">
          <div
            v-for="(value, key) in userInfo"
            :key="key"
            v-show="
              !(isTeacher() && teacherSchools.length > 0 && (key === '所在城市' || key === '学校'))
            "
            class="flex"
          >
            <span class="left text-right text-200 text-lg">{{ key + '：' }}</span>
            <div class="right text-left text-50 text-xl">
              <template v-if="Array.isArray(value)">
                <div v-for="(item, index) in value" :key="index" class="mb-2">{{ item }}</div>
              </template>
              <template v-else>{{ value }}</template>
            </div>
          </div>
        </div>

        <!-- 教师任职学校列表 -->
        <template v-if="isTeacher() && teacherSchools.length > 0">
          <div class="title-header flex items-center gap-2 text-50 text-lg mt-8 mb-4">
            <span class="line rounded-xl h-5 w-1"></span>
            <span>任职学校</span>
          </div>
          <div class="teacher-schools-list flex flex-col gap-2">
            <div
              v-for="schoolItem in teacherSchools"
              :key="schoolItem.deptCode"
              class="school-card flex items-center justify-between rounded-lg px-4 py-3 cursor-pointer"
              :class="{ 'is-current': schoolItem.deptCode === currentDeptCode }"
              @click="handleChangeSchool(schoolItem)"
            >
              <div class="flex flex-col gap-1">
                <span class="school-name text-base font-medium">{{ schoolItem.deptName }}</span>
                <span class="school-region text-sm text-gray-400">
                  {{
                    [schoolItem.province, schoolItem.city, schoolItem.county]
                      .filter(Boolean)
                      .join(' / ')
                  }}
                </span>
              </div>
              <ElTag v-if="schoolItem.deptCode === currentDeptCode" type="success" size="small"
                >当前</ElTag
              >
            </div>
          </div>
        </template>
      </div>

      <div v-else-if="activeMenu === 'activate'" class="activate-layout w-full rounded-lg p-5">
        <div class="activate-list">
          <div
            class="title-header grid grid-cols-[.25rem_1fr_auto] items-center gap-2 text-50 text-lg mb-4"
          >
            <span class="line rounded-xl h-5 w-1"></span>
            <span>激活内容</span>
            <span class="cursor-pointer more-content" @click="activeCodeDialogVisible = true"
              >授权更多内容</span
            >
          </div>
          <div class="content gap-5 grid grid-cols-2 min-h-32">
            <div class="active-item" v-for="item in activateList" :key="item.gradeValue">
              <span class="label text-200 text-lg">{{ item.grade.replace('等级', '课程') }}：</span>
              <span class="content text-xl text-50">{{ item.content }}</span>
            </div>
          </div>
          <div class="title-header flex items-center gap-2 text-50 text-lg mb-4 mt-6">
            <span class="line rounded-xl h-5 w-1"></span>
            <span>激活记录</span>
          </div>
          <div class="content flex gap-5 flex-col">
            <ElTable
              class="rounded-xl hide-scrollbar"
              max-height="29.375rem"
              :data="activateHistoryList.records"
              :cell-style="{
                height: '2.5rem',
              }"
            >
              <ElTableColumn align="center" label="激活内容" prop="content"></ElTableColumn>
              <ElTableColumn align="center" label="激活方式" prop="title"></ElTableColumn>
              <ElTableColumn align="center" label="开通时间" prop="createTime"></ElTableColumn>
              <ElTableColumn align="center" label="有效期" prop="expireDateStr"></ElTableColumn>
            </ElTable>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router';
import useSchoolSwitchStore from '@/stores/schoolSwitch';
import { useLayoutStore } from '@/stores';
import type { TeacherSchool, UserInfo } from '@/types/modules/user';
import { getUserInfo, exitLoginFunc, storageLoginSuccessInfo, getUnifyToken } from '@/utils';
import { isStudent, isTeacher } from '@/utils';
import {
  changeBandSchoolService,
  getUserInfoService,
  getUserActivateService,
  getUserActivateHistoryListService,
} from '@/api';
import type { IActivateContentRoot, IActivateHistoryRoot } from '@/types/modules/user';
import ExitIcon from '@/components/icons/Exit.vue';
import AccountInfoIcon from '@/assets/images/user/icon/账号信息.svg';
import UserInfoIcon from '@/assets/images/user/icon/用户信息.svg';
import DefaultAvatar from '@/assets/images/user/icon/默认头像.svg';

const router = useRouter();

// 用户信息统一从 Local 读，用 ref 便于切换学校后更新展示（主要用于 teacherSchools/deptCode 联动）
const localUserInfo = ref<UserInfo | undefined>(getUserInfo() as UserInfo | undefined);
const userFromLocal = localUserInfo.value;
const {
  avatar,
  userName,
  mobile,
  idCard,
  realName,
  roles,
  city,
  school,
  province,
  county,
  finallyNameList,
} = userFromLocal ?? {};

const teacherSchools = computed(() => localUserInfo.value?.teacherSchools ?? []);
const currentDeptCode = computed(() => localUserInfo.value?.deptCode ?? '');

/**
 * 账号信息
 */
const accountInfo = ref({
  账号: userName,
  手机号: mobile || '暂未绑定',
  登录密码: '**********',
  身份证: idCard || '暂未绑定',
});

/**
 * 用户信息
 */
const userInfo = ref<{ [key: string]: string }>({
  身份:
    roles?.[0] === 'teacher' ? '老师' : roles?.[0] === 'student' ? '学生' : roles?.[0] || '未知',
  姓名: realName ?? '',
  所在城市: [province, city, county].filter(Boolean).join(' / ') || '暂未选择城市',
  学校: school || '暂未进入学校',
});

if (isStudent()) {
  userInfo.value['等级班级'] = finallyNameList?.length ? finallyNameList : ['暂未进入班级'];
}

const activeMenu = ref('account');

const schoolSwitchStore = useSchoolSwitchStore();
const { activeCodeDialogVisible } = storeToRefs(useLayoutStore());

// 激活内容
const activateList = ref<IActivateContentRoot[]>([]);
// 激活历史记录
const activateHistoryList = ref<IActivateHistoryRoot>({
  records: [],
  total: 0,
  size: 0,
  current: 0,
  pages: 0,
});

function syncLocalUserInfo() {
  localUserInfo.value = getUserInfo() as UserInfo | undefined;
  userInfo.value['学校'] = localUserInfo.value?.school || '暂未进入学校';
}

async function handleChangeSchool(schoolItem: TeacherSchool) {
  if (!localUserInfo.value) return;
  if (schoolItem.deptCode === currentDeptCode.value) return;
  try {
    const res = await changeBandSchoolService({ deptCode: schoolItem.deptCode });
    if ((res as any).code === 0 || (res as any).code === 200) {
      const userInfoRes = await getUserInfoService();
      const newUserInfo = (userInfoRes as any).data as UserInfo | undefined;
      if (newUserInfo) {
        storageLoginSuccessInfo(newUserInfo, (getUnifyToken() as string) ?? '');
        localUserInfo.value = newUserInfo;
        userInfo.value['学校'] = newUserInfo.school || '暂未进入学校';
        schoolSwitchStore.notifySchoolSwitched();
      }
      ElMessage.success(`已切换到 ${schoolItem.deptName}`);
    }
  } catch {
    // 错误已由请求拦截器统一处理
  }
}

onMounted(() => {
  syncLocalUserInfo();
});

watch(
  () => schoolSwitchStore.switchTick,
  () => {
    syncLocalUserInfo();
  },
);

watch(activeMenu, () => {
  if (activeMenu.value === 'activate') {
    getUserActivateHistoryListService()
      .then((res) => {
        if (res.code === 0 && res.data) {
          activateHistoryList.value = res.data;
        }
      })
      .finally(() => {});
    getUserActivateService()
      .then((res) => {
        if (res.code === 0 && res.data) {
          activateList.value = res.data;
        }
      })
      .finally(() => {});
  }
});
</script>
<style scoped lang="scss">
.left-layout {
  background-color: var(--bg-50);

  .info-menu {
    .account-info-menu,
    .user-info-menu,
    .active-info-menu {
      height: 52px;
    }

    .active {
      background-color: var(--el-color-primary);
      color: #fff;
    }

    .account-info-menu {
      img {
        filter: invert(82%) sepia(6%) saturate(15%) hue-rotate(19deg) brightness(86%) contrast(87%);
      }
    }

    .account-info-menu.active {
      img {
        filter: none;
      }
    }

    .user-info-menu.active {
      img {
        filter: invert(100%) sepia(48%) saturate(0%) hue-rotate(70deg) brightness(117%)
          contrast(103%);
      }
    }
  }

  .out-login {
    &:hover {
      color: var(--el-color-primary);
    }

    svg {
      font-size: 20px;
    }
  }
}

.right-layout {
  .more-content {
    &:hover {
      color: var(--el-color-primary);
    }
  }
}

.left {
  width: 90px;
}

.line {
  background-color: var(--el-color-primary);
}

.teacher-schools-list {
  .school-card {
    background-color: #fff;
    border: 1px solid transparent;
    transition:
      background-color 0.2s,
      border-color 0.2s;

    &.is-current {
      // background-color: var(--el-color-primary-light-9);
      border-color: var(--el-color-primary);

      .school-name {
        color: var(--el-color-primary);
      }
    }
  }
}
</style>
