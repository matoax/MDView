const KEY = "mdview.recentFiles";
const MAX = 12;

export function loadRecentFiles(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as unknown;
    if (!Array.isArray(list)) return [];
    return list.filter((x): x is string => typeof x === "string").slice(0, MAX);
  } catch {
    return [];
  }
}

export function pushRecentFile(path: string): string[] {
  const next = [path, ...loadRecentFiles().filter((p) => p !== path)].slice(
    0,
    MAX,
  );
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

export function clearRecentFiles(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
