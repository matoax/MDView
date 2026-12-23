import type { MessageTree } from "@mdview/i18n";
import type { EditorMode } from "@mdview/editor-core";
import { RiIcon } from "./RiIcon";

interface Props {
  messages: MessageTree;
  mode: EditorMode;
  dirty: boolean;
  fileLabel: string;
  words: number;
  chars: number;
  lines: number;
  focusMode: boolean;
  statusMessage: string;
  onToggleSidebar: () => void;
  onToggleSource: () => void;
  onToggleFocus: () => void;
}

export function StatusBar({
  messages,
  mode,
  dirty,
  fileLabel,
  words,
  chars,
  lines,
  focusMode,
  statusMessage,
  onToggleSidebar,
  onToggleSource,
  onToggleFocus,
}: Props) {
  return (
    <footer className="ty-footer show-footer">
      <div className="footer-item footer-item-left">
        <button
          type="button"
          id="outline-btn"
          className="footer-btn footer-btn-icon"
          onClick={onToggleSidebar}
          title={messages.menu.toggleSidebar}
          aria-label={messages.menu.toggleSidebar}
        >
          <RiIcon name="side-bar-line" />
        </button>
        <button
          type="button"
          id="toggle-sourceview-btn"
          className={`footer-btn footer-btn-icon ${mode === "source" ? "is-on" : ""}`}
          onClick={onToggleSource}
          title={messages.menu.sourceMode}
          aria-label={messages.menu.sourceMode}
        >
          <RiIcon name="code-s-slash-line" />
        </button>
        <button
          type="button"
          id="toggle-focus-mode-btn"
          className={`footer-btn footer-btn-icon ${focusMode ? "is-on" : ""}`}
          onClick={onToggleFocus}
          title={messages.menu.focusMode}
          aria-label={messages.menu.focusMode}
        >
          <RiIcon name="focus-3-line" />
        </button>
        <span className="footer-path" title={statusMessage || fileLabel}>
          {dirty ? "• " : ""}
          {fileLabel}
        </span>
      </div>
      <div className="footer-item footer-item-right">
        <button type="button" id="footer-word-count" className="footer-btn">
          {chars} {messages.shell.chars} · {words} {messages.shell.words} ·{" "}
          {lines} {messages.shell.lines}
        </button>
      </div>
    </footer>
  );
}
