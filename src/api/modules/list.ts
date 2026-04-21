/**
 * 获取资源列表
 */

import { request } from '../request';

/**
 * 获取ai工具列表
 */
function getAiToolsService() {
  return request.post('/xxkj/api/ai/subjectTool/list', {});
}

// 获取题库训练列表
function getQuestionBankPaging(data: {}) {
  return request.post('/xxkj/api/repo/user-paging', data);
}
/**
 * 查找最新的训练
 * @returns {*}
 */
function checkProcess() {
  return request.post('/xxkj/api/repo/train/check', {});
}

export { getAiToolsService, getQuestionBankPaging, checkProcess };
