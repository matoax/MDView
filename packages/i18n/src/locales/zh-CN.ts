export type MessageTree = {
  app: { name: string; tagline: string };
  shell: {
    ready: string;
    untitled: string;
    saved: string;
    outline: string;
    files: string;
    fileTree: string;
    outlineEmpty: string;
    noFolder: string;
    noFiles: string;
    words: string;
    chars: string;
    lines: string;
    sourceMode: string;
    exitSource: string;
    unsavedConfirm: string;
    openFailed: string;
    saveFailed: string;
    find: string;
    findNext: string;
    replace: string;
    replaceAll: string;
  };
  menu: {
    file: string;
    edit: string;
    paragraph: string;
    format: string;
    view: string;
    help: string;
    new: string;
    open: string;
    openFolder: string;
    save: string;
    saveAs: string;
    quit: string;
    find: string;
    replace: string;
    toggleSidebar: string;
    sourceMode: string;
    focusMode: string;
    typewriterMode: string;
    outline: string;
    files: string;
    fileTree: string;
    themeGithub: string;
    themeNewsprint: string;
    themeNight: string;
    languageZh: string;
    languageEn: string;
    about: string;
    markdownRef: string;
    heading1: string;
    heading2: string;
    heading3: string;
    heading4: string;
    heading5: string;
    heading6: string;
    paragraphText: string;
    quote: string;
    orderedList: string;
    unorderedList: string;
    taskList: string;
    table: string;
    codeFence: string;
    mathBlock: string;
    horizontalLine: string;
    strong: string;
    emphasis: string;
    underline: string;
    code: string;
    strike: string;
    highlight: string;
    hyperlink: string;
    image: string;
    clearFormat: string;
  };
  about: { title: string; body: string };
};

export const zhCN: MessageTree = {
  app: {
    name: "MDView",
    tagline: "所见即所得 Markdown 编辑器",
  },
  shell: {
    ready: "就绪",
    untitled: "未命名",
    saved: "已保存",
    outline: "大纲",
    files: "文稿",
    fileTree: "文件树",
    outlineEmpty: "大纲为空",
    noFolder: "没有打开的文件夹",
    noFiles: "文件列表为空",
    words: "词",
    chars: "字符",
    lines: "行",
    sourceMode: "源代码模式",
    exitSource: "退出源代码模式",
    unsavedConfirm: "文档尚未保存，是否放弃更改？",
    openFailed: "打开文件失败",
    saveFailed: "保存文件失败",
    find: "查找",
    findNext: "查找下一个",
    replace: "替换",
    replaceAll: "全部替换",
  },
  menu: {
    file: "文件",
    edit: "编辑",
    paragraph: "段落",
    format: "格式",
    view: "视图",
    help: "帮助",
    new: "新建",
    open: "打开…",
    openFolder: "打开文件夹…",
    save: "保存",
    saveAs: "另存为…",
    quit: "退出",
    find: "查找",
    replace: "查找和替换",
    toggleSidebar: "显示／隐藏侧边栏",
    sourceMode: "源代码模式",
    focusMode: "专注模式",
    typewriterMode: "打字机模式",
    outline: "大纲",
    files: "文稿",
    fileTree: "文件树",
    themeGithub: "GitHub",
    themeNewsprint: "Newsprint",
    themeNight: "Night",
    languageZh: "简体中文",
    languageEn: "English",
    about: "关于 MDView",
    markdownRef: "Markdown 参考",
    heading1: "一级标题",
    heading2: "二级标题",
    heading3: "三级标题",
    heading4: "四级标题",
    heading5: "五级标题",
    heading6: "六级标题",
    paragraphText: "段落",
    quote: "引用",
    orderedList: "有序列表",
    unorderedList: "无序列表",
    taskList: "任务列表",
    table: "表格",
    codeFence: "代码块",
    mathBlock: "公式块",
    horizontalLine: "水平分割线",
    strong: "加粗",
    emphasis: "斜体",
    underline: "下划线",
    code: "代码",
    strike: "删除线",
    highlight: "高亮",
    hyperlink: "超链接",
    image: "图像",
    clearFormat: "清除样式",
  },
  about: {
    title: "关于 MDView",
    body: "独立实现的所见即所得 Markdown 编辑器，界面与功能对标 Typora。",
  },
};
