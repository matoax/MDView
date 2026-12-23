/** Stable IPC / command identifiers (keep in sync with Rust handlers). */
export const Commands = {
  greet: "greet",
  getAppInfo: "get_app_info",
  setLocale: "set_locale",
  takeLaunchPaths: "take_launch_paths",
  revealInFolder: "reveal_in_folder",
  openDefaultAppsSettings: "open_default_apps_settings",
  setMenuTheme: "set_menu_theme",
  openAuthorSite: "open_author_site",
} as const;

export type CommandName = (typeof Commands)[keyof typeof Commands];

export type LocaleCode = "zh-CN" | "en-US";

export interface AppInfo {
  name: string;
  version: string;
  locale: LocaleCode;
}

export const APP_NAME = "MDView";
export const APP_VERSION = "0.1.1";

export const MENU_EVENTS = {
  action: "menu://action",
  localeChanged: "locale://changed",
} as const;

export const MD_FILTER = {
  name: "Markdown",
  extensions: ["md", "markdown", "mdown", "mkd", "txt"],
} as const;
