/**
 * 获取资源列表
 */

import { request } from '../request';

/**
 * 获取ai工具列表
 */
function getAiToolsService(t: string) {
  return request.post('/xxkj/api/course/file/subjectToolPaging', {
    current: 1,
    size: 500,
    params: {
      catId: '',
      fileType: '66',
    },
    t,
  });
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

import type { MyExamListResponse } from '@/types/modules/api/exam';

/**
 * 获取用户考试列表
 * @param examType 考试类型（1: 正式考试, 2: 模拟考试）
 */
function getExamListService(examType: number = 1): Promise<MyExamListResponse> {
  return request.post(`/xxkj/api/exam/buy/myExamList?examType=${examType}`);
}

export { getAiToolsService, getQuestionBankPaging, checkProcess, getExamListService };
