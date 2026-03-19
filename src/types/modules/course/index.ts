import type {
  BCResource,
  SubjectToolResourceInfo,
  PracticeResourceInfo,
} from '@/types/modules/department';

export interface CoursewareItem {
  coursewareName: string;
  coursewareFile: Array<BCResource | SubjectToolResourceInfo | PracticeResourceInfo>;
}

export interface Chapter {
  chapterName: string;
  coursewareList: CoursewareItem[];
}
