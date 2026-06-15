<template>
  <div class="CurrentlyClass-dialog-container">
    <el-dialog
      v-model="layoutStore.selectEnterClassDialogVisible"
      title="选择课堂"
      :show-close="false"
      width="fit-content"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div class="dialog-container-box">
        <div class="dialog-container-list">
          <template v-for="(item, index) in imStore.selectEnterClassDialogData" :key="index">
            <el-card style="width: 14rem" shadow="hover" @click="goClass(item)">
              <template #header>
                <img :src="item.avatar" style="width: 100%" />
              </template>
              <div class="el-card-container">
                <span class="container-name text-ellipsis" :title="item.name">
                  {{ item.name }}
                </span>
                <span class="container-createTime">
                  <span class="container-createTime-time">
                    <img src="@/assets/images/home/icon/icon-创建时间.svg" alt="time" />
                    <span>
                      {{ getDisplayTime(item) }}
                    </span>
                  </span>
                  <el-button
                    class="container-createTime-button"
                    type="primary"
                    @click.stop="goClass(item)"
                    >进入课堂</el-button
                  >
                </span>
              </div>
            </el-card>
          </template>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="CurrentlyClassDialog">
import { ClassUtil, ClassOptionKey } from '@/utils/ClassUtil';
import { useLayoutStore, useImStore } from '@/stores';
import dayjs from 'dayjs';

const layoutStore = useLayoutStore();
const imStore = useImStore();

/**
 * 格式化并获取显示的课堂时间
 */
const getDisplayTime = (item: any) => {
  try {
    const introduction = JSON.parse(item.introduction || '{}');
    if (introduction.createTime) {
      return formatTime(introduction.createTime);
    }
  } catch (e) {
    // 忽略解析错误
  }
  return timestampToTime(item.createTime);
};

// 跳转上课
const goClass = (item: any) => {
  let classInfo: any = {};
  if (item.introduction) {
    try {
      classInfo = JSON.parse(item.introduction);
    } catch (e) {
      classInfo = item.introduction;
    }
  }

  // 线上课程不触发进入课堂逻辑
  if (ClassUtil.isOnlineCourseClass(item)) {
    ElMessage.warning('线上课程暂不支持进入课堂');
    return;
  }

  const clazzId = classInfo[ClassOptionKey.CLASS_ID];
  const classNumber = item[ClassOptionKey.GROUP_ID];
  const fileId = classInfo[ClassOptionKey.FILE_ID] || '';

  // 使用最新的语义化方法处理进入课堂跳转
  ClassUtil.gotoBCGiveClass(classInfo, clazzId, classNumber, fileId);
};

// 时间戳转换
function timestampToTime(timestamp: number | string) {
  const d = dayjs(Number(timestamp));
  return d.isValid() ? d.format('YYYY-MM-DD HH:mm:ss') : '-';
}

function formatTime(dateTimeStr: string) {
  const d = dayjs(dateTimeStr);
  return d.isValid() ? d.format('HH:mm:ss') : '-';
}
</script>

<style scoped lang="scss">
/* 资源前缀定义项目规范 fallback */
$resourcePrefix: '/src' !default;

.CurrentlyClass-dialog-container {
  position: relative;

  .dialog-container-box {
    overflow: auto;
    max-height: 70vh;

    .dialog-container-list {
      display: flex;
      flex-wrap: wrap;
      width: auto;
      max-width: 976px;
      overflow: auto;

      .el-card {
        flex: 0 0 224px;
        max-width: 224px;
        margin-right: 20px;
        margin-bottom: 20px;
        cursor: pointer;
        border: 0;

        .el-card-container {
          display: flex;
          flex-direction: column;
          padding: 12px;

          .container-name {
            display: flex;
            justify-content: space-between;
            font-size: 16px;
            font-family:
              PingFang SC,
              PingFang SC-Regular;
            text-align: left;
            color: #333333;
            font-weight: 500;
          }

          .container-createTime {
            font-size: 14px;
            color: #999999;
            display: flex;
            justify-content: space-between;
            margin-top: 10px;

            .container-createTime-time {
              display: flex;
              align-items: center;

              img {
                width: 16px;
                height: 16px;
                margin-right: 4px;
              }
            }

            .container-createTime-button {
              padding: 0 8px;
              height: 24px;
              font-size: 12px;
            }
          }
        }
      }

      .el-card:last-child {
        margin-right: 0;
      }
    }
  }
}

:deep(.el-card__header) {
  padding: 0 !important;
  border-bottom: 0;
}

:deep(.el-card__body) {
  padding: 0 !important;
}

:deep(.el-dialog) {
  border-radius: 8px;
  background-position: left top;
  background-repeat: no-repeat;
  background-image: url('#{$resourcePrefix}/assets/images/teacher/bg.png');
  width: auto;
  max-width: 1040px;
  padding: 32px;
  overflow: hidden;

  .el-dialog__header {
    padding: 0 0 20px 0;
    margin-right: 0;
  }

  .el-dialog__title {
    font-size: 20px;
    font-family:
      PingFang SC,
      PingFang SC-Medium;
    font-weight: 600;
    text-align: left;
    color: #333333;
  }

  .el-dialog__body {
    padding: 0 !important;
  }
}

/* 适配不同数量的卡片间距 */
@media (max-width: 1000px) {
  .dialog-container-list {
    max-width: 732px !important;
  }
}
</style>
