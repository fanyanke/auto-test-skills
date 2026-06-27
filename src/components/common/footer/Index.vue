<template>
  <div
    class="footer-layout w-full text-white text-base flex flex-col items-center justify-between pt-8 pb-10"
  >
    <!-- 协议 -->
    <div class="line-1">
      <div class="protocol-layout flex items-center gap-3">
        <span class="cursor-pointer" @click="openFileDialog(ProtocolType.User)">用户协议</span>
        <span class="-mt-1">|</span>
        <span class="cursor-pointer" @click="openFileDialog(ProtocolType.Privacy)">隐私政策</span>
        <span class="-mt-1">|</span>
        <span class="cursor-pointer" @click="openFileDialog(ProtocolType.Legal)">法律声明</span>
      </div>
    </div>

    <!-- 版权 -->
    <div class="line-2">
      <div class="copyright-layout flex gap-8">
        <span>主办单位： 北京中企智造科技有限公司</span>
        <span class="cursor-pointer" @click="openUrl()">备案号：京ICP备2021016837号-3</span>
        <div class="flex items-center gap-2">
          <img src="https://ebook-mypep.mypep.cn/static/xxkj/assets/images/icon-beian.png" alt="" />
          <span>京公网安备 11010502052193号</span>
        </div>
        <!-- <span>办公地址：北京市海淀区中关村南大街17号院1号楼</span> -->
      </div>
    </div>

    <!-- 客服 -->
    <!-- <div class="line-3">
      <div class="customer-service-layout flex gap-8">
        <span>客服电话：400-699-6958（工作日9:00-17:00）</span>
      </div>
    </div> -->

    <!-- 弹窗 -->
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
    <ProtocolDialog
      v-model:visible="showLegalNoticeDialog"
      title="法律声明"
      :content="legalNoticeContent"
    />
  </div>
</template>
<script setup lang="ts">
import { isTablet } from '@/utils/device.ts';
import ProtocolDialog from '../protocol-content/ProtocolDialog.vue';
import {
  userAgreementContent,
  privacyPolicyContent,
  legalNoticeContent,
} from '@/utils/protocolContent';

enum ProtocolType {
  User = 'user',
  Privacy = 'privacy',
  Legal = 'legal',
}

const showUserAgreementDialog = ref(false);
const showPrivacyPolicyDialog = ref(false);
const showLegalNoticeDialog = ref(false);

function openUrl() {
  if (isTablet()) {
    return;
  }

  window.open('https://beian.miit.gov.cn/');
}

function openFileDialog(type: ProtocolType) {
  switch (type) {
    case ProtocolType.User:
      showUserAgreementDialog.value = true;
      break;
    case ProtocolType.Privacy:
      showPrivacyPolicyDialog.value = true;
      break;
    case ProtocolType.Legal:
      showLegalNoticeDialog.value = true;
      break;
  }
}

onMounted(() => {});
</script>
<style scoped lang="scss">
.footer-layout {
  background-color: var(--el-color-primary);
  height: 140px;
}
</style>
