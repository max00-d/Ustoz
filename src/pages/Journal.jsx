import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "../components/Icons.jsx";
import { PageHead, Person, StatCard } from "../components/UI.jsx";
import FormModal from "../components/FormModal.jsx";
import { ATTENDANCE, quarterOf, studentsInCourses, today } from "../lib/grades.js";

const norm = (s = "") => s.trim().toLowerCase();

// Kunlik jurnal: tanlangan sana uchun kursdagi har bir o'quvchiga davomat (Bor / Yo'q).
// O'zgarish darhol saqlanadi.
export default function Journal() {
  const { students, teachers, courseList, journal, saveJournal, saveJournalMany } = useApp();
  const [date, setDate] = useState(today);
  const [course, setCourse] = useState("");
  const [query, setQuery] = useState("");
  const [reasonFor, setReasonFor] = useState(null); // { student, text } — "Yo'q" sababini so'rash oynasi

  const courses = courseList.filter((c) => c.teachers.length); // ustozi bor kurslar
  const list = studentsInCourses(students, courseList)
    .filter((s) => !course || norm(s.subject) === course)
    .filter((s) => !query.trim() || norm(s.name).includes(norm(query)))
    .sort((a, b) => a.name.localeCompare(b.name));

  const entryOf = (s) => journal.find((e) => e.studentId === s.id && e.date === date);
  const teacherName = (id) => teachers.find((t) => t.id === id)?.name ?? "—";

  // Ekran darhol yangilanadi, Supabase'ga orqa fonda yoziladi
  const update = (s, patch) => saveJournal(s.id, date, patch);

  // Davomat tugmasi: "Bor" — darhol; "Yo'q" — avval sabab so'raladi; belgilangan tugma qayta bosilsa — belgi olinadi
  const onAttendance = (s, key, on) => {
    if (on) return update(s, { attendance: null });
    if (key === "absent") return setReasonFor({ student: s, text: entryOf(s)?.reason ?? "" });
    update(s, { attendance: key });
  };

  // Belgilanmagan hammaga "Bor" — bitta so'rov bilan
  const markAllPresent = () => {
    const ids = list.filter((s) => !entryOf(s)?.attendance).map((s) => s.id);
    if (ids.length) saveJournalMany(ids, date, { attendance: "present" });
  };

  const entries = list.map(entryOf).filter(Boolean);
  const absent = entries.filter((e) => e.attendance === "absent").length;
  const marked = entries.filter((e) => e.attendance).length;
  const quarter = quarterOf(date);

  return (
    <>
      <PageHead eyebrow={quarter ? `${quarter}-chorak` : "Ta'til davri"} title="Jurnal" />

      <div className="stats">
        <StatCard label="Bor" value={marked - absent}>
          <span>{list.length} ta o'quvchidan</span>
        </StatCard>
        <StatCard label="Yo'q" value={absent}>
          <span>tanlangan kunda</span>
        </StatCard>
        <StatCard label="Belgilanmagan" value={list.length - marked}>
          <span>davomat qo'yilmagan</span>
        </StatCard>
      </div>

      <section className="card">
        <div className="toolbar">
          <input type="date" className="chip" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Sana" />
          <select className="chip" value={course} onChange={(e) => setCourse(e.target.value)} aria-label="Kurs">
            <option value="">Barcha kurslar</option>
            {courses.map((c) => (
              <option key={c.key} value={c.key}>{c.title}</option>
            ))}
          </select>
          <div className="search">
            <Icon.Search />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="O'quvchi ismi" />
          </div>
          <div className="spacer" />
          <button className="btn btn-ghost btn-sm" onClick={markAllPresent} disabled={!list.length}>
            Hammasi bor
          </button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>O'quvchi</th>
                <th>Kurs</th>
                <th>Ustoz</th>
                <th>Davomat</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 && (
                <tr>
                  <td colSpan={4} className="empty">
                    Kursda o'quvchilar yo'q — o'quvchiga ustozi bor fanni tanlang
                  </td>
                </tr>
              )}
              {list.map((s) => {
                const e = entryOf(s);
                // Avvalgi "late" (kechikdi) yozuvlari "Bor" deb ko'rsatiladi
                const att = e?.attendance ? (e.attendance === "absent" ? "absent" : "present") : null;
                return (
                  <tr key={s.id}>
                    <td><Person name={s.name} id={s.id + 2} /></td>
                    <td>{s.subject}</td>
                    <td>{teacherName(s.teacherId)}</td>
                    <td>
                      <span className="att" role="group" aria-label={`${s.name} davomati`}>
                        {Object.entries(ATTENDANCE).map(([key, label]) => {
                          const on = att === key;
                          return (
                            <button
                              key={key}
                              className={`${key} ${on ? "on" : ""}`}
                              aria-pressed={on}
                              onClick={() => onAttendance(s, key, on)}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </span>
                      {att === "absent" && (
                        <button
                          className="reason-link"
                          title="Sababni tahrirlash"
                          onClick={() => setReasonFor({ student: s, text: e?.reason ?? "" })}
                        >
                          {e?.reason ? `Sabab: ${e.reason}` : "Sabab yozilmagan"} ✎
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="table-foot">
          <span>{list.length} ta o'quvchi · {date}</span>
          <span>O'zgarishlar avtomatik saqlanadi</span>
        </div>
      </section>

      {/* "Yo'q" belgilanganda sabab so'raladi ("Bor" uchun so'ralmaydi) */}
      {reasonFor && (
        <FormModal
          title={`${reasonFor.student.name} nima sababdan yo'q?`}
          submitLabel="Saqlash"
          onClose={() => setReasonFor(null)}
          onSubmit={() => {
            if (!reasonFor.text.trim()) return false; // faqat bo'sh joy — sabab emas, oyna ochiq qoladi
            update(reasonFor.student, { attendance: "absent", reason: reasonFor.text.trim() });
            return true; // ekran darhol yangilanadi, oyna yopiladi
          }}
        >
          <label>
            Sabab
            <input
              required
              autoFocus
              maxLength={200}
              value={reasonFor.text}
              onChange={(ev) => setReasonFor((r) => ({ ...r, text: ev.target.value }))}
              placeholder="Masalan: kasal, oilaviy sabab, sababsiz"
            />
          </label>
        </FormModal>
      )}
    </>
  );
}
