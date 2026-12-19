import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useApp } from "./context/AppContext.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Teachers from "./pages/Teachers.jsx";
import Students from "./pages/Students.jsx";
import Courses from "./pages/Courses.jsx";
import Settings from "./pages/Settings.jsx";
import Journal from "./pages/Journal.jsx";

// Tizimga kirmagan foydalanuvchini login sahifasiga yuborish (kirgach shu sahifaga qaytadi)
function RequireAuth({ children }) {
  const { user, authReady, dataReady } = useApp();
  const location = useLocation();
  // Sessiya va (kirgan bo'lsa) Supabase'dagi ma'lumotlar yuklanguncha kutish
  if (!authReady || (user && !dataReady)) return <div className="page-loading">Yuklanmoqda…</div>;
  return user ? children : <Navigate to="/login" replace state={{ from: location }} />;
}

// Chiqish paytidagi yuklanish oynasi (sahifalar ustida, sahifa almashsa ham uzilmaydi)
function LogoutOverlay() {
  const { loggingOut } = useApp();
  if (!loggingOut) return null;
  return (
    <div className="logout-overlay" role="status" aria-live="polite">
      <div className="spinner" />
      <span>Chiqilmoqda…</span>
    </div>
  );
}

export default function App() {
  return (
    <>
      <LogoutOverlay />
      <AppRoutes />
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="teachers" element={<Teachers />} />
        <Route path="students" element={<Students />} />
        <Route path="courses" element={<Courses />} />
        <Route path="journal" element={<Journal />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
