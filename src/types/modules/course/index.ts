import type {
  BCResource,
  SubjectToolResourceInfo,
  PracticeResourceInfo,
  CustomResource,
} from '@/types/modules/department';

export interface CoursewareItem {
  id?: string;
  coursewareName: string;
  coursewareFile: Array<
    BCResource | SubjectToolResourceInfo | PracticeResourceInfo | CustomResource
  >;
}

export interface Chapter {
  id?: string;
  chapterName: string;
  coursewareList: CoursewareItem[];
}
