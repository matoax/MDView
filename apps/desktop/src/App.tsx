import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import { Commands, MENU_EVENTS } from "@mdview/shared";
import { LocaleProvider, useLocale } from "./i18n/LocaleContext";
import { useWorkspace } from "./hooks/useWorkspace";
import { Sidebar } from "./components/Sidebar";
import { StatusBar } from "./components/StatusBar";
import { SearchPanel } from "./components/SearchPanel";
import { Preferences } from "./components/Preferences";
import { SaveDialog } from "./components/SaveDialog";
import { QuickOpen } from "./components/QuickOpen";
import {
  AboutDialog,
  type InfoDialogKind,
} from "./components/AboutDialog";
import {
  MarkdownEditor,
  type MarkdownEditorHandle,
} from "./editor/MarkdownEditor";
import { buildHtmlDocument, printHtmlDocument } from "./export/html";
import { pickSaveHtml, writeTextAnywhere } from "./lib/files";
import type { ThemeId } from "./settings/defaults";
import "./styles/typora-shell.css";
import "./styles/themes.css";
import "./styles/prefs.css";

function Workspace() {
  const { messages, setLocale } = useLocale();
  const ws = useWorkspace();
  const editorRef = useRef<MarkdownEditorHandle>(null);
  const handleMenuRef = useRef<(action: string) => void | Promise<void>>(
    () => undefined,
  );
  const setLocaleRef = useRef(setLocale);
  setLocaleRef.current = setLocale;
  const [quickMode, setQuickMode] = useState<"folder" | "recent">("folder");
  const [infoDialog, setInfoDialog] = useState<InfoDialogKind | null>(null);

  const recentAsNodes = useMemo(
    () =>
      ws.recentFiles.map((path) => ({
        name: path.replace(/^.*[/\\]/, ""),
        path,
        isDirectory: false as const,
      })),
    [ws.recentFiles],
  );

  useEffect(() => {
    void (async () => {
      try {
        const paths = await invoke<string[]>(Commands.takeLaunchPaths);
        if (paths?.[0]) {
          ws.openDocument(messages.shell.openFailed, paths[0]);
        }
      } catch {
        /* web / no launch file */
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once on mount
  }, []);

  const runEditor = useCallback(
    (fn: (ed: NonNullable<MarkdownEditorHandle["editor"]>) => void) => {
      editorRef.current?.runCommand(fn);
    },
    [],
  );

  const exportHtml = useCallback(async () => {
    try {
      const title = ws.fileLabel.replace(/\.[^.]+$/, "") || "Untitled";
      const html = buildHtmlDocument(
        ws.markdown,
        title,
        ws.theme,
        ws.settings.export.htmlWithStyles,
      );
      const path = await pickSaveHtml(`${title}.html`);
      if (!path) return;
      await writeTextAnywhere(path, html);
      ws.setStatusMessage(`已导出: ${path}`);
    } catch (e) {
      console.error(e);
      window.alert("导出 HTML 失败");
    }
  }, [ws]);

  const exportPdfOrPrint = useCallback(() => {
    const title = ws.fileLabel.replace(/\.[^.]+$/, "") || "Untitled";
    const html = buildHtmlDocument(ws.markdown, title, ws.theme, true);
    printHtmlDocument(html);
  }, [ws.fileLabel, ws.markdown, ws.theme]);

  const copyText = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      ws.setStatusMessage("已复制到剪贴板");
    } catch {
      window.alert("复制失败");
    }
  }, [ws]);

  const handleMenu = useCallback(
    async (action: string) => {
      switch (action) {
        case "file.new":
          ws.newDocument();
          break;
        case "file.newWindow": {
          try {
            const { WebviewWindow } = await import(
              "@tauri-apps/api/webviewWindow"
            );
            const label = `mdview-${Date.now()}`;
            const win = new WebviewWindow(label, {
              url: "/",
              title: "Untitled - MDView",
              width: 1180,
              height: 780,
              minWidth: 800,
              minHeight: 560,
            });
            win.once("tauri://error", (e) => {
              console.error(e);
              window.alert("无法打开新窗口");
            });
          } catch (e) {
            console.error(e);
            window.alert("无法打开新窗口");
          }
          break;
        }
        case "file.open":
          ws.openDocument(messages.shell.openFailed);
          break;
        case "file.openFolder":
          await ws.openFolder();
          break;
        case "file.openQuickly":
          setQuickMode("folder");
          if (!ws.folderPath && ws.fileList.length === 0) await ws.openFolder();
          ws.setQuickOpen(true);
          break;
        case "file.openRecent":
          setQuickMode("recent");
          ws.setQuickOpen(true);
          break;
        case "file.reopen":
          ws.reopenClosed(messages.shell.openFailed);
          break;
        case "file.reload":
          await ws.reloadFromDisk(messages.shell.openFailed);
          break;
        case "file.reveal":
          if (!ws.filePath) {
            window.alert("当前没有已打开的文件");
            break;
          }
          try {
            await invoke(Commands.revealInFolder, { path: ws.filePath });
          } catch (e) {
            console.error(e);
            window.alert("无法打开文件位置");
          }
          break;
        case "file.setDefaultApp":
          try {
            await invoke(Commands.openDefaultAppsSettings);
            ws.setStatusMessage(
              "请在系统设置中选择 MDView 作为 Markdown 默认应用",
            );
          } catch (e) {
            console.error(e);
            window.alert("无法打开系统默认应用设置");
          }
          break;
        case "file.save":
          await ws.saveDocument(messages.shell.saveFailed);
          break;
        case "file.saveAs":
        case "file.saveAll":
          await ws.saveDocumentAs(messages.shell.saveFailed);
          break;
        case "file.preferences":
          ws.setPrefsOpen(true);
          break;
        case "file.close":
          ws.closeDocument();
          break;
        case "file.exportHtml":
          await exportHtml();
          break;
        case "file.exportPdf":
        case "file.print":
          exportPdfOrPrint();
          break;
        case "edit.find":
        case "edit.replace":
        case "edit.findNext":
        case "edit.findPrev":
          ws.setSearchOpen(true);
          if (action === "edit.findNext") ws.findNext();
          break;
        case "edit.copyAsMarkdown":
          await copyText(ws.markdown);
          break;
        case "edit.copyAsHtml":
          await copyText(
            buildHtmlDocument(ws.markdown, ws.fileLabel, ws.theme, false),
          );
          break;
        case "edit.pasteAsPlain": {
          try {
            const text = await navigator.clipboard.readText();
            if (!text) break;
            if (ws.mode === "source") {
              ws.updateMarkdown(ws.markdown + text);
            } else {
              runEditor((e) => e.chain().focus().insertContent(text).run());
            }
          } catch {
            window.alert("无法读取剪贴板");
          }
          break;
        }
        case "view.sidebar":
          ws.toggleSidebar();
          break;
        case "view.source":
          ws.toggleMode();
          break;
        case "view.focus":
          ws.setFocusMode((v) => !v);
          break;
        case "view.outline":
          ws.setSidebarOpen(true);
          ws.setSidebarTab("outline");
          break;
        case "view.files":
          ws.setSidebarOpen(true);
          ws.setSidebarTab("files");
          ws.setFilesMode("list");
          break;
        case "view.tree":
          ws.setSidebarOpen(true);
          ws.setSidebarTab("files");
          ws.setFilesMode("tree");
          break;
        case "view.toolbar":
          ws.toggleToolbar();
          break;
        case "view.status":
          ws.toggleStatusBar();
          break;
        case "view.zoomIn":
          ws.setZoom(ws.zoom + 10);
          break;
        case "view.zoomOut":
          ws.setZoom(ws.zoom - 10);
          break;
        case "view.zoomReset":
          ws.setZoom(100);
          break;
        case "theme.github":
        case "theme.newsprint":
        case "theme.night":
        case "theme.pixyll":
        case "theme.whitey":
          ws.setTheme(action.replace("theme.", "") as ThemeId);
          break;
        case "para.h1":
          runEditor((e) => e.chain().focus().toggleHeading({ level: 1 }).run());
          break;
        case "para.h2":
          runEditor((e) => e.chain().focus().toggleHeading({ level: 2 }).run());
          break;
        case "para.h3":
          runEditor((e) => e.chain().focus().toggleHeading({ level: 3 }).run());
          break;
        case "para.h4":
          runEditor((e) => e.chain().focus().toggleHeading({ level: 4 }).run());
          break;
        case "para.h5":
          runEditor((e) => e.chain().focus().toggleHeading({ level: 5 }).run());
          break;
        case "para.h6":
          runEditor((e) => e.chain().focus().toggleHeading({ level: 6 }).run());
          break;
        case "para.paragraph":
          runEditor((e) => e.chain().focus().setParagraph().run());
          break;
        case "para.quote":
          runEditor((e) => e.chain().focus().toggleBlockquote().run());
          break;
        case "para.ol":
          runEditor((e) => e.chain().focus().toggleOrderedList().run());
          break;
        case "para.ul":
          runEditor((e) => e.chain().focus().toggleBulletList().run());
          break;
        case "para.task":
          runEditor((e) => e.chain().focus().toggleTaskList().run());
          break;
        case "para.table":
          editorRef.current?.insertTable(3, 3);
          break;
        case "para.code":
          runEditor((e) => e.chain().focus().toggleCodeBlock().run());
          break;
        case "para.math":
          editorRef.current?.insertMathBlock();
          break;
        case "para.hr":
          runEditor((e) => e.chain().focus().setHorizontalRule().run());
          break;
        case "para.link":
        case "fmt.link": {
          const url = window.prompt("URL", "https://");
          if (!url) break;
          runEditor((e) =>
            e.chain().focus().extendMarkRange("link").setLink({ href: url }).run(),
          );
          break;
        }
        case "para.image":
        case "fmt.image": {
          const path = await ws.pickImage();
          if (!path) break;
          const src = convertFileSrc(path);
          editorRef.current?.insertImage(src, path.split(/[/\\]/).pop());
          break;
        }
        case "para.yaml": {
          if (!ws.markdown.startsWith("---")) {
            ws.updateMarkdown(`---\ntitle: \n---\n\n${ws.markdown}`);
          }
          break;
        }
        case "para.toc": {
          const toc = ws.outline
            .map((o) => `${"  ".repeat(Math.max(0, o.level - 1))}- [${o.text}](#)`)
            .join("\n");
          if (toc) ws.updateMarkdown(`${ws.markdown}\n\n## 目录\n\n${toc}\n`);
          break;
        }
        case "fmt.strong":
          runEditor((e) => e.chain().focus().toggleBold().run());
          break;
        case "fmt.em":
          runEditor((e) => e.chain().focus().toggleItalic().run());
          break;
        case "fmt.underline":
          runEditor((e) => e.chain().focus().toggleUnderline().run());
          break;
        case "fmt.code":
          runEditor((e) => e.chain().focus().toggleCode().run());
          break;
        case "fmt.strike":
          runEditor((e) => e.chain().focus().toggleStrike().run());
          break;
        case "fmt.highlight":
          runEditor((e) => e.chain().focus().toggleHighlight().run());
          break;
        case "fmt.sup":
          runEditor((e) => e.chain().focus().toggleSuperscript().run());
          break;
        case "fmt.sub":
          runEditor((e) => e.chain().focus().toggleSubscript().run());
          break;
        case "fmt.comment": {
          if (ws.mode === "source") {
            const el = document.getElementById(
              "source-editor",
            ) as HTMLTextAreaElement | null;
            if (!el) break;
            const start = el.selectionStart;
            const end = el.selectionEnd;
            const selected = ws.markdown.slice(start, end) || "注释";
            const next =
              ws.markdown.slice(0, start) +
              `<!-- ${selected} -->` +
              ws.markdown.slice(end);
            ws.updateMarkdown(next);
          } else {
            runEditor((e) => {
              const { from, to, empty } = e.state.selection;
              const text = empty
                ? "注释"
                : e.state.doc.textBetween(from, to, " ");
              e.chain()
                .focus()
                .insertContent(`<!-- ${text} -->`)
                .run();
            });
          }
          break;
        }
        case "fmt.clear":
          runEditor((e) => e.chain().focus().unsetAllMarks().clearNodes().run());
          break;
        case "help.welcome":
          setInfoDialog("welcome");
          break;
        case "help.about":
          setInfoDialog("about");
          break;
        case "help.markdown":
          setInfoDialog("markdown");
          break;
        case "help.shortcut":
          setInfoDialog("shortcut");
          break;
        case "help.changelog":
          setInfoDialog("changelog");
          break;
        case "ui.escape":
          setInfoDialog((cur) => {
            if (cur) return null;
            if (ws.prefsOpen) ws.setPrefsOpen(false);
            else if (ws.quickOpen) ws.setQuickOpen(false);
            else if (ws.searchOpen) ws.setSearchOpen(false);
            return null;
          });
          break;
        default:
          break;
      }
    },
    [ws, messages, runEditor, exportHtml, exportPdfOrPrint, copyText],
  );

  handleMenuRef.current = handleMenu;

  // Register once — handleMenu changes every render; re-listening leaked handlers.
  useEffect(() => {
    let alive = true;
    const unsubs: Array<() => void> = [];

    void (async () => {
      try {
        const u1 = await listen<string>(MENU_EVENTS.action, (event) => {
          if (event.payload.startsWith("locale:")) return;
          void handleMenuRef.current(event.payload);
        });
        const u2 = await listen<string>(MENU_EVENTS.localeChanged, (event) => {
          void setLocaleRef.current(event.payload as "zh-CN" | "en-US");
        });
        if (!alive) {
          u1();
          u2();
          return;
        }
        unsubs.push(u1, u2);
      } catch {
        /* web preview */
      }
    })();

    return () => {
      alive = false;
      unsubs.forEach((fn) => fn());
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === ",") {
        e.preventDefault();
        void handleMenuRef.current("file.preferences");
      }
      if (mod && e.key.toLowerCase() === "p" && !e.shiftKey) {
        e.preventDefault();
        void handleMenuRef.current("file.openQuickly");
      }
      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void handleMenuRef.current(e.shiftKey ? "file.saveAs" : "file.save");
      }
      if (mod && e.key === "/") {
        e.preventDefault();
        void handleMenuRef.current("view.source");
      }
      if (mod && e.key.toLowerCase() === "o") {
        e.preventDefault();
        void handleMenuRef.current("file.open");
      }
      if (mod && e.key.toLowerCase() === "n" && !e.shiftKey) {
        e.preventDefault();
        void handleMenuRef.current("file.new");
      }
      if (mod && e.key.toLowerCase() === "f") {
        e.preventDefault();
        void handleMenuRef.current("edit.find");
      }
      if (mod && e.key.toLowerCase() === "h") {
        e.preventDefault();
        void handleMenuRef.current("edit.replace");
      }
      if (e.key === "F8") {
        e.preventDefault();
        void handleMenuRef.current("view.focus");
      }
      if (e.key === "Escape") {
        void handleMenuRef.current("ui.escape");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const jumpToLine = useCallback(
    (line: number) => {
      if (ws.mode === "source") {
        const el = document.getElementById(
          "source-editor",
        ) as HTMLTextAreaElement | null;
        if (!el) return;
        const lines = ws.markdown.split(/\r?\n/);
        let pos = 0;
        for (let i = 0; i < line && i < lines.length; i++) pos += lines[i].length + 1;
        el.focus();
        el.setSelectionRange(pos, pos);
        el.scrollTop = Math.max(0, line * 22 - 80);
        return;
      }
      const write = document.getElementById("write");
      if (!write) return;
      const headings = write.querySelectorAll("h1,h2,h3,h4,h5,h6");
      const index = ws.outline.findIndex((o) => o.line === line);
      (headings[index] as HTMLElement | undefined)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
    [ws.mode, ws.markdown, ws.outline],
  );

  return (
    <div
      className={[
        "mdview-root",
        "typora-node",
        "os-windows",
        "native-window",
        ws.sidebarOpen ? "pin-outline" : "",
        ws.mode === "source" ? "typora-sourceview-on" : "",
        ws.focusMode ? "on-focus-mode" : "",
        ws.searchOpen ? "on-search-panel-open" : "",
        ws.showToolbar ? "show-toolbar" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Sidebar
        open={ws.sidebarOpen}
        tab={ws.sidebarTab}
        filesMode={ws.filesMode}
        onTabChange={ws.setSidebarTab}
        outline={ws.outline}
        tree={ws.tree}
        fileList={ws.fileList}
        activePath={ws.filePath}
        folderPath={ws.folderPath}
        messages={messages}
        onJumpToLine={jumpToLine}
        onOpenFile={(path) => ws.openDocument(messages.shell.openFailed, path)}
        onOpenFolder={() => void ws.openFolder()}
      />

      <div className="mdview-main">
        <SearchPanel
          open={ws.searchOpen}
          query={ws.searchQuery}
          replace={ws.replaceQuery}
          messages={messages}
          onQuery={ws.setSearchQuery}
          onReplace={ws.setReplaceQuery}
          onFind={ws.findNext}
          onReplaceOne={ws.replaceOne}
          onReplaceAll={ws.replaceAll}
          onClose={() => ws.setSearchOpen(false)}
        />

        <div className="mdview-content">
          {ws.mode === "source" ? (
            <textarea
              id="source-editor"
              className="source-editor"
              spellCheck={false}
              value={ws.markdown}
              onChange={(e) => ws.updateMarkdown(e.target.value)}
            />
          ) : (
            <MarkdownEditor
              ref={editorRef}
              markdown={ws.markdown}
              onChange={ws.updateMarkdown}
              focusMode={ws.focusMode}
            />
          )}
        </div>

        {ws.showStatusBar ? (
          <StatusBar
            messages={messages}
            mode={ws.mode}
            dirty={ws.dirty}
            fileLabel={ws.fileLabel}
            words={ws.stats.words}
            chars={ws.stats.charsNoSpaces}
            lines={ws.stats.lines}
            focusMode={ws.focusMode}
            statusMessage={ws.statusMessage || ws.filePath || ""}
            onToggleSidebar={ws.toggleSidebar}
            onToggleSource={ws.toggleMode}
            onToggleFocus={() => ws.setFocusMode((v) => !v)}
          />
        ) : null}
      </div>

      <Preferences
        open={ws.prefsOpen}
        settings={ws.settings}
        onChange={(next) => void ws.setSettings(next)}
        onClose={() => ws.setPrefsOpen(false)}
      />
      <SaveDialog
        open={ws.saveDialogOpen}
        onSave={ws.onSaveDialogSave}
        onDiscard={ws.onSaveDialogDiscard}
        onCancel={ws.onSaveDialogCancel}
      />
      <QuickOpen
        open={ws.quickOpen}
        files={quickMode === "recent" ? recentAsNodes : ws.fileList}
        onOpen={(path) => ws.openDocument(messages.shell.openFailed, path)}
        onClose={() => ws.setQuickOpen(false)}
      />
      <AboutDialog
        open={infoDialog != null}
        kind={infoDialog ?? "about"}
        onClose={() => setInfoDialog(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <LocaleProvider>
      <Workspace />
    </LocaleProvider>
  );
}
