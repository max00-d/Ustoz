import { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "./Icons.jsx";
import { formatPhone } from "../utils.js";

const EMPTY = { name: "", subject: "", age: "", phone: "" };

export default function TeacherModal() {
  const { modal, closeModal, saveTeacher, closeDrawer } = useApp();
  const [form, setForm] = useState(EMPTY);
  const nameRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const editing = Boolean(modal.teacher);

  useEffect(() => {
    if (!modal.open) return;
    const t = modal.teacher;
    setForm(t ? { name: t.name ?? "", subject: t.subject ?? "", age: t.age ?? "", phone: t.phone ?? "" } : EMPTY);
    setTimeout(() => nameRef.current?.focus(), 50);
  }, [modal]);

  if (!modal.open) return null;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // Supabase'ga saqlanguncha kutiladi; xato bo'lsa oyna ochiq qoladi (xabar toast'da)
  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const ok = await saveTeacher({
      id: modal.teacher?.id,
      name: form.name.trim(),
      subject: form.subject.trim(),
      age: Number(form.age),
      phone: formatPhone(form.phone),
    });
    setSaving(false);
    if (!ok) return;
    closeModal();
    closeDrawer();
  };

  return (
    <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && closeModal()}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-head">
          <h3>{editing ? "Ustozni tahrirlash" : "Yangi ustoz taklif qilish"}</h3>
          <button className="icon-btn" onClick={closeModal} aria-label="Yopish">
            <Icon.Close />
          </button>
        </div>
        <form className="form" onSubmit={onSubmit}>
          <label>
            Ism familiya
            <input ref={nameRef} required value={form.name} onChange={set("name")} placeholder="Masalan: Aziz Karimov" />
          </label>
          <div className="form-row">
            <label>
              Fan
              <input required value={form.subject} onChange={set("subject")} placeholder="Masalan: Matematika" />
            </label>
            <label>
              Yoshi
              <input
                type="number"
                required
                min="18"
                max="100"
                value={form.age}
                onChange={set("age")}
                placeholder="Masalan: 30"
              />
            </label>
          </div>
          <label>
            Telefon raqami
            <input
              type="tel"
              required
              value={form.phone}
              onChange={set("phone")}
              placeholder="+998 90 123 45 67"
              pattern="\+?[0-9 \-]{9,20}"
              title="Masalan: +998 90 123 45 67"
            />
          </label>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={closeModal}>
              Bekor qilish
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saqlanmoqda…" : editing ? "Saqlash" : "Taklif yuborish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
