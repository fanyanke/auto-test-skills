<template>
  <div class="review-card bg-white rounded-xl p-6 shadow-sm max-h-296px overflow-hidden">
    <div class="mb-2 text-xl font-medium text-50 ellipsis">{{ item.clazzName }}</div>
    <div class="mb-4 text-sm text-200">授课时间：{{ item.createTime }}</div>

    <div class="flex flex-col gap-3 mb-6 info-list">
      <div class="flex items-center gap-2 text-base text-100">
        <svg
          class="size-5 icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
        <span
          >课堂练习：<span class="font-medium text-primary">{{ item.worksList.length }}</span></span
        >
      </div>
      <div class="flex items-center gap-2 text-base text-100">
        <svg
          class="size-5 icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
        </svg>
        <span
          >完成情况：<span class="font-medium text-primary"
            >{{ completedCount }}/{{ item.worksList.length }}</span
          ></span
        >
      </div>
      <div class="flex items-center gap-2 text-base text-100">
        <svg
          class="size-5 icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
        <span
          >批改情况：<span class="font-medium text-primary"
            >{{ gradedCount }}/{{ item.worksList.length }}</span
          ></span
        >
      </div>
    </div>

    <div class="flex items-center justify-end gap-3">
      <ElButton type="primary" plain v-if="item.worksList.length" @click="handleViewPractice"
        >查看练习</ElButton
      >
      <ElButton v-if="!isPseudoLive" type="primary" @click="handlePreviewCourseware"
        >课件预览</ElButton
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CourseReviewItem } from '@/types/modules/api/course';
import { ClassOption, ClassStatusEnum } from '@/utils/ClassUtil';
import { CourseReviewConst } from '@/utils/Const';

const props = defineProps<{
  item: CourseReviewItem;
  isPseudoLive?: boolean;
}>();

const emit = defineEmits<{}>();

const completedCount = computed(
  () => props.item.worksList.filter((w) => w.state === 1 || w.state === 2).length,
);

const gradedCount = computed(() => props.item.worksList.filter((w) => w.score != null).length);

function handleViewPractice() {
  // 查看练习需要存储该字段，编创需要
  sessionStorage.setItem('isViewJob', 'true');

  const option = new ClassOption(
    props.item.id,
    undefined,
    undefined,
    props.item.appId,
    props.item.catalogId,
    undefined,
    undefined,
    ClassStatusEnum.PREPARE_CLASS,
  );
  const params = ClassOption.getUrlParams(option);
  location.href = `${location.origin}/view/classes?${params}&ai=${CourseReviewConst.AI}`;
}

function handlePreviewCourseware() {
  // 预览课件不需要存储该字段
  sessionStorage.removeItem('isViewJob');

  const option = new ClassOption(
    undefined,
    undefined,
    undefined,
    props.item.appId,
    props.item.catalogId,
    undefined,
    undefined,
    ClassStatusEnum.PREPARE_CLASS,
  );
  const params = ClassOption.getUrlParams(option);
  location.href = `${location.origin}/view/classes?${params}&ai=${CourseReviewConst.AI}&previewFrom=${CourseReviewConst.PREVIEW_FROM}`;
}
</script>

<style scoped lang="scss">
.review-card {
  .text-primary {
    color: var(--el-color-primary);
  }

  .ellipsis {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
