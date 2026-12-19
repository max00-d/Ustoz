import { useMemo } from "react";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "../components/Icons.jsx";
import { PageHead, Person } from "../components/UI.jsx";

export default function Students() {
  const { students, teachers, openStudentModal, deleteStudent, searchQuery, setSearchQuery } = useApp();
  const teacherName = (id) => teachers.find((t) => t.id === id)?.name ?? "";

  const list = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    const nameOf = (id) => teachers.find((t) => t.id === id)?.name ?? "";
    return students.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.subject.toLowerCase().includes(q) ||
        nameOf(s.teacherId).toLowerCase().includes(q) ||
        (digits && s.phone.replace(/\D/g, "").includes(digits))
    );
  }, [students, teachers, searchQuery]);

  return (
    <>
      <PageHead eyebrow="Kuz semestri 2026" title="O'quvchilar">
        <button className="btn btn-primary" onClick={() => openStudentModal()}>
          <Icon.Plus />
          O'quvchi qo'shish
        </button>
      </PageHead>
      <section className="card">
        <div className="toolbar">
          <div className="search">
            <Icon.Search />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ism, fan, ustoz yoki telefon bo'yicha qidirish"
            />
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>O'quvchi</th>
                <th>Fan</th>
                <th>Ustoz</th>
                <th>Telefon raqami</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty">Hech narsa topilmadi</td>
                </tr>
              )}
              {list.map((s) => (
                <tr key={s.id} onClick={() => openStudentModal(s)}>
                  <td><Person name={s.name} id={s.id + 2} /></td>
                  <td>{s.subject || "—"}</td>
                  <td>{teacherName(s.teacherId) || "—"}</td>
                  <td>{s.phone || "—"}</td>
                  <td className="num">
                    <span className="row-actions" onClick={(e) => e.stopPropagation()}>
                      <button className="icon-btn" title="Tahrirlash" onClick={() => openStudentModal(s)}>
                        <Icon.Edit />
                      </button>
                      <button className="icon-btn" title="O'chirish" onClick={() => deleteStudent(s.id)}>
                        <Icon.Trash />
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-foot">
          <span>{list.length} ta o'quvchi</span>
        </div>
      </section>
    </>
  );
}
