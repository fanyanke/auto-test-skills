<template>
  <div class="course-page-layout size-full overflow-y-auto hide-scrollbar flex flex-col">
    <Course :courseInfoCardList="courseInfoCardList" />

    <template v-if="coursewareInfo[0]?.coursewareList?.[0]?.coursewareFile?.length">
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

      <div class="mt-4 course-outline-layout">
        <div class="course-outline-list">
          <el-collapse v-model="activeName" accordion @change="handleCollapseChange">
            <div
              class="relative overflow-hidden rounded-lg course-outline-item flex flex-col gap-4"
              v-for="(courseware, index) in flatCoursewareList"
              :key="courseware.id || index"
            >
              <el-collapse-item
                :title="courseware.coursewareName"
                :name="courseware.coursewareName"
              >
                <template #title>
                  <div class="collapse-header-content flex justify-between items-center">
                    <span>{{ courseware.coursewareName }}</span>
                    <div class="btns" v-if="!isPreview">
                      <template v-if="routeNameComputed === 'TeacherCourseDetail'">
                        <ElButton
                          @click="handleGotoPrepare($event, courseware)"
                          class="!bg-white none-bg hover:opacity-80"
                          type="primary"
                          >去备课
                        </ElButton>
                        <ElButton @click="handleGotoGive($event, courseware)" type="primary"
                          >开始授课</ElButton
                        >
                      </template>

                      <template v-else-if="routeNameComputed === 'CourseDetail'">
                        <ElButton @click="handleGotoHomework($event, courseware)" type="primary"
                          >查看作业</ElButton
                        >
                      </template>
                    </div>
                  </div>
                </template>
                <div class="flex flex-1 course-info-layout">
                  <!-- 资源列表 -->
                  <div
                    class="course-resource-layout primary-scrollbar w-[424px] overflow-y-auto max-h-[650px]"
                  >
                    <div
                      class="flex items-center gap-4 border-b course-resource-item min-h-24"
                      :style="{
                        backgroundColor: resourceIndex === selectResourceIndex ? '#f5f5f5' : '#fff',
                      }"
                      v-for="(resource, resourceIndex) in courseware.coursewareFile"
                      :key="resource.id || resourceIndex"
                      @click="selectResourceIndex = resourceIndex"
                    >
                      <div class="ml-5 resourceCover size-10 min-w-10 min-h-10">
                        <img
                          class="size-full"
                          :src="getFileCover(resource.fileType as keyof typeof SYS_RESOURCE_TYPE)"
                          alt=""
                        />
                      </div>
                      <div class="resource-info max-w-[85%] overflow-hidden">
                        <div class="mb-1 text-2xl truncate name">{{ resource.title }}</div>
                        <!-- <div class="type">{{ resource.type }}</div> -->
                        <ElTag class="!border-none" style="background-color: var(--bg-tagBg)">{{
                          resource.fileType_dictText
                        }}</ElTag>
                      </div>
                    </div>
                  </div>
                  <!-- 资源内容 -->
                  <div class="flex-1 p-5 course-resource-info relative">
                    <CourseViewIframe
                      :url="selectResourceItem?.viewUrl || selectResourceItem?.fileUrl || ''"
                    />
                  </div>
                </div>
              </el-collapse-item>
            </div>
          </el-collapse>
        </div>
      </div>
    </template>
    <template v-else>
      <ElEmpty class="flex-1" description="暂无内容" />
    </template>
  </div>
</template>
<script setup lang="ts">
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { type CollapseModelValue } from 'element-plus';
import { Search } from '@element-plus/icons-vue';
import Course from '@/components/common/course/Index.vue';
import CourseViewIframe from '@/components/common/course-view-iframe/Index.vue';

import CourseCountIcon from '@/assets/images/home/icon/课件数.svg';
import CourseTimeIcon from '@/assets/images/home/icon/课时数.svg';
import CourseParticipantIcon from '@/assets/images/home/icon/参与人数.svg';
import CourseCompletionIcon from '@/assets/images/home/icon/完成度.svg';
import { useCourseStore } from '@/stores';
import { getFileCover } from '@/utils/comm';
import { SYS_RESOURCE_TYPE, SysResourceType } from '@/utils/statusMap';
import type { ResourceType } from '@/types/modules/department';

