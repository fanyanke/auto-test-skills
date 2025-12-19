<template>
  <div class="user-info-layout main-center-layout p-6 flex flex-col gap-5">
    <div class="account-layout bg-white w-full rounded-lg p-5">
      <div class="title-header flex items-center gap-2 text-50 text-lg">
        <img class="text-base" :src="AccountInfoIcon" alt="icon" />
        <span>账号信息</span>
      </div>
      <hr class="my-4" />
      <div class="content flex gap-5 flex-col">
        <!-- 循环遍历账号信息 -->
        <div class="flex" v-for="(value, key) in accountInfo" :key="key">
          <span class="left text-right text-200 text-lg">{{ key + '：' }}</span>
          <span class="right flex-1 text-left text-50 text-xl">{{ value }}</span>
        </div>
      </div>
    </div>
    <div class="user-info-layout bg-white w-full rounded-lg p-5">
      <div class="title-header flex items-center gap-2 text-50 text-lg">
        <img class="text-base" :src="UserInfoIcon" alt="icon" />
        <span>用户信息</span>
      </div>
      <hr class="my-4" />
      <div class="content flex gap-5 flex-col">
        <!-- 循环遍历用户信息 -->
        <div class="flex" v-for="(value, key) in userInfo" :key="key">
          <span class="left text-right text-200 text-lg">{{ key + '：' }}</span>
          <span class="right text-left text-50 text-xl">{{ value }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import type { UserInfo } from '@/types/modules/user';
import { getUserInfo } from '@/utils';
import AccountInfoIcon from '@/assets/images/user/icon/账号信息.svg';
import UserInfoIcon from '@/assets/images/user/icon/用户信息.svg';

// 由于用户信息并不会在当前项目任何地方更改，所以不需要响应式，直接解构即可
const {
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
const userInfo = ref({
  身份: roles[0] === 'teacher' ? '老师' : roles[0] === 'student' ? '学生' : roles[0] || '未知',
  姓名: realName,
  所在城市: `${province} / ${city} / ${county}` || '暂未选择城市',
  学校: school || '暂未进入学校',
  班级: grade + clazzName || '暂未进入班级',
});

onMounted(() => {});
</script>
<style scoped lang="scss">
.left {
  width: 90px;
}
</style>
