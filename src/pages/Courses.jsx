import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "../components/Icons.jsx";
import { PageHead } from "../components/UI.jsx";
import FormModal from "../components/FormModal.jsx";

// Yo'nalish yorlig'i ranglari: bir xil yo'nalish doim bir xil rangda
const TAG_COLORS = [
  ["#e6eefc", "#23336b"],
  ["#fdeefb", "#9a3a8c"],
  ["#fdf3d6", "#8a6510"],
  ["#e3f6ee", "#1f7a55"],
  ["#fde8e8", "#a83a3a"],
];
const tagColor = (tag) => TAG_COLORS[[...tag].reduce((s, ch) => s + ch.charCodeAt(0), 0) % TAG_COLORS.length];

// Kurslar ustozlarning fanlaridan avtomatik hosil bo'ladi (context: courseList).
// Ustoz qaysi fanga qo'shilsa — o'sha fan kursi shu yerda paydo bo'ladi.
export default function Courses() {
  const { courseList, saveCourse, deleteCourse, openModal } = useApp();
  const [editing, setEditing] = useState(null); // tahrirlanayotgan kurs (courseList elementi)
  const [form, setForm] = useState({ tag: "", lessons: "" });

  const open = (c) => {
    setEditing(c);
    setForm({ tag: c.details?.tag ?? "", lessons: c.details?.lessons || "" });
  };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <PageHead eyebrow="Kuz semestri 2026" title="Kurslar">
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Icon.Plus />
          Ustoz qo'shish
        </button>
      </PageHead>

      {courseList.length === 0 && (
        <section className="card placeholder">
          <p className="muted">
            Hozircha kurslar yo'q. Ustoz qo'shsangiz, uning fani bo'yicha kurs shu yerda avtomatik paydo bo'ladi.
          </p>
        </section>
      )}

      <div className="course-grid">
        {courseList.map((c) => {
          const tag = c.details?.tag;
          const [bg, fg] = tagColor(tag || "-");
          return (
            <article key={c.key} className="card course">
              <div className="course-top">
                {tag ? <span className="course-tag" style={{ background: bg, color: fg }}>{tag}</span> : <span />}
                <span className="row-actions">
                  <button className="icon-btn" title="Tahrirlash" onClick={() => open(c)}>
                    <Icon.Edit />
                  </button>
                  {/* Ustozi bor kurs o'chirilmaydi — u ustozlar ro'yxatidan hosil bo'ladi */}
                  {c.teachers.length === 0 && c.details && (
                    <button className="icon-btn" title="O'chirish" onClick={() => deleteCourse(c.details)}>
                      <Icon.Trash />
                    </button>
                  )}
                </span>
              </div>
              <h4>{c.title}</h4>
              <div className="muted">
                {c.teachers.length ? c.teachers.map((t) => t.name).join(", ") : "Ustoz biriktirilmagan"}
              </div>
              <div className="course-meta">
                <span>{c.teachers.length} ustoz · {c.students} o'quvchi</span>
                <span>{c.details?.lessons || 0} dars</span>
              </div>
            </article>
          );
        })}
      </div>

      {editing && (
        <FormModal
          title={`${editing.title} kursi`}
          submitLabel="Saqlash"
          onClose={() => setEditing(null)}
          onSubmit={() =>
            saveCourse({
              id: editing.details?.id,
              title: editing.title,
              teacher: editing.teachers.map((t) => t.name).join(", "),
              tag: form.tag.trim(),
              lessons: form.lessons,
            })
          }
        >
          <div className="form-row">
            <label>
              Yo'nalish
              <input autoFocus value={form.tag} onChange={set("tag")} placeholder="Masalan: IT, Til, Fan" />
            </label>
            <label>
              Darslar soni
              <input type="number" min="0" value={form.lessons} onChange={set("lessons")} placeholder="0" />
            </label>
          </div>
        </FormModal>
      )}
    </>
  );
}
