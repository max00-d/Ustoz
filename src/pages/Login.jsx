import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "../components/Icons.jsx";
import { PASSWORD_LENGTH } from "../lib/supabase.js";

const EMPTY = { email: "", password: "", remember: true };

// Foydalanuvchi faqat nomni yozadi ("ali.valiyev") — "@gmail.com" avtomatik qo'shiladi.
// To'liq email yozilsa ("ali@mail.ru"), o'zgarishsiz ishlatiladi.
const EMAIL_DOMAIN = "@gmail.com";
const toFullEmail = (v) => (v.includes("@") ? v.trim() : v.trim() + EMAIL_DOMAIN);
const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// Ro'yxatdan o'tish: email + istalgan parol. Kirish: o'sha email va o'sha parol bilan.
export default function Login() {
  const { user, authReady, login, register } = useApp();
  const location = useLocation();
  const [mode, setMode] = useState("login"); // "login" yoki "register"
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState(null); // { type: "error" | "info", text }
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!authReady) return <div className="page-loading">Yuklanmoqda…</div>;
  // Tizimga kirgandan keyin oldingi sahifaga (yoki Dashboard'ga) qaytish
  if (user) return <Navigate to={location.state?.from?.pathname || "/"} replace />;

  const isLogin = mode === "login";

  const set = (k) => (e) => {
    const { type, checked, value } = e.target;
    setForm((f) => ({ ...f, [k]: type === "checkbox" ? checked : value }));
    setMessage(null);
  };

  const switchMode = () => {
    setMode(isLogin ? "register" : "login");
    setForm((f) => ({ ...f, password: "" }));
    setMessage(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const email = toFullEmail(form.email);
    if (!isValidEmail(email)) return setMessage({ type: "error", text: "Email noto'g'ri yozilgan" });
    setMessage(null);
    setBusy(true);
    const { error, info } = await (isLogin ? login : register)(email, form.password, form.remember);
    setBusy(false);
    if (error || info) setMessage({ type: error ? "error" : "info", text: error || info });
  };

  return (
    <div className="auth">
      {/* Chap panel: brend va imkoniyatlar (telefonda yashiriladi) */}
      <aside className="auth-hero" aria-hidden="true">
        <div className="auth-hero-brand">
          <span className="brand-edu">Edu</span>
          <span className="brand-grow">Grow</span>
        </div>
        <div>
          <h2>Ta'lim markazingizni bitta joyda boshqaring</h2>
          <ul className="auth-features">
            <li><Icon.Cap /> Ustozlar va o'quvchilar</li>
            <li><Icon.Check /> Kunlik jurnal va davomat</li>
          </ul>
        </div>
        <small>© {new Date().getFullYear()} EduGrow</small>
      </aside>

      <div className="auth-card">
        <div className="brand auth-brand">
          <span className="brand-edu">Edu</span>
          <span className="brand-grow">Grow</span>
        </div>

        {/* Kirish / Ro'yxatdan o'tish almashtirgichi */}
        <div className="auth-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={isLogin} className={isLogin ? "on" : ""} onClick={() => !isLogin && switchMode()}>
            Kirish
          </button>
          <button type="button" role="tab" aria-selected={!isLogin} className={!isLogin ? "on" : ""} onClick={() => isLogin && switchMode()}>
            Ro'yxatdan o'tish
          </button>
        </div>

        <h1 className="auth-title">{isLogin ? "Xush kelibsiz!" : "Hisob yaratish"}</h1>
        <p className="auth-sub">
          {isLogin ? "Davom etish uchun email va parolingizni kiriting." : "Email va 8 belgili parol bilan ro'yxatdan o'ting."}
        </p>

        <form className="auth-form" onSubmit={onSubmit}>
          <label className="auth-field">
            <Icon.Mail />
            <input
              required
              autoFocus
              type="text"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              aria-label="Email"
              placeholder="Email (masalan: ali.valiyev)"
              value={form.email}
              onChange={set("email")}
            />
            {/* "@" yozilmagan bo'lsa — qo'shiladigan qism ko'rsatib turiladi */}
            {!form.email.includes("@") && <span className="auth-suffix">{EMAIL_DOMAIN}</span>}
          </label>

          <label className="auth-field">
            <Icon.Key />
            <input
              required
              type={showPassword ? "text" : "password"}
              autoComplete={isLogin ? "current-password" : "new-password"}
              aria-label="Parol"
              maxLength={isLogin ? undefined : PASSWORD_LENGTH}
              placeholder={isLogin ? "Parol" : `Parol (${PASSWORD_LENGTH} ta belgi)`}
              value={form.password}
              onChange={set("password")}
            />
            <button
              type="button"
              className="auth-eye"
              onClick={() => setShowPassword((v) => !v)}
              onMouseDown={(e) => e.preventDefault()} // bosilganda fokus parol maydonida qoladi
              aria-label={showPassword ? "Parolni yashirish" : "Parolni ko'rsatish"}
              title={showPassword ? "Parolni yashirish" : "Parolni ko'rsatish"}
              aria-pressed={showPassword}
            >
              {showPassword ? <Icon.EyeOff /> : <Icon.Eye />}
            </button>
          </label>

          <div className="auth-row">
            <label className="auth-check">
              <input type="checkbox" checked={form.remember} onChange={set("remember")} />
              Eslab qolish
            </label>
          </div>

          {message && (
            <p className={`auth-msg ${message.type}`} role={message.type === "error" ? "alert" : "status"}>
              {message.text}
            </p>
          )}

          <button type="submit" className="auth-btn" disabled={busy}>
            {busy ? "Kutilmoqda…" : isLogin ? "Kirish" : "Ro'yxatdan o'tish"}
            {!busy && <Icon.Arrow />}
          </button>
        </form>
      </div>
    </div>
  );
}
