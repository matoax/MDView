import { useEffect, useMemo, useState } from "react";
import type { FsNode } from "../lib/files";

interface Props {
  open: boolean;
  files: FsNode[];
  onOpen: (path: string) => void;
  onClose: () => void;
}

export function QuickOpen({ open, files, onOpen, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return files.slice(0, 40);
    return files
      .filter(
        (f) =>
          f.name.toLowerCase().includes(q) || f.path.toLowerCase().includes(q),
      )
      .slice(0, 40);
  }, [files, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setIndex(0);
  }, [query]);

  if (!open) return null;

  return (
    <div className="md-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="md-modal quick-open"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          autoFocus
          className="quick-open-input"
          placeholder="快速打开文件…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              onClose();
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setIndex((i) => Math.min(i + 1, Math.max(filtered.length - 1, 0)));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setIndex((i) => Math.max(i - 1, 0));
            } else if (e.key === "Enter" && filtered[index]) {
              e.preventDefault();
              onOpen(filtered[index].path);
              onClose();
            }
          }}
        />
        <ul className="quick-open-list">
          {filtered.length === 0 ? (
            <li className="quick-open-empty">无匹配文件</li>
          ) : (
            filtered.map((f, i) => (
              <li key={f.path}>
                <button
                  type="button"
                  className={i === index ? "active" : ""}
                  onMouseEnter={() => setIndex(i)}
                  onClick={() => {
                    onOpen(f.path);
                    onClose();
                  }}
                >
                  <span className="qo-name">{f.name}</span>
                  <span className="qo-path">{f.path}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
