import { useEffect, useState } from "react";
import { Icon } from "./Icons.jsx";

// Oddiy forma oynasi. onSubmit — async, true qaytarsa oyna yopiladi; xato bo'lsa (false) ochiq qoladi.
// Saqlanayotganda tugma bloklanadi (ikki marta bosilib, takror yozuv bo'lmasin).
export default function FormModal({ title, submitLabel, onClose, onSubmit, children }) {
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const ok = await onSubmit();
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Yopish">
            <Icon.Close />
          </button>
        </div>
        <form className="form" onSubmit={submit}>
          {children}
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Bekor qilish
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saqlanmoqda…" : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
