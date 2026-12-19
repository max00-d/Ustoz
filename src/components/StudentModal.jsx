import { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "./Icons.jsx";
import { formatPhone } from "../utils.js";

const EMPTY = { name: "", subject: "", teacherId: "", phone: "" };
const norm = (s = "") => s.trim().toLowerCase();

export default function StudentModal() {
  const { studentModal, closeStudentModal, saveStudent, teachers } = useApp();
  const [form, setForm] = useState(EMPTY);
  const nameRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const editing = Boolean(studentModal.student);

  useEffect(() => {
    if (!studentModal.open) return;
    const s = studentModal.student;
    setForm(s ? { name: s.name ?? "", subject: s.subject ?? "", teacherId: s.teacherId ?? "", phone: s.phone ?? "" } : EMPTY);
    setTimeout(() => nameRef.current?.focus(), 50);
  }, [studentModal]);

  if (!studentModal.open) return null;

  // Fanlar ro'yxati — ustozlar o'tadigan fanlar (takrorlanmasdan; birinchi uchragan yozilishi olinadi)
  const subjectMap = new Map();
  for (const t of teachers) if (!subjectMap.has(norm(t.subject))) subjectMap.set(norm(t.subject), t.subject.trim());
  const subjects = [...subjectMap.values()].sort((a, b) => a.localeCompare(b));
  // Tanlangan fan bo'yicha ustozlar
  const subjectTeachers = teachers.filter((t) => norm(t.subject) === norm(form.subject));

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  // Fan o'zgarsa, boshqa fandagi ustoz tanlovi bekor qilinadi
  const setSubject = (e) => {
    const subject = e.target.value;
    setForm((f) => {
      const t = teachers.find((x) => String(x.id) === String(f.teacherId));
      return { ...f, subject, teacherId: t && norm(t.subject) === norm(subject) ? f.teacherId : "" };
    });
  };

  // Supabase'ga saqlanguncha kutiladi; xato bo'lsa oyna ochiq qoladi (xabar toast'da)
  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const ok = await saveStudent({
      id: studentModal.student?.id,
      name: form.name.trim(),
      subject: form.subject.trim(),
      teacherId: form.teacherId ? Number(form.teacherId) : null,
      phone: formatPhone(form.phone),
    });
    setSaving(false);
    if (ok) closeStudentModal();
  };

  return (
    <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && closeStudentModal()}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-head">
          <h3>{editing ? "O'quvchini tahrirlash" : "Yangi o'quvchi qo'shish"}</h3>
          <button className="icon-btn" onClick={closeStudentModal} aria-label="Yopish">
            <Icon.Close />
          </button>
        </div>
        <form className="form" onSubmit={onSubmit}>
          <label>
            Ism familiya
            <input ref={nameRef} required value={form.name} onChange={set("name")} placeholder="Masalan: Bobur Sodiqov" />
          </label>
          <div className="form-row">
            <label>
              Fan
              <input
                required
                list="student-subjects"
                value={form.subject}
                onChange={setSubject}
                placeholder="Ro'yxatdan tanlang"
              />
              <datalist id="student-subjects">
                {subjects.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </label>
            <label>
              Ustoz
              <select
                required={subjectTeachers.length > 0}
                value={form.teacherId}
                onChange={set("teacherId")}
                disabled={!form.subject.trim() || subjectTeachers.length === 0}
              >
                <option value="">
                  {!form.subject.trim()
                    ? "Avval fanni tanlang"
                    : subjectTeachers.length
                      ? "Ustozni tanlang"
                      : "Bu fan bo'yicha ustoz yo'q"}
                </option>
                {subjectTeachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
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
            <button type="button" className="btn btn-ghost" onClick={closeStudentModal}>
              Bekor qilish
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saqlanmoqda…" : editing ? "Saqlash" : "Qo'shish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
