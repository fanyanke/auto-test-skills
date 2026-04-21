<template>
  <div
    class="class-practice-list-layout flex flex-col flex-1 p-6 bg-white overflow-y-auto hide-scrollbar rounded-xl"
    :class="{ '!p-0': route.query.showType }"
  >
    <RouterView />
  </div>
</template>

<script setup lang="ts">
const route = useRoute();
</script>

<style scoped lang="scss"></style>
