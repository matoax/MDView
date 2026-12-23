export type EditorMode = "wysiwyg" | "source" | "readonly";

export interface EditorSnapshot {
  mode: EditorMode;
  markdown: string;
  dirty: boolean;
}

export function createEmptySnapshot(): EditorSnapshot {
  return {
    mode: "wysiwyg",
    markdown: "",
    dirty: false,
  };
}

export const UNTITLED = "Untitled";

export function displayName(path: string | null): string {
  if (!path) return UNTITLED;
  const parts = path.replace(/\\/g, "/").split("/");
  return parts[parts.length - 1] || UNTITLED;
}

export function windowTitle(path: string | null, dirty: boolean): string {
  const name = displayName(path);
  return dirty ? `${name}* - MDView` : `${name} - MDView`;
}
