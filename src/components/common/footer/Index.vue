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
        <span>版权所有：人教数字出版有限公司</span>
        <span class="cursor-pointer" @click="openUrl()">备案号：京ICP备11048806号-2</span>
        <div class="flex items-center gap-2">
          <img src="https://ebook-mypep.mypep.cn/static/xxkj/assets/images/icon-beian.png" alt="" />
          <span>京公网安备 11010802020304号</span>
        </div>
        <span>办公地址：北京市海淀区中关村南大街17号院1号楼</span>
      </div>
    </div>

    <!-- 客服 -->
    <div class="line-3">
      <div class="customer-service-layout flex gap-8">
        <span>办公地址：北京市海淀区中关村南大街17号院1号楼</span>
        <span>客服电话：400-699-6958（工作日9:00-17:00）</span>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ElMessage } from 'element-plus';
enum ProtocolType {
  User = 'user',
  Privacy = 'privacy',
  Legal = 'legal',
}

function openUrl() {
  window.open('https://beian.miit.gov.cn/');
}

function openFileDialog(type: ProtocolType) {
  switch (type) {
    case ProtocolType.User:
      ElMessage.success('打开用户协议');
      break;
    case ProtocolType.Privacy:
      ElMessage.success('打开隐私政策');
      break;
    case ProtocolType.Legal:
      ElMessage.success('打开法律声明');
      break;
  }
}

onMounted(() => {});
</script>
<style scoped lang="scss">
.footer-layout {
  background-color: var(--el-color-primary);
  height: 170px;
}
</style>
