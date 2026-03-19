const SYS_RESOURCE_TYPE = {
  '55': '编创课件',
  '00': '练习',
  '66': '学科工具',
  暂定: '自定义资源',
};

enum SysResourceType {
  BC = '55',
  EXERCISE = '00',
  SUBJECT_TOOL = '66',
  CUSTOM_RESOURCE = '暂定',
}

export { SYS_RESOURCE_TYPE, SysResourceType };
