import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getMessages,
  resolveLocale,
  supportedLocales,
  type MessageTree,
} from "@mdview/i18n";
import type { LocaleCode } from "@mdview/shared";
import { Commands } from "@mdview/shared";
import { invoke } from "@tauri-apps/api/core";

interface LocaleContextValue {
  locale: LocaleCode;
  messages: MessageTree;
  setLocale: (locale: LocaleCode) => Promise<void>;
  supportedLocales: LocaleCode[];
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>(() => resolveLocale());

  const setLocale = useCallback(async (next: LocaleCode) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    try {
      await invoke(Commands.setLocale, { locale: next });
    } catch {
      // Web-only preview without Tauri runtime.
    }
  }, []);

  const value = useMemo(
    () => ({
      locale,
      messages: getMessages(locale),
      setLocale,
      supportedLocales,
    }),
    [locale, setLocale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}
