/**
 * 前端定义的数据
 */

import type { TrainItem } from '@/types/modules/training-center';

/**
 * 训练中心的组件list
 */
const trainList: TrainItem[] = [
  {
    // 标识符，用于路径跳转后获取对应的url
    name: 'imgTrain',
    title: '图像训练',
    desc: '图像特征智能分类',
    cover: '',
    url: '/aiTrain/imgTrain',
  },
  {
    name: 'dataAnnotation',
    title: '数据标注',
    desc: '视觉特征的精准标定',
    cover: '',
    url: '/ai/#/dataAnnotation',
  },
  {
    name: 'handPose',
    title: '手势分类',
    desc: '骨骼节点动作捕捉',
    cover: '',
    url: '/aiTrain/imgTrain/handPose',
  },
  {
    name: 'postTrain',
    title: '姿势分类',
    desc: '实时姿态追踪',
    cover: '',
    url: '/aiTrain/postTrain',
  },
  {
    name: 'voiceTrain',
    title: '语音分类',
    desc: '声纹身份精准识别',
    cover: '',
    class: ['commingSoon'],
  },
  {
    name: 'textTrain',
    title: '文本分类',
    desc: '文本层级自动化整理',
    cover: '',
    class: ['commingSoon'],
  },
];

const viewIframeMeta: { [key in TrainItem['name']]: TrainItem['title'] } = getViewIframeMeta();

/**
 * 设置当前所有ViewIframe应有的meta信息，【name对应title】
 */
function getViewIframeMeta(otherMeta: { name: string; title: string }[] = []) {
  const meta: Record<string, string> = {};
  [...otherMeta, ...trainList].forEach(item => {
    meta[item.name] = item.title;
  });
  return meta;
}

export { trainList, viewIframeMeta, getViewIframeMeta };
