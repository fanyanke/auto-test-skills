<template>
  <div class="course-record-layout flex flex-col flex-1 p-4">
    <TeacherRouteBreadcrumb />

    <RouterView> </RouterView>
  </div>
</template>
<script setup lang="ts">
import TeacherRouteBreadcrumb from '@/components/common/teacher-route-breadcrumb/Index.vue';
</script>
<style scoped lang="scss">
.course-record-layout {
}
</style>
