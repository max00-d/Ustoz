import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { useApp } from "../context/AppContext.jsx";
import TeacherModal from "./TeacherModal.jsx";
import TeacherDrawer from "./TeacherDrawer.jsx";
import StudentModal from "./StudentModal.jsx";
import { initials } from "../utils.js";

const NAV = [
  { to: "/", label: "Dashboard", icon: Icon.Home, end: true },
  { to: "/teachers", label: "Ustozlar", icon: Icon.Cap },
  { to: "/students", label: "O'quvchilar", icon: Icon.User },
  { to: "/courses", label: "Kurslar", icon: Icon.Book },
  { to: "/journal", label: "Jurnal", icon: Icon.Check },
];

const linkClass = ({ isActive }) => `nav-link${isActive ? " active" : ""}`;

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { user, logout, loggingOut, dataError, toastMsg, setSearchQuery, closeModal, closeDrawer, closeStudentModal } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  // Sahifa o'zgarganda menyuni yopish va tepaga qaytish
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        closeModal();
        closeDrawer();
        closeStudentModal();
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [closeModal, closeDrawer, closeStudentModal]);

  const onSearch = (e) => {
    if (e.key !== "Enter") return;
    setSearchQuery(search);
    navigate("/teachers");
  };

  return (
    <div className="app">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-edu">Edu</span>
          <span className="brand-grow">Grow</span>
        </div>
        <nav className="nav">
          {NAV.map(({ to, label, icon: I, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              <I />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="nav-bottom">
          <NavLink to="/settings" className={linkClass}>
            <Icon.Settings />
            <span>Sozlamalar</span>
          </NavLink>
          <button className="nav-link logout" onClick={logout} disabled={loggingOut}>
            <Icon.Logout />
            <span>{loggingOut ? "Chiqilmoqda…" : "Chiqish"}</span>
          </button>
        </div>
      </aside>
      <div className={`overlay ${menuOpen ? "open" : ""}`} onClick={() => setMenuOpen(false)} />

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label="Menyu">
            <Icon.Menu />
          </button>
          <div className="search">
            <Icon.Search />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={onSearch}
              placeholder="Ustoz, o'quvchi yoki hisobot qidirish..."
            />
          </div>
          <div className="user">
            <div className="user-info">
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>
            <div className="avatar avatar-lg" style={{ background: "#23336b" }}>{initials(user.name)}</div>
          </div>
        </header>

        <main className="content">
          {dataError && (
            <div className="db-banner" role="alert">
              {dataError}
            </div>
          )}
          <Outlet />
        </main>
      </div>

      <TeacherModal />
      <TeacherDrawer />
      <StudentModal />
      <div className={`toast ${toastMsg ? "show" : ""}`}>{toastMsg}</div>
    </div>
  );
}
