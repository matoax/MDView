import { useCallback, useEffect, useRef, useState } from "react";
import type { OutlineItem } from "@mdview/markdown";
import type { MessageTree } from "@mdview/i18n";
import type { FsNode } from "../lib/files";
import type { FilesMode, SidebarTab } from "../hooks/useWorkspace";
import { RiIcon } from "./RiIcon";

const SIDEBAR_MIN = 180;
const SIDEBAR_MAX = 560;
const SIDEBAR_DEFAULT = 270;
const WIDTH_KEY = "mdview.sidebarWidth";

function clampWidth(n: number): number {
  return Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, Math.round(n)));
}

function readStoredWidth(): number {
  try {
    const raw = localStorage.getItem(WIDTH_KEY);
    if (!raw) return SIDEBAR_DEFAULT;
    const n = Number(raw);
    return Number.isFinite(n) ? clampWidth(n) : SIDEBAR_DEFAULT;
  } catch {
    return SIDEBAR_DEFAULT;
  }
}

interface Props {
  open: boolean;
  tab: SidebarTab;
  filesMode: FilesMode;
  onTabChange: (tab: SidebarTab) => void;
  outline: OutlineItem[];
  tree: FsNode[];
  fileList: FsNode[];
  activePath: string | null;
  folderPath: string | null;
  messages: MessageTree;
  onJumpToLine: (line: number) => void;
  onOpenFile: (path: string) => void;
  onOpenFolder: () => void;
}

function TreeNodes({
  nodes,
  activePath,
  depth,
  onOpenFile,
}: {
  nodes: FsNode[];
  activePath: string | null;
  depth: number;
  onOpenFile: (path: string) => void;
}) {
  const [openDirs, setOpenDirs] = useState<Record<string, boolean>>({});

  return (
    <ul className="file-tree-list" style={{ paddingLeft: depth ? 14 : 0 }}>
      {nodes.map((n) => {
        if (n.isDirectory) {
          const opened = openDirs[n.path] ?? depth < 1;
          return (
            <li key={n.path} className="file-tree-node">
              <button
                type="button"
                className="file-node-content"
                onClick={() =>
                  setOpenDirs((s) => ({ ...s, [n.path]: !opened }))
                }
              >
                <span className="file-node-open-state">
                  <RiIcon
                    name={opened ? "arrow-down-s-line" : "arrow-right-s-line"}
                  />
                </span>
                <span className="file-node-icon">
                  <RiIcon name={opened ? "folder-open-line" : "folder-line"} />
                </span>
                <span className="file-node-title">{n.name}</span>
              </button>
              {opened && n.children && (
                <TreeNodes
                  nodes={n.children}
                  activePath={activePath}
                  depth={depth + 1}
                  onOpenFile={onOpenFile}
                />
              )}
            </li>
          );
        }
        return (
          <li key={n.path} className="file-tree-node">
            <button
              type="button"
              className={`file-node-content ${
                activePath === n.path ? "active" : ""
              }`}
              onClick={() => onOpenFile(n.path)}
              title={n.path}
            >
              <span className="file-node-icon">
                <RiIcon name="file-text-line" />
              </span>
              <span className="file-node-title">{n.name}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function Sidebar({
  open,
  tab,
  filesMode,
  onTabChange,
  outline,
  tree,
  fileList,
  activePath,
  folderPath,
  messages,
  onJumpToLine,
  onOpenFile,
  onOpenFolder,
}: Props) {
  const [width, setWidth] = useState(readStoredWidth);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startW: number } | null>(null);

  useEffect(() => {
    document.documentElement.style.setProperty("--sidebar-width", `${width}px`);
  }, [width]);

  const persistWidth = useCallback((w: number) => {
    try {
      localStorage.setItem(WIDTH_KEY, String(w));
    } catch {
      /* ignore */
    }
  }, []);

  const onResizerPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = { startX: e.clientX, startW: width };
      setDragging(true);
      document.body.classList.add("is-sidebar-resizing");
    },
    [width],
  );

  const onResizerPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current) return;
      const next = clampWidth(
        dragRef.current.startW + (e.clientX - dragRef.current.startX),
      );
      setWidth(next);
    },
    [],
  );

  const endDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current) return;
      dragRef.current = null;
      setDragging(false);
      document.body.classList.remove("is-sidebar-resizing");
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
      setWidth((w) => {
        persistWidth(w);
        return w;
      });
    },
    [persistWidth],
  );

  if (!open) return null;

  return (
    <aside
      id="typora-sidebar"
      className="sidebar"
      style={{ width, minWidth: SIDEBAR_MIN }}
    >
      <div className="info-panel-tab-wrapper sidebar-tabs">
        {(
          [
            ["files", "文件"],
            ["outline", "大纲"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`info-panel-tab ${tab === id ? "is-active" : ""}`}
            onClick={() => onTabChange(id)}
          >
            <span className="info-panel-tab-title">{label}</span>
            <span className="info-panel-tab-border" />
          </button>
        ))}
      </div>

      <div className="sidebar-content">
        {tab === "outline" &&
          (outline.length === 0 ? (
            <p className="sidebar__empty">{messages.shell.outlineEmpty}</p>
          ) : (
            <ul id="outline-content" className="outline-list">
              {outline.map((item) => (
                <li key={item.id} className={`outline-h${item.level}`}>
                  <button
                    type="button"
                    className="outline-item"
                    onClick={() => onJumpToLine(item.line)}
                  >
                    {item.text}
                  </button>
                </li>
              ))}
            </ul>
          ))}

        {tab === "files" &&
          (!folderPath ? (
            <div className="sidebar__empty-block">
              <p>{messages.shell.noFolder}</p>
              <button type="button" className="sidebar-action" onClick={onOpenFolder}>
                {messages.menu.openFolder}
              </button>
            </div>
          ) : filesMode === "list" ? (
            fileList.length === 0 ? (
              <p className="sidebar__empty">{messages.shell.noFiles}</p>
            ) : (
              <ul className="file-list">
                {fileList.map((f) => (
                  <li key={f.path}>
                    <button
                      type="button"
                      className={`file-list-item ${
                        activePath === f.path ? "active" : ""
                      }`}
                      onClick={() => onOpenFile(f.path)}
                    >
                      <div className="file-list-item-file-name">{f.name}</div>
                      <div className="file-list-item-summary">{f.path}</div>
                    </button>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <div id="file-library-tree" className="file-library-tree">
              <div className="file-library-root">{folderPath}</div>
              <TreeNodes
                nodes={tree}
                activePath={activePath}
                depth={0}
                onOpenFile={onOpenFile}
              />
            </div>
          ))}
      </div>

      <div
        className={`sidebar-resizer ${dragging ? "is-dragging" : ""}`}
        role="separator"
        aria-orientation="vertical"
        aria-valuemin={SIDEBAR_MIN}
        aria-valuemax={SIDEBAR_MAX}
        aria-valuenow={width}
        aria-label="调整侧栏宽度"
        onPointerDown={onResizerPointerDown}
        onPointerMove={onResizerPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
    </aside>
  );
}
