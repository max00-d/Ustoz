import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "../components/Icons.jsx";
import { PageHead, StatCard } from "../components/UI.jsx";
import { exportTeachersCSV } from "../utils.js";

const RECENT_DAYS = 30;

export default function Dashboard() {
  const { teachers, students, courseList, openModal, openStudentModal, toast } = useApp();
  const navigate = useNavigate();

  const newTeachers = teachers.filter(
    (t) => t.createdAt && Date.now() - Date.parse(t.createdAt) <= RECENT_DAYS * 864e5
  ).length;
  const withoutTeacher = students.filter((s) => !teachers.some((t) => t.id === s.teacherId)).length;

  const quickActions = [
    { label: "Ustoz qo'shish", icon: Icon.UserSearch, cls: "navy", onClick: () => openModal() },
    { label: "O'quvchi qo'shish", icon: Icon.UserPlus, cls: "yellow", onClick: () => openStudentModal() },
    { label: "Kurslar", icon: Icon.Book, cls: "sky", onClick: () => navigate("/courses") },
    {
      label: "Ma'lumotlarni eksport qilish",
      icon: Icon.Export,
      cls: "gray",
      onClick: () => {
        exportTeachersCSV(teachers);
        toast("CSV fayl yuklab olindi");
      },
    },
  ];

  return (
    <>
      <PageHead eyebrow="Kuz semestri 2026" title="Dashboard" />

      <h2 className="section-title">Tezkor amallar</h2>
      <div className="quick-actions">
        {quickActions.map(({ label, icon: I, cls, onClick }) => (
          <button key={label} className="qa" onClick={onClick}>
            <span className={`qa-icon ${cls}`}><I /></span>
            {label}
          </button>
        ))}
      </div>

      <div className="stats">
        <StatCard label="Jami ustozlar" value={teachers.length}>
          <span>ro'yxatdagi ustozlar</span>
        </StatCard>
        <StatCard label="Jami o'quvchilar" value={students.length}>
          <span>{withoutTeacher ? `${withoutTeacher} tasiga ustoz biriktirilmagan` : "hammasiga ustoz biriktirilgan"}</span>
        </StatCard>
        <StatCard label="Kurslar" value={courseList.length}>
          <span>ustozlar fanlari bo'yicha</span>
        </StatCard>
        <StatCard label="Yangi ustozlar" value={newTeachers}>
          <span>so'nggi {RECENT_DAYS} kunda qo'shilgan</span>
        </StatCard>
      </div>

      <section className="card">
        <div className="card-head card-pad" style={{ paddingBottom: 0 }}>
          <h3 className="card-title">Kurslar bo'yicha</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kurs (fan)</th>
                <th>Ustozlar</th>
                <th className="num">O'quvchilar</th>
              </tr>
            </thead>
            <tbody>
              {courseList.length === 0 && (
                <tr>
                  <td colSpan={3} className="empty">Hozircha kurslar yo'q — ustoz qo'shsangiz, uning fani shu yerda chiqadi</td>
                </tr>
              )}
              {courseList.map((c) => (
                <tr key={c.key} onClick={() => navigate("/courses")}>
                  <td><b>{c.title}</b></td>
                  <td>{c.teachers.length ? c.teachers.map((t) => t.name).join(", ") : "—"}</td>
                  <td className="num">{c.students}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
