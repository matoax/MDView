use crate::{apply_locale, AppState};
use std::sync::Arc;
use tauri::{
  menu::{CheckMenuItem, Menu, MenuEvent, MenuItem, PredefinedMenuItem, Submenu},
  AppHandle, Emitter, Manager, Wry,
};

fn label(zh: &'static str, en: &'static str, locale: &str) -> &'static str {
  if locale == "en-US" {
    en
  } else {
    zh
  }
}

fn item(
  app: &AppHandle,
  id: &str,
  text: &str,
  accelerator: Option<&str>,
) -> tauri::Result<MenuItem<Wry>> {
  MenuItem::with_id(app, id, text, true, accelerator)
}

fn check(
  app: &AppHandle,
  id: &str,
  text: &str,
  checked: bool,
  accelerator: Option<&str>,
) -> tauri::Result<CheckMenuItem<Wry>> {
  CheckMenuItem::with_id(app, id, text, true, checked, accelerator)
}

pub fn rebuild_menu(app: &AppHandle, locale: &str, theme_id: &str) -> tauri::Result<()> {
  let sep = || PredefinedMenuItem::separator(app);
  let l = |zh: &'static str, en: &'static str| label(zh, en, locale);
  let theme_on = |id: &str| theme_id == id;

  let file = Submenu::with_items(
    app,
    l("文件(&F)", "File(&F)"),
    true,
    &[
      &item(app, "file.new", l("新建", "New"), Some("CmdOrCtrl+N"))?,
      &item(
        app,
        "file.newWindow",
        l("新建窗口", "New Window"),
        Some("CmdOrCtrl+Shift+N"),
      )?,
      &item(app, "file.open", l("打开…", "Open…"), Some("CmdOrCtrl+O"))?,
      &item(
        app,
        "file.openFolder",
        l("打开文件夹…", "Open Folder…"),
        None,
      )?,
      &item(
        app,
        "file.openQuickly",
        l("快速打开…", "Open Quickly…"),
        Some("CmdOrCtrl+P"),
      )?,
      &item(
        app,
        "file.openRecent",
        l("打开最近文件…", "Open Recent…"),
        None,
      )?,
      &item(
        app,
        "file.reopen",
        l("重新打开关闭的文件", "Reopen Closed File"),
        Some("CmdOrCtrl+Shift+T"),
      )?,
      &item(
        app,
        "file.reload",
        l("从磁盘重新加载", "Reload From Disk"),
        None,
      )?,
      &sep()?,
      &item(app, "file.save", l("保存", "Save"), Some("CmdOrCtrl+S"))?,
      &item(
        app,
        "file.saveAs",
        l("另存为…", "Save As…"),
        Some("CmdOrCtrl+Shift+S"),
      )?,
      &item(app, "file.saveAll", l("全部保存", "Save All"), None)?,
      &item(
        app,
        "file.reveal",
        l("打开文件位置", "Reveal in Explorer"),
        None,
      )?,
      &sep()?,
      &item(
        app,
        "file.preferences",
        l("偏好设置…", "Preferences…"),
        Some("CmdOrCtrl+,"),
      )?,
      &item(
        app,
        "file.setDefaultApp",
        l("设为默认打开方式…", "Set as Default App…"),
        None,
      )?,
      &sep()?,
      &item(app, "file.close", l("关闭", "Close"), Some("CmdOrCtrl+W"))?,
      &item(app, "file.exportHtml", l("导出 HTML…", "Export HTML…"), None)?,
      &item(app, "file.exportPdf", l("导出 PDF…", "Export PDF…"), None)?,
      &item(app, "file.print", l("打印…", "Print…"), None)?,
      &sep()?,
      &item(app, "file.quit", l("退出", "Quit"), Some("Alt+F4"))?,
    ],
  )?;

  let edit = Submenu::with_items(
    app,
    l("编辑(&E)", "Edit(&E)"),
    true,
    &[
      &PredefinedMenuItem::undo(app, Some(l("撤销", "Undo")))?,
      &PredefinedMenuItem::redo(app, Some(l("恢复", "Redo")))?,
      &sep()?,
      &PredefinedMenuItem::cut(app, Some(l("剪切", "Cut")))?,
      &PredefinedMenuItem::copy(app, Some(l("复制", "Copy")))?,
      &PredefinedMenuItem::paste(app, Some(l("粘贴", "Paste")))?,
      &item(
        app,
        "edit.copyAsMarkdown",
        l("复制为 Markdown", "Copy as Markdown"),
        None,
      )?,
      &item(
        app,
        "edit.copyAsHtml",
        l("复制为 HTML 代码", "Copy as HTML Code"),
        None,
      )?,
      &item(
        app,
        "edit.pasteAsPlain",
        l("粘贴为纯文本", "Paste as Plain Text"),
        Some("CmdOrCtrl+Shift+V"),
      )?,
      &sep()?,
      &PredefinedMenuItem::select_all(app, Some(l("全选", "Select All")))?,
      &sep()?,
      &item(app, "edit.find", l("查找", "Find"), Some("CmdOrCtrl+F"))?,
      &item(app, "edit.findNext", l("查找下一个", "Find Next"), Some("F3"))?,
      &item(
        app,
        "edit.findPrev",
        l("查找上一个", "Find Previous"),
        Some("Shift+F3"),
      )?,
      &item(app, "edit.replace", l("替换", "Replace"), Some("CmdOrCtrl+H"))?,
    ],
  )?;

  let paragraph = Submenu::with_items(
    app,
    l("段落(&P)", "Paragraph(&P)"),
    true,
    &[
      &item(app, "para.h1", l("一级标题", "Heading 1"), Some("CmdOrCtrl+1"))?,
      &item(app, "para.h2", l("二级标题", "Heading 2"), Some("CmdOrCtrl+2"))?,
      &item(app, "para.h3", l("三级标题", "Heading 3"), Some("CmdOrCtrl+3"))?,
      &item(app, "para.h4", l("四级标题", "Heading 4"), Some("CmdOrCtrl+4"))?,
      &item(app, "para.h5", l("五级标题", "Heading 5"), Some("CmdOrCtrl+5"))?,
      &item(app, "para.h6", l("六级标题", "Heading 6"), Some("CmdOrCtrl+6"))?,
      &item(
        app,
        "para.paragraph",
        l("段落", "Paragraph"),
        Some("CmdOrCtrl+0"),
      )?,
      &sep()?,
      &item(
        app,
        "para.quote",
        l("引用", "Quote"),
        Some("CmdOrCtrl+Shift+Q"),
      )?,
      &item(
        app,
        "para.code",
        l("代码块", "Code Fences"),
        Some("CmdOrCtrl+Shift+K"),
      )?,
      &sep()?,
      &item(app, "para.table", l("表格", "Table"), None)?,
      &item(
        app,
        "para.math",
        l("公式块", "Math Block"),
        Some("CmdOrCtrl+Shift+M"),
      )?,
      &sep()?,
      &item(
        app,
        "para.ul",
        l("无序列表", "Unordered List"),
        Some("CmdOrCtrl+Shift+L"),
      )?,
      &item(
        app,
        "para.ol",
        l("有序列表", "Ordered List"),
        Some("CmdOrCtrl+Shift+]"),
      )?,
      &item(app, "para.task", l("任务列表", "Task List"), None)?,
      &sep()?,
      &item(app, "para.link", l("链接", "Link"), Some("CmdOrCtrl+K"))?,
      &item(app, "para.image", l("图像", "Image"), None)?,
      &sep()?,
      &item(
        app,
        "para.hr",
        l("水平分割线", "Horizontal Line"),
        Some("CmdOrCtrl+Shift+H"),
      )?,
      &item(app, "para.toc", l("内容目录", "Table of Contents"), None)?,
      &item(app, "para.yaml", l("YAML Front Matter", "YAML Front Matter"), None)?,
    ],
  )?;

  let format = Submenu::with_items(
    app,
    l("格式(&O)", "Format(&O)"),
    true,
    &[
      &item(app, "fmt.strong", l("加粗", "Strong"), Some("CmdOrCtrl+B"))?,
      &item(app, "fmt.em", l("斜体", "Emphasis"), Some("CmdOrCtrl+I"))?,
      &item(
        app,
        "fmt.underline",
        l("下划线", "Underline"),
        Some("CmdOrCtrl+U"),
      )?,
      &item(app, "fmt.code", l("代码", "Code"), Some("CmdOrCtrl+Shift+`"))?,
      &sep()?,
      &item(
        app,
        "fmt.strike",
        l("删除线", "Strike"),
        Some("Alt+Shift+5"),
      )?,
      &item(app, "fmt.highlight", l("高亮", "Highlight"), None)?,
      &item(app, "fmt.sup", l("上标", "Superscript"), None)?,
      &item(app, "fmt.sub", l("下标", "Subscript"), None)?,
      &sep()?,
      &item(app, "fmt.comment", l("注释", "Comment"), None)?,
      &item(
        app,
        "fmt.link",
        l("超链接", "Hyperlink"),
        Some("CmdOrCtrl+K"),
      )?,
      &item(app, "fmt.image", l("图像", "Image"), None)?,
      &sep()?,
      &item(
        app,
        "fmt.clear",
        l("清除格式", "Clear Format"),
        Some("CmdOrCtrl+\\"),
      )?,
    ],
  )?;

  let view = Submenu::with_items(
    app,
    l("视图(&V)", "View(&V)"),
    true,
    &[
      &check(app, "view.sidebar", l("显示侧边栏", "Show Sidebar"), true, None)?,
      &check(app, "view.outline", l("大纲", "Outline"), false, None)?,
      &check(app, "view.files", l("文档列表", "Articles"), true, None)?,
      &check(app, "view.tree", l("文件树", "File Tree"), false, None)?,
      &sep()?,
      &check(
        app,
        "view.source",
        l("源代码模式", "Source Code Mode"),
        false,
        Some("CmdOrCtrl+/"),
      )?,
      &check(
        app,
        "view.focus",
        l("专注模式", "Focus Mode"),
        false,
        Some("F8"),
      )?,
      &sep()?,
      &item(app, "view.toolbar", l("显示/隐藏工具栏", "Toggle Toolbar"), None)?,
      &item(app, "view.status", l("显示/隐藏状态栏", "Toggle Status Bar"), None)?,
      &sep()?,
      &item(app, "view.zoomIn", l("放大", "Zoom In"), Some("CmdOrCtrl+="))?,
      &item(app, "view.zoomOut", l("缩小", "Zoom Out"), Some("CmdOrCtrl+-"))?,
      &item(
        app,
        "view.zoomReset",
        l("实际大小", "Actual Size"),
        Some("CmdOrCtrl+Shift+0"),
      )?,
      &sep()?,
      &item(app, "view.locale.zh-CN", "简体中文", None)?,
      &item(app, "view.locale.en-US", "English", None)?,
    ],
  )?;

  let theme = Submenu::with_items(
    app,
    l("主题(&T)", "Theme(&T)"),
    true,
    &[
      &check(app, "theme.github", "GitHub", theme_on("github"), None)?,
      &check(
        app,
        "theme.newsprint",
        "Newsprint",
        theme_on("newsprint"),
        None,
      )?,
      &check(app, "theme.night", "Night", theme_on("night"), None)?,
      &check(app, "theme.pixyll", "Pixyll", theme_on("pixyll"), None)?,
      &check(app, "theme.whitey", "Whitey", theme_on("whitey"), None)?,
    ],
  )?;

  let help = Submenu::with_items(
    app,
    l("帮助(&H)", "Help(&H)"),
    true,
    &[
      &item(app, "help.welcome", l("欢迎", "Welcome"), None)?,
      &item(
        app,
        "help.markdown",
        l("Markdown 参考", "Markdown Reference"),
        None,
      )?,
      &item(app, "help.shortcut", l("快捷键", "Keyboard Shortcuts"), None)?,
      &item(app, "help.changelog", l("版本更新", "Release Notes"), None)?,
      &sep()?,
      &item(app, "help.about", l("关于 MDView", "About MDView"), None)?,
    ],
  )?;

  let menu = Menu::with_items(app, &[&file, &edit, &paragraph, &format, &view, &theme, &help])?;
  if let Some(window) = app.get_webview_window("main") {
    window.set_menu(menu)?;
  } else {
    app.set_menu(menu)?;
  }
  Ok(())
}

pub fn on_menu_event(app: &AppHandle, event: MenuEvent) {
  let id = event.id().as_ref();
  match id {
    "file.quit" => app.exit(0),
    "view.locale.zh-CN" | "view.locale.en-US" => {
      let locale = if id.ends_with("en-US") {
        "en-US"
      } else {
        "zh-CN"
      };
      let _ = app.emit("menu://action", format!("locale:{locale}"));
      if let Some(state) = app.try_state::<Arc<AppState>>() {
        let _ = apply_locale(app, &state, locale);
      }
    }
    other => {
      let _ = app.emit("menu://action", other);
    }
  }
}
