const IFRAME_SRC = {
  // # 题库训练
  TKXL_BASE_URL: '/exam/web/repo',
  TKXL_BASE_URL_DEV: '/exam/web/repo',

  // # 考试中心
  KSZX_BASE_URL: '/exam/web/index',
  KSZX_BASE_URL_DEV: '/exam/web/index',

  // # 题库管理
  TKGL_BASE_URL: '/admin/admin/repo/repo',
  // # 开发环境
  TKGL_BASE_URL_DEV: '/admin/admin/repo/repo',

  // # 试题管理
  STGL_BASE_URL: '/admin/admin/repo/qu',
  // # 开发环境
  STGL_BASE_URL_DEV: '/admin/admin/repo/qu',

  // # 试卷管理
  SJGL_BASE_URL: '/admin/admin/tmpl/list',
  // # 开发环境
  SJGL_BASE_URL_DEV: '/admin/admin/tmpl/list',

  // # 课件管理
  KJGL_BASE_URL: '/admin/admin/course/file',
  // # 开发环境
  KJGL_BASE_URL_DEV: '/admin/admin/course/file',

  // # 学科工具
  XKGL_BASE_URL: '/admin/admin/course/subjet',
  // # 开发环境
  XKGL_BASE_URL_DEV: '/admin/admin/course/subjet',

  // # 实验任务单
  SYRW_BASE_URL: '/admin/admin/course/experimentalForm',
  // # 开发环境
  SYRW_BASE_URL_DEV: '/admin/admin/course/experimentalForm',

  // # 角色管理
  RGGL_BASE_URL: '/admin/admin/sys/role',
  // # 开发环境
  RGGL_BASE_URL_DEV: '/admin/admin/sys/role',

  // # 线下考试
  XXKS_BASE_URL: '/admin/admin/exam/offline',
  XXKS_BASE_URL_DEV: '/admin/admin/exam/offline',

  // # 考试编排
  KSBP_BASE_URL: '/admin/admin/exam/arrangement',
  KSBP_BASE_URL_DEV: '/admin/admin/exam/arrangement',

  // # 考点考场
  KDKC_BASE_URL: '/admin/exam/venue',
  KDKC_BASE_URL_DEV: '/admin/exam/venue',

  // # 阅卷管理
  YJGL_BASE_URL: '/admin/admin/exam/review',
  YJGL_BASE_URL_DEV: '/admin/admin/exam/review',

  // # 考试记录
  KSJL_BASE_URL: '/admin/exam/record',
  KSJL_BASE_URL_DEV: '/admin/exam/record',

  // # 考试统计
  KSTJ_BASE_URL: '/admin/admin/exam/stat',
  KSTJ_BASE_URL_DEV: '/admin/admin/exam/stat',

  // # 课程激活码管理
  KCM_CODE_BASE_URL: '/admin/admin/mall/code',
  KCM_CODE_BASE_URL_DEV: '/admin/admin/mall/code',

  // # 课程激活码查询
  KCM_QUERY_BASE_URL: '/admin/admin/mall/query',
  KCM_QUERY_BASE_URL_DEV: '/admin/admin/mall/query',

  // # 实验任务单
  SYRWD_BASE_URL: (fileId: string) => {
    return `/form/#/${fileId}?isShow=false&platform=ai`;
  },

  // # 习题
  LXT_BASE_URL: (exerciseId: string) => {
    return `/admin/examPage/${exerciseId}/11`;
  },
};

export default IFRAME_SRC;