const route = useRoute();

const courseStore = useCourseStore();
const { courseInfo, coursewareInfo } = storeToRefs(courseStore);

type CourseInfoCard = {
  icon: string;
  title: string;
  content: string;
};

const props = withDefaults(
  defineProps<{
    CourseCover?: string;
    courseInfoCardList?: CourseInfoCard[];
  }>(),
  {
    CourseCover: '',
    courseInfoCardList: () => [
      { icon: CourseTimeIcon, title: '课时数', content: '0' },
      { icon: CourseCountIcon, title: '课件数', content: '0' },
      { icon: CourseParticipantIcon, title: '参与人数', content: '0' },
      { icon: CourseCompletionIcon, title: '完成度', content: '0' },
    ],
  },
);

const emit = defineEmits<{
  gotoGive: [courseware: any];
}>();

const activeName = ref<string | number>('');

const selectResourceIndex = ref(0);

/**
 * 展平后的课件列表 (所有的节)
 */
const flatCoursewareList = computed(() => {
  return coursewareInfo.value.flatMap(chapter => chapter.coursewareList);
});

// 直接从 flatCoursewareList 获取当前选中的资源
const selectResourceItem = computed<ResourceType | undefined>(() => {
  if (!activeName.value) return undefined;

  // 找到当前选中的课件
  const courseware = flatCoursewareList.value.find(cw => cw.coursewareName === activeName.value);
  if (courseware) {
    // 确保索引在有效范围内
    if (
      selectResourceIndex.value >= 0 &&
      selectResourceIndex.value < courseware.coursewareFile.length
    ) {
      return courseware.coursewareFile[selectResourceIndex.value];
    }
  }

  return undefined;
});

watch(
  () => coursewareInfo.value,
  newCoursewareInfo => {
    let coursewareList = newCoursewareInfo[0]?.coursewareList;
    if (coursewareList && coursewareList[0]) {
      activeName.value = coursewareList[0].coursewareName;
    }
  },
  { immediate: true },
);

const routeNameComputed = computed(() => route.name);

const isPreview = computed(() => route.query.preview === '1');

function handleCollapseChange(activeName: CollapseModelValue) {
  // 折叠面板变化时更新选中的资源索引
  selectResourceIndex.value = 0;
}

/**
 * 查找当前课件中的第一个编创课件
 * @param courseware 课件对象
 */
function findFirstBCCourseware(courseware: any) {
  return courseware.coursewareFile?.find(
    (item: ResourceType) => item.fileType === SysResourceType.BC,
  );
}

/**
 * 处理去备课
 * @param evt 事件对象
 * @param courseware 课件对象
 */
function handleGotoPrepare(evt: Event, courseware) {
  // 停止向上传播
  evt.stopPropagation();

  // 去备课时需要找到当前课件中的第一个编创课件
  const bcCourseware = findFirstBCCourseware(courseware);
  if (!bcCourseware) {
    ElMessage.warning('当前章节中缺少必要的编创课件，无法进行备课');
    return;
  }
}

/**
 * 处理开始授课
 * @param evt 事件对象
 * @param courseware 课件对象
 */
function handleGotoGive(evt: Event, courseware) {
  // 停止向上传播
  evt.stopPropagation();

  emit('gotoGive', courseware);
}

/**
 * 处理查看作业
 * @param evt 事件对象
 * @param courseware 课件对象
 */
function handleGotoHomework(evt: Event, courseware) {
  // 停止向上传播
  evt.stopPropagation();
}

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
            top: 18px;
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

                .collapse-header-content {
                  .none-bg {
                    color: var(--el-color-primary);
                  }
                }
              }
            }

            .el-collapse-item__wrap {
              .el-collapse-item__content {
                padding-bottom: 0;
                min-height: 650px;
                display: flex;

                .resource-info {
                }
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
