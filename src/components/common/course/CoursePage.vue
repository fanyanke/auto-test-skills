<template>
  <div class="course-page-layout">
    <Course :CourseCover="CourseCover" :courseInfoCardList="courseInfoCardList" />

    <div class="flex items-center justify-between mt-6 search-layout">
      <span class="text-2xl text-50">课程大纲</span>
      <ElInput class="border-radius-el-input-append !w-52" placeholder="请输入课程">
        <template #append>
          <ElButton
            class="!bg-primary items-center justify-center flex"
            type="primary"
            :icon="Search"
          >
          </ElButton>
        </template>
      </ElInput>
    </div>

    <!-- 课程大纲 -->
    <div class="mt-4 course-outline-layout">
      <div class="course-outline-list">
        <el-collapse v-model="activeName">
          <div
            class="relative overflow-hidden rounded-lg course-outline-item"
            v-for="item in courseOutlineList"
          >
            <slot name="course-right-content">
              <ElButton type="primary" class="absolute h-9 w-28 right-5">查看作业</ElButton>
            </slot>
            <el-collapse-item :title="item.title" :name="item.title">
              <div class="flex flex-1 course-info-layout">
                <!-- 资源列表 -->
                <div class="course-resource-layout w-[424px] bg-slate-400">
                  <div class="course-resource-item" v-for="resource in item.resources">
                    {{ resource.name }}
                  </div>
                </div>
                <!-- 资源内容 -->
                <div class="flex-1 p-5 course-resource-info"></div>
              </div>
            </el-collapse-item>
          </div>
        </el-collapse>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { Search } from '@element-plus/icons-vue';

import Course from '@/components/common/course/Index.vue';

import CourseCover from '@/assets/images/home/课程封面.png';
import CourseCountIcon from '@/assets/images/home/icon/课件数.svg';
import CourseTimeIcon from '@/assets/images/home/icon/课时数.svg';
import CourseParticipantIcon from '@/assets/images/home/icon/参与人数.svg';
import CourseCompletionIcon from '@/assets/images/home/icon/完成度.svg';

type CourseInfoCard = {
  icon: string;
  title: string;
  content: string;
};

type Resource = {
  id: number;
  name: string;
  type: string;
  size: number;
  url: string;
};

type CourseOutlineItem = {
  title: string;
  // 资源列表
  resources: Resource[];
};

const props = withDefaults(
  defineProps<{
    CourseCover?: string;
    courseInfoCardList: CourseInfoCard[];
    courseOutlineList: CourseOutlineItem[];
  }>(),
  {
    CourseCover: CourseCover,
    courseInfoCardList: () => [
      { icon: CourseTimeIcon, title: '课时数', content: '10' },
      { icon: CourseCountIcon, title: '课件数', content: '10' },
      { icon: CourseParticipantIcon, title: '参与人数', content: '10' },
      { icon: CourseCompletionIcon, title: '完成度', content: '10' },
    ],
    courseOutlineList: () => [],
  },
);

const emit = defineEmits<{}>();

const activeName = ref([1, 2]);

const courseOutlineList = computed<CourseOutlineItem[]>(() => props.courseOutlineList);

onMounted(() => {});
</script>
<style scoped lang="scss">
.course-page-layout {
  :deep(.content) {
    padding: 0;

    .cover {
      max-height: 240px;
    }
  }

  .search-layout {
    :deep(.el-input) {
      .el-input-group__append {
        width: 32px;
        max-height: 32px;
        padding: 0;
        .el-button {
          padding: 0;
          padding-top: 2px;
          max-width: 32px;
          max-height: 32px;
          border-top-left-radius: 0;
          border-bottom-left-radius: 0;

          &:hover {
            opacity: 0.8;
          }

          .el-icon {
            color: #fff;
          }
        }
      }
    }
  }

  .course-outline-layout {
    * {
      // 禁止选中文字
      user-select: none;
    }
    .course-outline-list {
      :deep(.el-collapse) {
        .course-outline-item {
          margin-bottom: 24px;

          .el-button {
            top: 17px;
          }

          .el-collapse-item {
            max-height: 720px;

            .el-collapse-item__header {
              min-height: 68px;
              max-height: 68px;
              padding: 16px 20px;
              font-size: 24px;

              .el-collapse-item__title {
                order: 2;
                margin-left: 12px;
              }
            }

            .el-collapse-item__wrap {
              .el-collapse-item__content {
                padding-bottom: 0;
                min-height: 650px;
                display: flex;
              }
            }
          }

          .el-collapse-item__header {
            background-color: #e6eaf5;
          }
        }

        .course-outline-item:last-child {
          margin-bottom: 0;
        }

        .el-collapse-item.is-active {
          .el-collapse-item__header {
            color: var(--el-color-primary);
          }
        }
      }
    }
  }
}
</style>
