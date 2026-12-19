import { useApp } from "../context/AppContext.jsx";
import { Icon } from "./Icons.jsx";
import { Avatar } from "./UI.jsx";

export default function TeacherDrawer() {
  const { teachers, drawerId, closeDrawer, openModal, deleteTeacher } = useApp();
  const t = teachers.find((x) => x.id === drawerId);
  if (!t) return null;

  return (
    <div className="drawer-backdrop open" onClick={(e) => e.target === e.currentTarget && closeDrawer()}>
      <aside className="drawer">
        <div className="drawer-head">
          <span className="muted">Ustoz ma'lumotlari</span>
          <button className="icon-btn" onClick={closeDrawer} aria-label="Yopish">
            <Icon.Close />
          </button>
        </div>

        <div className="profile">
          <Avatar name={t.name} id={t.id} size="avatar-xl" />
          <div>
            <h3>{t.name}</h3>
            <div className="muted">{t.subject}</div>
          </div>
        </div>

        <div className="kv">
          <div>
            <small>Yoshi</small>
            <b>{t.age || "—"}</b>
          </div>
          <div>
            <small>Telefon raqami</small>
            {t.phone ? (
              <a className="link" href={`tel:${t.phone.replace(/[^\d+]/g, "")}`}>{t.phone}</a>
            ) : (
              <b>—</b>
            )}
          </div>
        </div>

        <div className="drawer-actions">
          <button className="btn btn-ghost" onClick={() => openModal(t)}>
            <Icon.Edit />
            Tahrirlash
          </button>
          <button className="btn btn-danger" onClick={() => deleteTeacher(t.id)}>
            <Icon.Trash />
            O'chirish
          </button>
        </div>
      </aside>
    </div>
  );
}
