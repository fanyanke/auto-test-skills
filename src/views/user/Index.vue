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
          <!-- 循环遍历账号信息 -->
          <div class="flex" v-for="(value, key) in accountInfo" :key="key">
            <span class="left text-right text-200 text-lg">{{ key + '：' }}</span>
            <span class="right flex-1 text-left text-50 text-xl">{{ value }}</span>
          </div>
        </div>
      </div>
      <div v-else class="user-info-layout w-full rounded-lg p-5">
        <div class="title-header flex items-center gap-2 text-50 text-lg mb-4">
          <span class="line rounded-xl h-5 w-1"></span>
          <span>用户信息</span>
        </div>
        <div class="content flex gap-5 flex-col">
          <!-- 循环遍历用户信息 -->
          <div class="flex" v-for="(value, key) in userInfo" :key="key">
            <span class="left text-right text-200 text-lg">{{ key + '：' }}</span>
            <span class="right text-left text-50 text-xl">{{ value }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router';
import type { UserInfo } from '@/types/modules/user';
import { getUserInfo, exitLoginFunc } from '@/utils';
import ExitIcon from '@/components/icons/Exit.vue';
import AccountInfoIcon from '@/assets/images/user/icon/账号信息.svg';
import UserInfoIcon from '@/assets/images/user/icon/用户信息.svg';
import DefaultAvatar from '@/assets/images/user/icon/默认头像.svg';
import { isStudent } from '@/utils';

const router = useRouter();

// 由于用户信息并不会在当前项目任何地方更改，所以不需要响应式，直接解构即可
const {
  avatar,
  userName,
  mobile,
  idCard,
  realName,
  roles,
  city,
  school,
  clazzName,
  province,
  county,
  grade,
} = getUserInfo() as UserInfo;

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
  身份: roles[0] === 'teacher' ? '老师' : roles[0] === 'student' ? '学生' : roles[0] || '未知',
  姓名: realName,
  所在城市: [province, city, county].filter(Boolean).join(' / ') || '暂未选择城市',
  学校: school || '暂未进入学校',
});

if (isStudent()) {
  userInfo.value['班级'] = [grade, clazzName].filter(Boolean).join('') || '暂未进入班级';
}

const activeMenu = ref('account');

onMounted(() => {});
</script>
<style scoped lang="scss">
.left-layout {
  background-color: var(--bg-50);

  .info-menu {
    .account-info-menu,
    .user-info-menu {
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
.left {
  width: 90px;
}

.line {
  background-color: var(--el-color-primary);
}
</style>
