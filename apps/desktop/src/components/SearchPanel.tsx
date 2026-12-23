import type { MessageTree } from "@mdview/i18n";
import { RiIcon } from "./RiIcon";

interface Props {
  open: boolean;
  query: string;
  replace: string;
  messages: MessageTree;
  onQuery: (v: string) => void;
  onReplace: (v: string) => void;
  onFind: () => void;
  onReplaceOne: () => void;
  onReplaceAll: () => void;
  onClose: () => void;
}

export function SearchPanel({
  open,
  query,
  replace,
  messages,
  onQuery,
  onReplace,
  onFind,
  onReplaceOne,
  onReplaceAll,
  onClose,
}: Props) {
  if (!open) return null;

  return (
    <div id="md-searchpanel" className="md-searchpanel">
      <div className="md-searchpanel-row">
        <input
          autoFocus
          value={query}
          placeholder={messages.shell.find}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onFind();
            if (e.key === "Escape") onClose();
          }}
        />
        <button type="button" onClick={onFind}>
          {messages.shell.findNext}
        </button>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          title="关闭"
          aria-label="关闭"
        >
          <RiIcon name="close-line" />
        </button>
      </div>
      <div className="md-searchpanel-row">
        <input
          value={replace}
          placeholder={messages.shell.replace}
          onChange={(e) => onReplace(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onReplaceOne();
            if (e.key === "Escape") onClose();
          }}
        />
        <button type="button" onClick={onReplaceOne}>
          {messages.shell.replace}
        </button>
        <button type="button" onClick={onReplaceAll}>
          {messages.shell.replaceAll}
        </button>
      </div>
    </div>
  );
}
