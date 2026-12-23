export interface ChangelogEntry {
  version: string;
  date: string;
  notes: string[];
}

/** 每次发版在此追加一条（新版本写在最前）；帮助 → 版本更新 会展示。 */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "0.1.1",
    date: "2026-12-23",
    notes: [
      "关于 / 欢迎等改为 Typora 风格弹窗；关于中增加作者站点与 Gitee / GitHub 仓库链接",
      "帮助增加「版本更新」说明",
      "启动默认为空文档；打开 Markdown 默认切换到大纲",
      "侧栏 tab 与内容区间距；侧栏可拖拽调整宽度",
      "主题菜单勾选与当前主题同步；移除「打开主题文件夹」",
      "移除打字机模式；底栏源码按钮仅图标",
      "统一使用 Remix Icon",
      "修复菜单事件重复触发导致弹窗多次弹出",
    ],
  },
  {
    version: "0.1.0",
    date: "2026-12-23",
    notes: [
      "首发：Typora 风格所见即所得 Markdown 编辑器（Tauri 2）",
      "文件打开/保存、侧栏文件与大纲、查找替换、导出 HTML/PDF",
      "主题：GitHub / Newsprint / Night / Pixyll / Whitey",
      "偏好设置、未保存确认、快速打开、最近文件",
      "Windows NSIS 安装包与 Markdown 文件关联",
    ],
  },
];
