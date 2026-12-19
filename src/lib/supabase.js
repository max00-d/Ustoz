import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error(
    "Supabase sozlanmagan: .env faylida VITE_SUPABASE_URL va VITE_SUPABASE_PUBLISHABLE_KEY bo'lishi kerak. " +
      "Faylni o'zgartirgandan keyin `npm run dev` ni qayta ishga tushiring."
  );
}

// "Eslab qolish": belgilansa sessiya localStorage'da (brauzer yopilsa ham qoladi),
// aks holda sessionStorage'da (brauzer yopilganda o'chadi) saqlanadi.
// Tanlov kirishdan oldin o'rnatiladi; sahifa qayta yuklangach sessiya qayerda bo'lsa, o'sha yerda yangilanadi.
let remember = null;
export const setRememberSession = (value) => {
  remember = value;
};

const storage = {
  getItem: (k) => sessionStorage.getItem(k) ?? localStorage.getItem(k),
  setItem: (k, v) => {
    const useSession = remember === null ? sessionStorage.getItem(k) !== null : !remember;
    (useSession ? sessionStorage : localStorage).setItem(k, v);
    (useSession ? localStorage : sessionStorage).removeItem(k);
  },
  removeItem: (k) => {
    localStorage.removeItem(k);
    sessionStorage.removeItem(k);
  },
};

export const supabase = createClient(url, key, { auth: { storage } });

// Ro'yxatdan o'tishda parol aniq shu uzunlikda bo'lishi shart.
export const PASSWORD_LENGTH = 8;

// Avvalgi versiyalarda qisqa parollar (masalan, "1") Supabase'ga "::edugrow" qo'shimchasi bilan saqlangan
// (Supabase kamida 6 belgi talab qiladi). O'sha hisoblar kira olishi uchun kirishda bu qoida saqlanadi.
// Yangi parollar 8 belgili bo'lgani uchun ular o'zgarmasdan yuboriladi.
const SHORT_PASSWORD_SUFFIX = "::edugrow";
export const toSupabasePassword = (password) =>
  password.length >= 6 ? password : password + SHORT_PASSWORD_SUFFIX;

// Avvalgi versiya parollarni brauzerda saqlardi — xavfsizlik uchun ular o'chiriladi.
try {
  localStorage.removeItem("edugrow_saved_passwords");
} catch {
  /* e'tiborsiz */
}

// Supabase Auth xatolarini o'zbekchaga o'girish
const ERRORS = {
  invalid_credentials: "Email yoki parol noto'g'ri",
  user_already_exists: "Bu email allaqachon ro'yxatdan o'tgan. \"Kirish\" orqali kiring",
  email_exists: "Bu email allaqachon ro'yxatdan o'tgan. \"Kirish\" orqali kiring",
  email_not_confirmed: "Email hali tasdiqlanmagan",
  email_address_invalid: "Bu email manzilni ishlatib bo'lmaydi",
  signup_disabled: "Ro'yxatdan o'tish Supabase sozlamalarida o'chirilgan",
  over_request_rate_limit: "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring",
  over_email_send_rate_limit: "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring",
};

// Ma'lumotlar bazasi (jadvallar) xatolarini o'zbekchaga o'girish
export function dbErrorText(error) {
  const msg = error?.message ?? "";
  // PGRST205/42P01 — jadval yo'q; PGRST204/42703 — ustun yo'q; 23502 — eski majburiy ustun (SQL yangilanmagan)
  if (["PGRST205", "42P01", "PGRST204", "42703", "23502"].includes(error?.code))
    return "Supabase'dagi jadvallar yangilanmagan: supabase/schema.sql faylidagi SQL kodni Supabase → SQL Editor'da ishga tushiring, keyin sahifani yangilang.";
  if (error?.code === "42501" || /row-level security|permission denied/i.test(msg))
    return "Supabase ruxsat bermadi (RLS): supabase/schema.sql dagi SQL kod to'liq ishga tushirilganini tekshiring.";
  if (/failed to fetch|fetch failed|network/i.test(msg)) return "Serverga ulanib bo'lmadi. Internet aloqasini tekshiring";
  return msg || "Ma'lumotlar bazasida xatolik yuz berdi";
}

export function authErrorText(error) {
  const msg = error?.message ?? "";
  if (error?.code === "weak_password" || /password should/i.test(msg)) {
    const min = msg.match(/at least (\d+) characters/i)?.[1];
    return min ? `Parol kamida ${min} ta belgidan iborat bo'lishi kerak` : "Parol Supabase talablariga javob bermaydi";
  }
  if (ERRORS[error?.code]) return ERRORS[error.code];
  if (/invalid login credentials/i.test(msg)) return ERRORS.invalid_credentials;
  if (/already registered/i.test(msg)) return ERRORS.user_already_exists;
  if (/failed to fetch|fetch failed|network/i.test(msg)) return "Serverga ulanib bo'lmadi. Internet aloqasini tekshiring";
  return msg || "Noma'lum xatolik yuz berdi";
}
