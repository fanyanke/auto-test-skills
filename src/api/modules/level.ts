import { request } from '../request';

function getLevelService() {
  return request.post('/xxkj/api/xxkj/depart/grades');
}

export { getLevelService };
