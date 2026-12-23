import { open, save } from "@tauri-apps/plugin-dialog";
import {
  readTextFile,
  writeTextFile,
  readDir,
  mkdir,
  remove,
  rename,
  BaseDirectory,
} from "@tauri-apps/plugin-fs";
import { MD_FILTER } from "@mdview/shared";

const mdFilter = () => ({
  name: MD_FILTER.name,
  extensions: [...MD_FILTER.extensions],
});

export async function pickOpenMarkdown(): Promise<string | null> {
  const selected = await open({
    multiple: false,
    filters: [mdFilter()],
  });
  if (selected == null) return null;
  return typeof selected === "string" ? selected : selected;
}

export async function pickSaveMarkdown(
  defaultPath?: string | null,
): Promise<string | null> {
  return await save({
    defaultPath: defaultPath ?? undefined,
    filters: [mdFilter()],
  });
}

export async function pickSaveHtml(
  defaultPath?: string | null,
): Promise<string | null> {
  return await save({
    defaultPath: defaultPath ?? undefined,
    filters: [{ name: "HTML", extensions: ["html", "htm"] }],
  });
}

export async function writeTextAnywhere(
  path: string,
  contents: string,
): Promise<void> {
  await writeTextFile(path, contents);
}

export async function pickOpenFolder(): Promise<string | null> {
  const selected = await open({ directory: true, multiple: false });
  if (selected == null) return null;
  return typeof selected === "string" ? selected : selected;
}

export async function pickOpenImage(): Promise<string | null> {
  const selected = await open({
    multiple: false,
    filters: [
      {
        name: "Images",
        extensions: ["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp"],
      },
    ],
  });
  if (selected == null) return null;
  return typeof selected === "string" ? selected : selected;
}

export async function loadMarkdownFile(path: string): Promise<string> {
  return readTextFile(path);
}

export async function saveMarkdownFile(
  path: string,
  contents: string,
): Promise<void> {
  await writeTextFile(path, contents);
}

export interface FsNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FsNode[];
}

const MD_EXT = new Set(["md", "markdown", "mdown", "mkd", "txt"]);

function isMarkdown(name: string): boolean {
  const i = name.lastIndexOf(".");
  if (i < 0) return false;
  return MD_EXT.has(name.slice(i + 1).toLowerCase());
}

export async function listMarkdownTree(
  root: string,
  depth = 4,
): Promise<FsNode[]> {
  async function walk(dir: string, level: number): Promise<FsNode[]> {
    const entries = await readDir(dir);
    const nodes: FsNode[] = [];
    const sorted = [...entries].sort((a, b) => {
      const ad = a.isDirectory ? 0 : 1;
      const bd = b.isDirectory ? 0 : 1;
      if (ad !== bd) return ad - bd;
      return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });

    for (const entry of sorted) {
      if (entry.name.startsWith(".")) continue;
      const full = `${dir}${dir.endsWith("\\") || dir.endsWith("/") ? "" : "\\"}${entry.name}`;
      if (entry.isDirectory) {
        const node: FsNode = {
          name: entry.name,
          path: full,
          isDirectory: true,
        };
        if (level < depth) {
          try {
            node.children = await walk(full, level + 1);
          } catch {
            node.children = [];
          }
        }
        nodes.push(node);
      } else if (isMarkdown(entry.name)) {
        nodes.push({ name: entry.name, path: full, isDirectory: false });
      }
    }
    return nodes;
  }

  return walk(root, 0);
}

export function flattenMarkdownFiles(nodes: FsNode[]): FsNode[] {
  const out: FsNode[] = [];
  const visit = (list: FsNode[]) => {
    for (const n of list) {
      if (n.isDirectory) visit(n.children ?? []);
      else out.push(n);
    }
  };
  visit(nodes);
  return out;
}

export async function createMarkdownFile(
  dir: string,
  name: string,
): Promise<string> {
  const fileName = name.endsWith(".md") ? name : `${name}.md`;
  const path = `${dir}\\${fileName}`;
  await writeTextFile(path, "");
  return path;
}

export async function createFolder(parent: string, name: string): Promise<string> {
  const path = `${parent}\\${name}`;
  await mkdir(path, { recursive: true });
  return path;
}

export async function renamePath(from: string, to: string): Promise<void> {
  await rename(from, to);
}

export async function deletePath(path: string): Promise<void> {
  await remove(path, { recursive: true });
}

export { BaseDirectory };
