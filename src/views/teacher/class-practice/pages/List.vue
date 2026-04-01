<template>
  <div class="class-practice-list-layout flex-1" v-loading="loading">
    <ElCollapse
      expand-icon-position="left"
      v-model="activeNames"
      class="custom-collapse border-none"
    >
      <ElCollapseItem v-for="level in classLevelList" :key="level.id" :name="level.id">
        <template #title>
          <div class="level-header flex items-center justify-between w-full pr-4">
            <div class="flex items-center gap-2">
              <span class="text-base font-bold text-gray-800">{{ level.deptName }}</span>
              <span class="text-sm text-gray-400">共({{ level.children?.length || 0 }})个班级</span>
            </div>
          </div>
        </template>
        <div class="class-cards-container flex flex-wrap gap-3">
          <div
            v-for="item in level.children"
            :key="item.id"
            class="class-card relative flex flex-col justify-between p-5 rounded-xl w-[380px] h-[112px] cursor-pointer group overflow-hidden"
            @click="toDetail(level.deptName, item)"
          >
            <div
              class="w-[78px] h-[28px] flex items-center gap-1 justify-center rounded-es-lg rounded-ws-lg absolute right-0 top-0 pointer-events-none transition-opacity text-white"
              :style="{
                backgroundColor: CLASS_PROGRESS_BG_COLOR[item.progress || '未分班'].bg,
              }"
            >
              <img
                class="size-4 max-w-4 max-h-4"
                :src="CLASS_PROGRESS_BG_COLOR[item.progress || '未分班'].icon"
                alt=""
              />
              <span>{{ item.progress || '未分班' }}</span>
            </div>

            <div class="card-top flex justify-between items-start z-10">
              <div class="flex items-center gap-1">
                <span class="text-lg font-bold text-[#333] truncate max-w-[140px]">{{
                  item.deptName
                }}</span>
                <ElIcon
                  v-if="item.isSelfCreate"
                  class="text-gray-400 hover:text-primary cursor-pointer transition-colors"
                  :size="16"
                  ><EditPen
                /></ElIcon>
              </div>
            </div>

            <div class="card-bottom flex items-center justify-between gap-5 z-10">
              <div class="info flex items-center gap-5">
                <div class="flex items-center gap-1.5 text-100">
                  <img :src="UserCountIcon" alt="" class="size-4 max-w-4 max-h-4" />
                  <span>{{ item.userCount }}</span>
                </div>
                <div class="flex items-center gap-1.5 text-100">
                  <img :src="GroupCountIcon" alt="" class="size-4 max-w-4 max-h-4" />
                  <div class="group-count">
                    <span>{{ item.groupCount }}</span>
                    <span>组</span>
                  </div>
                </div>
              </div>
              <ElButton type="primary" plain @click.stop="gotoPractice(level.deptName, item)"
                >查看练习</ElButton
              >
            </div>
          </div>
        </div>
      </ElCollapseItem>
    </ElCollapse>
  </div>
</template>
<script setup lang="ts">
import { getClassLevelManageListService } from '@/api/modules/class';
import type { ClassLevelType, ClassChildrenType } from '@/types/modules/class';
import { Plus, Notebook, EditPen, UserFilled, Delete } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { CLASS_PROGRESS_BG_COLOR } from '@/utils/statusMap';
import UserCountIcon from '@/assets/images/course/人数.svg';
import GroupCountIcon from '@/assets/images/course/分组.svg';

const router = useRouter();
const classLevelList = ref<ClassLevelType[]>([]);
const activeNames = ref<string[]>([]);
const loading = ref(false);

/**
 * 获取年级班级列表
 */
function getManageList() {
  loading.value = true;
  getClassLevelManageListService()
    .then(res => {
      if (res.code === 0 && res.data) {
        classLevelList.value = res.data;
        // 默认展开所有
        activeNames.value = res.data.map(item => item.id);
      }
    })
    .finally(() => {
      loading.value = false;
    });
}

/**
 * 跳转到详情页
 */
function toDetail(levelName: string, item: ClassChildrenType) {
  router.push({
    name: 'ClassPracticeDetail',
    params: { id: item.id },
    // 通过state传递参数，避免路径参数过长
    state: {
      levelName,
      name: item.deptName,
      classId: item.id,
      startTime: item.periodStartDate,
      endTime: item.periodEndDate,
      progress: item.progress,
    },
  });
}

function gotoPractice(levelName: string, item: ClassChildrenType) {
  router.push({
    name: 'StudentPractice',
    params: {
      id: item.id,
    },
    query: {
      showType: 1,
    },
  });
}

onMounted(() => {
  getManageList();
});
</script>
<style scoped lang="scss">
.custom-collapse {
  :deep(.el-collapse-item__header) {
    height: 54px;
    line-height: 54px;
    border-bottom: 1px solid #f0f0f0;
    background-color: transparent;
    &.is-active {
      border-bottom-color: transparent;
    }
  }
  :deep(.el-collapse-item__wrap) {
    border-bottom: none;
    background-color: transparent;
  }
  :deep(.el-collapse-item__content) {
    padding-bottom: 30px;
  }

  .class-cards-container {
  }
}

.class-card {
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  border-radius: 8px;
  background:
    url('../../../../assets/images/course/练习bg.png') no-repeat right top / 100px,
    linear-gradient(180deg, #ccd5eb, #e6eaf5);

  &:hover {
    background-color: #eaf7f6;
    border-color: var(--el-color-primary);
  }

  .view-practice {
    transition: all 0.2s ease;
  }

  .el-button {
    background-color: #fff;

    &:hover {
      background-color: var(--el-color-primary);
    }
  }

  .card-bottom {
    font-size: 15px;
    .group-count {
    }
  }
}
</style>
