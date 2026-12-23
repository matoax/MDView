interface Props {
  open: boolean;
  onSave: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}

export function SaveDialog({ open, onSave, onDiscard, onCancel }: Props) {
  if (!open) return null;
  return (
    <div className="md-modal-backdrop" role="presentation" onClick={onCancel}>
      <div
        className="md-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="save-dialog-title">保存</h3>
        <p>是否保存更改?</p>
        <p className="md-modal-sub">如果不保存，您的更改将会丢失。</p>
        <div className="md-modal-actions">
          <button type="button" className="btn-primary" onClick={onSave}>
            保存
          </button>
          <button type="button" className="btn-secondary" onClick={onDiscard}>
            丢弃
          </button>
          <button type="button" className="btn-secondary" onClick={onCancel}>
            取消
          </button>
        </div>
      </div>
    </div>
  );
}
