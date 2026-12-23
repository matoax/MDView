import type { LocaleCode } from "@mdview/shared";
import { enUS } from "./locales/en-US";
import { zhCN, type MessageTree } from "./locales/zh-CN";

const catalogs: Record<LocaleCode, MessageTree> = {
  "zh-CN": zhCN,
  "en-US": enUS,
};

export type { MessageTree, LocaleCode };
export { zhCN, enUS };

export function resolveLocale(preferred?: string | null): LocaleCode {
  if (preferred === "zh-CN" || preferred === "en-US") return preferred;
  if (typeof navigator !== "undefined") {
    const lang = navigator.language.toLowerCase();
    if (lang.startsWith("zh")) return "zh-CN";
  }
  return "zh-CN";
}

export function getMessages(locale: LocaleCode): MessageTree {
  return catalogs[locale] ?? zhCN;
}

export const supportedLocales: LocaleCode[] = ["zh-CN", "en-US"];
