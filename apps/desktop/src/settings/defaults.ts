export type ThemeId = "github" | "newsprint" | "night" | "pixyll" | "whitey";
export type PrefsSection =
  | "file"
  | "editor"
  | "image"
  | "markdown"
  | "export"
  | "appearance"
  | "general";

export interface AppSettings {
  general: {
    locale: "system" | "zh-CN" | "en-US";
    debugMode: boolean;
    sendAnonymousData: boolean;
  };
  file: {
    startup: "new" | "recent" | "folder";
    collapsibleOutline: boolean;
    defaultExt: "md" | "markdown" | "txt";
    autoSave: boolean;
    autoSaveOnSwitch: boolean;
    rememberHistory: boolean;
    showHiddenFiles: boolean;
    treeFilter: "supported" | "all";
  };
  editor: {
    indentSize: 2 | 4;
    alignIndent: boolean;
    autoPair: boolean;
    autoPairMarkdown: boolean;
    emojiComplete: boolean;
    showBlockSource: boolean;
    copyMarkdownAsPlain: boolean;
    copyWholeLine: boolean;
    lineEnding: "lf" | "crlf";
    typewriterCenter: boolean;
  };
  image: {
    insertAction: "none" | "copy" | "relative" | "upload";
    applyLocal: boolean;
    applyRemote: boolean;
    preferRelative: boolean;
    autoEscapeUrl: boolean;
  };
  markdown: {
    strictMode: boolean;
    headingStyle: "atx" | "setext";
    bullet: "-" | "*" | "+";
    autoLink: boolean;
    inlineMath: boolean;
    subscript: boolean;
    superscript: boolean;
    highlight: boolean;
    alerts: boolean;
    diagrams: boolean;
    codeLineNumbers: boolean;
    codeWrap: boolean;
    codeIndent: 2 | 4;
    firstLineIndent: boolean;
    showBr: boolean;
  };
  appearance: {
    windowStyle: "classic" | "unibody";
    fontSizeMode: "auto" | "custom";
    customFontSize: number;
    zoom: number;
    ctrlWheelZoom: boolean;
    showStatusBar: boolean;
    showToolbar: boolean;
    theme: ThemeId;
    readingSpeed: number;
  };
  export: {
    defaultFolder: "auto" | "ask";
    pandocPath: string;
    openFolderAfterExport: boolean;
    htmlWithStyles: boolean;
  };
}

export const defaultSettings: AppSettings = {
  general: {
    locale: "system",
    debugMode: false,
    sendAnonymousData: false,
  },
  file: {
    startup: "new",
    collapsibleOutline: true,
    defaultExt: "md",
    autoSave: false,
    autoSaveOnSwitch: true,
    rememberHistory: true,
    showHiddenFiles: false,
    treeFilter: "supported",
  },
  editor: {
    indentSize: 2,
    alignIndent: false,
    autoPair: true,
    autoPairMarkdown: false,
    emojiComplete: true,
    showBlockSource: false,
    copyMarkdownAsPlain: true,
    copyWholeLine: false,
    lineEnding: "crlf",
    typewriterCenter: true,
  },
  image: {
    insertAction: "none",
    applyLocal: true,
    applyRemote: false,
    preferRelative: false,
    autoEscapeUrl: false,
  },
  markdown: {
    strictMode: true,
    headingStyle: "atx",
    bullet: "-",
    autoLink: true,
    inlineMath: false,
    subscript: false,
    superscript: false,
    highlight: false,
    alerts: true,
    diagrams: true,
    codeLineNumbers: false,
    codeWrap: true,
    codeIndent: 4,
    firstLineIndent: false,
    showBr: true,
  },
  appearance: {
    windowStyle: "classic",
    fontSizeMode: "auto",
    customFontSize: 16,
    zoom: 100,
    ctrlWheelZoom: false,
    showStatusBar: true,
    showToolbar: false,
    theme: "github",
    readingSpeed: 382,
  },
  export: {
    defaultFolder: "auto",
    pandocPath: "",
    openFolderAfterExport: false,
    htmlWithStyles: true,
  },
};
