import type { BaseResponse } from './index';

export interface CourseLevel {
  id: string;
  dicCode: string;
  value: string;
  title: string;
  parentId: string;
  remark: string;
  isShow: boolean;
}

export interface CourseLevelResponse extends BaseResponse {
  data: CourseLevel[];
}
