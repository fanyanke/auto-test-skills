<template>
  <div v-loading="loading" class="course-review-layout main-center-layout flex-col justify-between">
    <div class="grid grid-cols-4 gap-4 p-6 items-start w-full">
      <ReviewCard
        v-for="item in reviewData"
        :key="item.id"
        :item="item"
        :is-pseudo-live="isPseudoLive"
      />
    </div>
    <ElEmpty class="flex-1" v-if="!loading && !reviewData.length" description="暂无回顾数据" />
    <Pagination
      v-if="total > 0"
      class="px-6 pb-6"
      :current-page="current"
      :page-size="size"
      :total="total"
      layout="total, prev, pager, next"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script lang="ts" setup>
import useRouteStore from '@/stores/route';
import { getCourseReviewService } from '@/api';
import type { CourseReviewItem } from '@/types/modules/api/course';
import ReviewCard from './components/ReviewCard.vue';
import Pagination from '@/components/common/pagination/Index.vue';

const PAGE_SIZE = 8;

const props = defineProps<{
  id: string;
}>();

const route = useRoute();
const routeStore = useRouteStore();

const loading = ref(false);
const reviewData = ref<CourseReviewItem[]>([]);
const current = ref(1);
const total = ref(0);
const size = ref(PAGE_SIZE);
const isPseudoLive = computed(() => route.query.isPseudoLive === '1');

async function fetchCourseReview() {
  if (!props.id) return;
  loading.value = true;
  try {
    const res = await getCourseReviewService({
      current: current.value,
      size: size.value,
      params: { courseId: props.id },
    });
    if (res.code === 0 && res.data) {
      reviewData.value = res.data.records || [];
      total.value = res.data.total || 0;
    }
  } finally {
    loading.value = false;
  }
}

function handleCurrentChange(page: number) {
  current.value = page;
  fetchCourseReview();
}

onMounted(() => {
  routeStore.setExtraBreadcrumbs([
    {
      name: '课程详情',
      path: `/course/${props.id}`,
      clickable: true,
    },
  ]);
  fetchCourseReview();
});

onUnmounted(() => {
  routeStore.clearExtraBreadcrumbs();
});
</script>

<style lang="scss" scoped></style>
