import { BaseDirectory, exists, mkdir, readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import { defaultSettings, type AppSettings } from "./defaults";

const FILE = "settings.json";

function deepMerge<T extends object>(base: T, patch: Partial<T>): T {
  const out = { ...base };
  for (const key of Object.keys(patch) as (keyof T)[]) {
    const v = patch[key];
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out[key] = deepMerge(
        (base[key] as object) ?? {},
        v as object,
      ) as T[keyof T];
    } else if (v !== undefined) {
      out[key] = v as T[keyof T];
    }
  }
  return out;
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const ok = await exists(FILE, { baseDir: BaseDirectory.AppConfig });
    if (!ok) return structuredClone(defaultSettings);
    const raw = await readTextFile(FILE, { baseDir: BaseDirectory.AppConfig });
    return deepMerge(defaultSettings, JSON.parse(raw) as Partial<AppSettings>);
  } catch {
    return structuredClone(defaultSettings);
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    const dirOk = await exists(".", { baseDir: BaseDirectory.AppConfig });
    if (!dirOk) {
      await mkdir(".", { baseDir: BaseDirectory.AppConfig, recursive: true });
    }
  } catch {
    try {
      await mkdir(".", { baseDir: BaseDirectory.AppConfig, recursive: true });
    } catch {
      /* ignore */
    }
  }
  await writeTextFile(FILE, JSON.stringify(settings, null, 2), {
    baseDir: BaseDirectory.AppConfig,
  });
}
