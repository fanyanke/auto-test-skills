import { request } from '@/api/request';
import type { CourseLevelResponse } from '@/types/modules/api/course';

function getCourseLevelService(): Promise<CourseLevelResponse> {
  return request.post('/xxkj/api/xxkj/depart/gradeList');
}

export { getCourseLevelService };
