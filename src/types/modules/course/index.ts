import type {
  BCResource,
  SubjectToolResourceInfo,
  PracticeResourceInfo,
  CustomResource,
} from '@/types/modules/department';

export interface CoursewareItem {
  coursewareName: string;
  coursewareFile: Array<
    BCResource | SubjectToolResourceInfo | PracticeResourceInfo | CustomResource
  >;
}

export interface Chapter {
  chapterName: string;
  coursewareList: CoursewareItem[];
}
