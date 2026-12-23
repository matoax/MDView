import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Commands } from "@mdview/shared";
import { countWords, extractOutline } from "@mdview/markdown";
import {
  displayName,
  windowTitle,
  type EditorMode,
} from "@mdview/editor-core";
import {
  flattenMarkdownFiles,
  listMarkdownTree,
  loadMarkdownFile,
  pickOpenFolder,
  pickOpenImage,
  pickOpenMarkdown,
  pickSaveMarkdown,
  saveMarkdownFile,
  type FsNode,
} from "../lib/files";
import {
  defaultSettings,
  type AppSettings,
  type ThemeId,
} from "../settings/defaults";
import { loadSettings, saveSettings } from "../settings/store";
import { loadRecentFiles, pushRecentFile } from "../lib/recent";

export type SidebarTab = "outline" | "files";
export type FilesMode = "list" | "tree";

type PendingAction =
  | { type: "new" }
  | { type: "open"; path?: string; fail: string }
  | { type: "close" }
  | null;

export function useWorkspace() {
  const [filePath, setFilePath] = useState<string | null>(null);
  const [markdown, setMarkdown] = useState("");
  const [dirty, setDirty] = useState(false);
  const [mode, setMode] = useState<EditorMode>("wysiwyg");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>("outline");
  const [filesMode, setFilesMode] = useState<FilesMode>("list");
  const [folderPath, setFolderPath] = useState<string | null>(null);
  const [tree, setTree] = useState<FsNode[]>([]);
  const [theme, setThemeState] = useState<ThemeId>("github");
  const [focusMode, setFocusMode] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [replaceQuery, setReplaceQuery] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [settings, setSettingsState] = useState<AppSettings>(defaultSettings);
  const [settingsReady, setSettingsReady] = useState(false);
  const [recentFiles, setRecentFiles] = useState<string[]>(() =>
    loadRecentFiles(),
  );
  const savedRef = useRef("");
  const pendingRef = useRef<PendingAction>(null);
  const failMsgRef = useRef("保存失败");
  const lastClosedRef = useRef<string | null>(null);

  const outline = useMemo(() => extractOutline(markdown), [markdown]);
  const stats = useMemo(() => countWords(markdown), [markdown]);
  const title = useMemo(() => windowTitle(filePath, dirty), [filePath, dirty]);
  const fileLabel = useMemo(() => displayName(filePath), [filePath]);
  const fileList = useMemo(() => flattenMarkdownFiles(tree), [tree]);

  useEffect(() => {
    void (async () => {
      const loaded = await loadSettings();
      setSettingsState(loaded);
      setThemeState(loaded.appearance.theme);
      setSettingsReady(true);

      if (loaded.file.startup === "recent") {
        const recent = loadRecentFiles();
        if (recent[0]) {
          try {
            const content = await loadMarkdownFile(recent[0]);
            savedRef.current = content;
            setMarkdown(content);
            setFilePath(recent[0]);
            setDirty(false);
            setSidebarTab("outline");
            setStatusMessage(recent[0]);
          } catch {
            /* keep empty */
          }
        }
      }
    })();
  }, []);

  useEffect(() => {
    if (!settings.file.autoSave || !filePath || !dirty) return;
    const t = window.setTimeout(() => {
      void saveMarkdownFile(filePath, markdown)
        .then(() => {
          savedRef.current = markdown;
          setDirty(false);
          setStatusMessage(`已自动保存: ${filePath}`);
        })
        .catch(console.error);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [markdown, dirty, filePath, settings.file.autoSave]);

  useEffect(() => {
    void getCurrentWindow().setTitle(title);
  }, [title]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.body.classList.remove(
      "theme-github",
      "theme-newsprint",
      "theme-night",
      "theme-pixyll",
      "theme-whitey",
    );
    document.body.classList.add(`theme-${theme}`);
  }, [theme]);

  useEffect(() => {
    if (!settingsReady) return;
    document.documentElement.style.setProperty(
      "--mdv-zoom",
      `${settings.appearance.zoom / 100}`,
    );
    if (settings.appearance.fontSizeMode === "custom") {
      document.documentElement.style.setProperty(
        "--mdv-font-size",
        `${settings.appearance.customFontSize}px`,
      );
    } else {
      document.documentElement.style.removeProperty("--mdv-font-size");
    }
  }, [settings, settingsReady]);

  const setSettings = useCallback(async (next: AppSettings) => {
    setSettingsState(next);
    setThemeState(next.appearance.theme);
    try {
      await saveSettings(next);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const patchSettings = useCallback(
    (updater: (prev: AppSettings) => AppSettings) => {
      setSettingsState((prev) => {
        const next = updater(prev);
        setThemeState(next.appearance.theme);
        void saveSettings(next).catch(console.error);
        return next;
      });
    },
    [],
  );

  const setTheme = useCallback(
    (id: ThemeId) => {
      setThemeState(id);
      patchSettings((prev) => ({
        ...prev,
        appearance: { ...prev.appearance, theme: id },
      }));
      void invoke(Commands.setMenuTheme, { theme: id }).catch(console.error);
    },
    [patchSettings],
  );

  useEffect(() => {
    if (!settingsReady) return;
    void invoke(Commands.setMenuTheme, { theme }).catch(console.error);
  }, [settingsReady, theme]);

  const refreshTree = useCallback(async (root: string) => {
    try {
      setTree(await listMarkdownTree(root));
    } catch (e) {
      console.error(e);
      setTree([]);
    }
  }, []);

  const markSaved = useCallback((content: string, path: string | null) => {
    savedRef.current = content;
    setMarkdown(content);
    setFilePath(path);
    setDirty(false);
    if (path) setRecentFiles(pushRecentFile(path));
  }, []);

  const updateMarkdown = useCallback((next: string) => {
    setMarkdown(next);
    setDirty(next !== savedRef.current);
  }, []);

  const saveDocument = useCallback(
    async (fail: string) => {
      failMsgRef.current = fail;
      try {
        let path = filePath;
        if (!path) {
          path = await pickSaveMarkdown("Untitled.md");
          if (!path) return false;
        }
        await saveMarkdownFile(path, markdown);
        markSaved(markdown, path);
        setStatusMessage(path);
        if (folderPath) await refreshTree(folderPath);
        return true;
      } catch (e) {
        console.error(e);
        window.alert(fail);
        return false;
      }
    },
    [filePath, markdown, markSaved, folderPath, refreshTree],
  );

  const saveDocumentAs = useCallback(
    async (fail: string) => {
      try {
        const path = await pickSaveMarkdown(filePath ?? "Untitled.md");
        if (!path) return false;
        await saveMarkdownFile(path, markdown);
        markSaved(markdown, path);
        setStatusMessage(path);
        if (folderPath) await refreshTree(folderPath);
        return true;
      } catch (e) {
        console.error(e);
        window.alert(fail);
        return false;
      }
    },
    [filePath, markdown, markSaved, folderPath, refreshTree],
  );

  const runPending = useCallback(
    async (discard: boolean) => {
      const pending = pendingRef.current;
      pendingRef.current = null;
      setSaveDialogOpen(false);
      if (!pending) return;

      if (!discard && dirty) {
        const ok = await saveDocument(failMsgRef.current);
        if (!ok) return;
      }

      if (pending.type === "new") {
        markSaved("", null);
        setStatusMessage("");
      } else if (pending.type === "close") {
        if (filePath) lastClosedRef.current = filePath;
        markSaved("", null);
        setStatusMessage("");
      } else if (pending.type === "open") {
        try {
          const p = pending.path ?? (await pickOpenMarkdown());
          if (!p) return;
          const content = await loadMarkdownFile(p);
          markSaved(content, p);
          setSidebarTab("outline");
          setSidebarOpen(true);
          setStatusMessage(p);
        } catch (e) {
          console.error(e);
          window.alert(pending.fail);
        }
      }
    },
    [dirty, saveDocument, markSaved, filePath],
  );

  const askUnsaved = useCallback(
    (action: PendingAction) => {
      if (!dirty) {
        pendingRef.current = action;
        void runPending(true);
        return;
      }
      pendingRef.current = action;
      setSaveDialogOpen(true);
    },
    [dirty, runPending],
  );

  const newDocument = useCallback(() => {
    askUnsaved({ type: "new" });
  }, [askUnsaved]);

  const closeDocument = useCallback(() => {
    askUnsaved({ type: "close" });
  }, [askUnsaved]);

  const openDocument = useCallback(
    (fail: string, path?: string) => {
      askUnsaved({ type: "open", path, fail });
    },
    [askUnsaved],
  );

  const openFolder = useCallback(async () => {
    try {
      const folder = await pickOpenFolder();
      if (!folder) return;
      setFolderPath(folder);
      setSidebarOpen(true);
      setSidebarTab("files");
      setFilesMode("tree");
      await refreshTree(folder);
      setStatusMessage(folder);
    } catch (e) {
      console.error(e);
    }
  }, [refreshTree]);

  const pickImage = useCallback(async () => pickOpenImage(), []);

  const reloadFromDisk = useCallback(
    async (fail: string) => {
      if (!filePath) {
        window.alert("当前没有已保存的文件");
        return;
      }
      if (dirty && !window.confirm("有未保存更改，确定从磁盘重新加载？")) return;
      try {
        const content = await loadMarkdownFile(filePath);
        markSaved(content, filePath);
        setStatusMessage(`已重新加载: ${filePath}`);
      } catch (e) {
        console.error(e);
        window.alert(fail);
      }
    },
    [filePath, dirty, markSaved],
  );

  const reopenClosed = useCallback(
    (fail: string) => {
      const p = lastClosedRef.current ?? recentFiles[0];
      if (!p) {
        window.alert("没有可重新打开的文件");
        return;
      }
      openDocument(fail, p);
    },
    [recentFiles, openDocument],
  );

  const findNext = useCallback(() => {
    if (!searchQuery) return;
    const idx = markdown.toLowerCase().indexOf(searchQuery.toLowerCase());
    if (idx < 0) {
      window.alert("未找到");
      return;
    }
    if (mode === "source") {
      const el = document.getElementById(
        "source-editor",
      ) as HTMLTextAreaElement | null;
      if (!el) return;
      el.focus();
      el.setSelectionRange(idx, idx + searchQuery.length);
    } else {
      const w = window as Window & { find?: (a: string) => boolean };
      w.find?.(searchQuery);
    }
  }, [markdown, searchQuery, mode]);

  const replaceOne = useCallback(() => {
    if (!searchQuery) return;
    const next = markdown.replace(searchQuery, replaceQuery);
    if (next === markdown) return;
    updateMarkdown(next);
  }, [markdown, searchQuery, replaceQuery, updateMarkdown]);

  const replaceAll = useCallback(() => {
    if (!searchQuery) return;
    const next = markdown.split(searchQuery).join(replaceQuery);
    updateMarkdown(next);
  }, [markdown, searchQuery, replaceQuery, updateMarkdown]);

  return {
    filePath,
    fileLabel,
    markdown,
    dirty,
    mode,
    setMode,
    sidebarOpen,
    setSidebarOpen,
    sidebarTab,
    setSidebarTab,
    filesMode,
    setFilesMode,
    folderPath,
    tree,
    fileList,
    theme,
    setTheme,
    focusMode,
    setFocusMode,
    searchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    replaceQuery,
    setReplaceQuery,
    statusMessage,
    setStatusMessage,
    outline,
    stats,
    title,
    updateMarkdown,
    newDocument,
    closeDocument,
    openDocument,
    openFolder,
    saveDocument,
    saveDocumentAs,
    reloadFromDisk,
    reopenClosed,
    recentFiles,
    toggleMode: () => setMode((m) => (m === "source" ? "wysiwyg" : "source")),
    toggleSidebar: () => setSidebarOpen((v) => !v),
    pickImage,
    findNext,
    replaceOne,
    replaceAll,
    refreshTree,
    prefsOpen,
    setPrefsOpen,
    quickOpen,
    setQuickOpen,
    saveDialogOpen,
    onSaveDialogSave: () => void runPending(false),
    onSaveDialogDiscard: () => void runPending(true),
    onSaveDialogCancel: () => {
      pendingRef.current = null;
      setSaveDialogOpen(false);
    },
    settings,
    setSettings,
    showStatusBar: settings.appearance.showStatusBar,
    showToolbar: settings.appearance.showToolbar,
    zoom: settings.appearance.zoom,
    setZoom: (zoom: number) => {
      patchSettings((prev) => ({
        ...prev,
        appearance: {
          ...prev.appearance,
          zoom: Math.min(300, Math.max(50, zoom)),
        },
      }));
    },
    toggleStatusBar: () => {
      patchSettings((prev) => ({
        ...prev,
        appearance: {
          ...prev.appearance,
          showStatusBar: !prev.appearance.showStatusBar,
        },
      }));
    },
    toggleToolbar: () => {
      patchSettings((prev) => ({
        ...prev,
        appearance: {
          ...prev.appearance,
          showToolbar: !prev.appearance.showToolbar,
        },
      }));
    },
  };
}

export type WorkspaceController = ReturnType<typeof useWorkspace>;
