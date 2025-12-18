/**
 * 获取资源列表
 */

import { request } from '../request';

/**
 * 获取ai工具列表
 */
function getAiToolsService() {
  return request.post('/xxkj/api/ai/subjectTool/list');
}

export { getAiToolsService };
