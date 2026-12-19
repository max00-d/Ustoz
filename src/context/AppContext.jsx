import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_STUDENTS, DEFAULT_TEACHERS } from "../data.js";
import {
  authErrorText,
  dbErrorText,
  PASSWORD_LENGTH,
  setRememberSession,
  supabase,
  toSupabasePassword,
} from "../lib/supabase.js";

const AppContext = createContext(null);

/* ---------- Supabase jadval qatorlari <-> ilovadagi obyektlar (jadvallar: supabase/schema.sql) ---------- */

const fromTeacherRow = (r) => ({
  id: r.id,
  name: r.name,
  subject: r.subject,
  age: r.age ?? "",
  phone: r.phone ?? "",
  createdAt: r.created_at,
});
const toTeacherRow = (t) => ({
  name: t.name ?? "",
  subject: t.subject ?? "",
  age: t.age === "" || t.age == null ? null : Number(t.age),
  phone: t.phone || null,
});
// Ko'chirilgan ustozlarning qo'shilgan sanasi saqlansin ("Yangi ustozlar" kartochkasi uchun)
const toTeacherRowWithDate = (t) => (t.createdAt ? { ...toTeacherRow(t), created_at: t.createdAt } : toTeacherRow(t));

// O'quvchi: ism, fan, ustoz (teacher_id), telefon. (Eski group_name/course ustunlari bazada qoladi, ishlatilmaydi.)
const fromStudentRow = (r) => ({
  id: r.id,
  name: r.name,
  subject: r.subject ?? r.course ?? "",
  teacherId: r.teacher_id ?? null,
  phone: r.phone ?? "",
});
const toStudentRow = (s) => ({
  name: s.name ?? "",
  subject: s.subject ?? s.course ?? "",
  teacher_id: s.teacherId ?? null,
  phone: s.phone || null,
});

const fromCourseRow = (r) => ({ id: r.id, title: r.title, teacher: r.teacher ?? "", tag: r.tag ?? "", lessons: r.lessons ?? 0 });
const toCourseRow = (c) => ({
  title: c.title ?? "",
  teacher: c.teacher || null,
  tag: c.tag || null,
  lessons: Number(c.lessons) || 0,
});

// Jurnal yozuvi: o'quvchi + sana -> baho (1–10) va/yoki davomat (present / late / absent)
const fromJournalRow = (r) => ({
  id: r.id,
  studentId: r.student_id,
  date: r.on_date,
  grade: r.grade ?? null,
  attendance: r.attendance ?? null,
  reason: r.reason ?? null, // "Yo'q" bo'lganda sababi
});

// Eng yangisi birinchi
const newestFirst = (rows) =>
  [...rows].sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? "") || b.id - a.id);

const selectAll = (table) =>
  supabase.from(table).select("*").order("created_at", { ascending: false }).order("id", { ascending: false });

/* ---------- Avvalgi versiyalardan qolgan narsalar ---------- */
const LOCAL_TEACHERS_KEY = "edugrow_teachers";
const LOCAL_STUDENTS_KEY = "edugrow_students";

function loadLocal(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

// Eski formatdagi (holat, reyting, email...) ustozlarni yangi formatga (ism, fan, yosh, telefon) o'tkazish
function migrateTeachers(list) {
  const defaults = new Map(DEFAULT_TEACHERS.map((t) => [t.name, t]));
  return list.map((t) => {
    const d = defaults.get(t.name);
    const next = "phone" in t ? t : { name: t.name, subject: t.subject, age: d?.age ?? "", phone: d?.phone ?? "" };
    return next.createdAt || !d ? next : { ...next, createdAt: d.createdAt };
  });
}

// Namuna (demo) ustoz va o'quvchilar — ro'yxatda bo'lmasligi kerak
const isDemoTeacher = (t) => DEFAULT_TEACHERS.some((d) => d.name === t.name && d.subject === t.subject);
const isDemoStudent = (s) => DEFAULT_STUDENTS.some((d) => d.name === s.name && (d.group === s.group || d.group === s.group_name));

// Avval Supabase'ga tushib qolgan namuna yozuvlarni bir marta o'chirish (har bir hisob uchun bir marta)
async function removeDemoRows(userId, teacherRows, studentRows) {
  const flag = `edugrow_demo_cleaned:${userId}`;
  try {
    if (localStorage.getItem(flag)) return { teacherRows, studentRows };
  } catch {
    return { teacherRows, studentRows };
  }
  const demoTeacherIds = teacherRows.filter(isDemoTeacher).map((r) => r.id);
  const demoStudentIds = studentRows.filter(isDemoStudent).map((r) => r.id);
  const [t, s] = await Promise.all([
    demoTeacherIds.length ? supabase.from("teachers").delete().in("id", demoTeacherIds) : { error: null },
    demoStudentIds.length ? supabase.from("students").delete().in("id", demoStudentIds) : { error: null },
  ]);
  if (t.error || s.error) return { teacherRows, studentRows }; // keyingi safar qayta urinib ko'riladi
  try {
    localStorage.setItem(flag, "1");
  } catch {
    /* e'tiborsiz */
  }
  return {
    teacherRows: teacherRows.filter((r) => !demoTeacherIds.includes(r.id)),
    studentRows: studentRows.filter((r) => !demoStudentIds.includes(r.id)),
  };
}

// Barcha ma'lumotlarni Supabase'dan yuklash.
// - Ustoz va o'quvchi jadvallari bo'sh bo'lsa, shu brauzerda avval qo'shilganlari (namunalarsiz) ko'chiriladi.
// - Kurslar jadvali hali yaratilmagan bo'lsa, qolganlari baribir ko'rsatiladi (warning bilan).
async function loadData(userId) {
  const [t, s, c, j] = await Promise.all([
    selectAll("teachers"),
    selectAll("students"),
    selectAll("courses"),
    selectAll("journal"),
  ]);
  if (t.error || s.error) return { error: dbErrorText(t.error || s.error) };
  let teacherRows = t.data;
  let studentRows = s.data;
  let imported = false;

  const rawTeachers = loadLocal(LOCAL_TEACHERS_KEY);
  const rawStudents = loadLocal(LOCAL_STUDENTS_KEY);
  if (!teacherRows.length && !studentRows.length && (rawTeachers.length || rawStudents.length)) {
    const localTeachers = migrateTeachers(rawTeachers).filter((x) => !isDemoTeacher(x));
    const localStudents = rawStudents.filter((x) => !isDemoStudent(x));
    if (localTeachers.length || localStudents.length) {
      const empty = { data: [], error: null };
      const [ti, si] = await Promise.all([
        localTeachers.length ? supabase.from("teachers").insert(localTeachers.map(toTeacherRowWithDate)).select() : empty,
        localStudents.length ? supabase.from("students").insert(localStudents.map(toStudentRow)).select() : empty,
      ]);
      if (ti.error || si.error) return { error: dbErrorText(ti.error || si.error) };
      teacherRows = newestFirst(ti.data);
      studentRows = newestFirst(si.data);
      imported = true;
    }
    try {
      localStorage.removeItem(LOCAL_TEACHERS_KEY);
      localStorage.removeItem(LOCAL_STUDENTS_KEY);
    } catch {
      /* e'tiborsiz */
    }
  }

  ({ teacherRows, studentRows } = await removeDemoRows(userId, teacherRows, studentRows));

  return {
    teachers: teacherRows.map(fromTeacherRow),
    students: studentRows.map(fromStudentRow),
    courses: (c.data ?? []).map(fromCourseRow),
    journal: (j.data ?? []).map(fromJournalRow),
    warning: c.error || j.error ? dbErrorText(c.error || j.error) : null,
    imported,
  };
}

/* ---------- Kesh (tezlik uchun) ---------- */
const CACHE_VERSION = 1;
const cacheKey = (userId) => `edugrow_cache:${userId}`;

function readCache(userId) {
  try {
    const c = JSON.parse(localStorage.getItem(cacheKey(userId)));
    return c?.v === CACHE_VERSION ? c.data : null;
  } catch {
    return null;
  }
}

function writeCache(userId, data) {
  try {
    if (data) localStorage.setItem(cacheKey(userId), JSON.stringify({ v: CACHE_VERSION, data }));
    else localStorage.removeItem(cacheKey(userId));
  } catch {
    /* joy tugagan yoki localStorage yo'q — kesh shart emas */
  }
}

export function AppProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [journal, setJournal] = useState([]);
  const [dataReady, setDataReady] = useState(false);
  const [dataError, setDataError] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const [modal, setModal] = useState({ open: false, teacher: null });
  const [studentModal, setStudentModal] = useState({ open: false, student: null });
  const [drawerId, setDrawerId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const toastTimer = useRef();

  const toast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 2600);
  }, []);

  /* ---------- Kirish va ro'yxatdan o'tish (Supabase Auth) ---------- */

  // Sessiyani kuzatish: sahifa ochilganda (INITIAL_SESSION), kirish/chiqishda va token yangilanganda
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setAuthReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const user = session && {
    email: session.user.email,
    name: session.user.user_metadata?.name || session.user.email.split("@")[0],
  };
  const userId = session?.user?.id;

  // Natija: {} — muvaffaqiyatli, { error } — xato matni, { info } — qo'shimcha xabar.
  // Kirish: ro'yxatdan o'tishda qo'yilgan email va parol bilan.
  const login = async (email, password, remember) => {
    setRememberSession(remember);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: toSupabasePassword(password),
    });
    return error ? { error: authErrorText(error) } : {};
  };

  // Ro'yxatdan o'tish: parol aniq PASSWORD_LENGTH ta belgi bo'lishi shart
  const register = async (email, password, remember) => {
    if (password.length !== PASSWORD_LENGTH) {
      return { error: `Parol aniq ${PASSWORD_LENGTH} ta belgidan iborat bo'lishi kerak` };
    }
    setRememberSession(remember);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: toSupabasePassword(password),
    });
    if (error) return { error: authErrorText(error) };
    // Supabase'da "Confirm email" yoqilgan bo'lsa sessiya qaytmaydi (hozir loyihada o'chirilgan)
    if (!data.session) {
      return { info: "Hisob yaratildi, lekin Supabase'da email tasdiqlash yoqilgan: emailingizdagi havolani bosing." };
    }
    toast("Ro'yxatdan o'tdingiz");
    return {};
  };

  // Chiqish: yuklanish oynasi ko'rsatiladi (tarmoq sekin bo'lsa ham foydalanuvchi kutayotganini biladi)
  const [loggingOut, setLoggingOut] = useState(false);
  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    if (userId) writeCache(userId, null); // umumiy kompyuterda ma'lumot qolmasin
    const minDelay = new Promise((r) => setTimeout(r, 700)); // juda tez bo'lsa ham oyna lip etib yo'qolmasin
    try {
      await Promise.all([supabase.auth.signOut(), minDelay]);
    } finally {
      setLoggingOut(false);
    }
  };

  /* ---------- Ma'lumotlar (Supabase jadvallari) ---------- */

  // Tezlik uchun: oxirgi yuklangan ma'lumotlar brauzerda keshlanadi. Sahifa ochilganda kesh darhol
  // ko'rsatiladi, Supabase'dan yangi ma'lumot esa orqa fonda keladi (Supabase'gacha tarmoq sekin bo'lishi mumkin).
  const [synced, setSynced] = useState(false); // Supabase'dan yangi ma'lumot olindimi

  // Foydalanuvchi kirganda yuklash, chiqqanda tozalash
  useEffect(() => {
    if (!userId) {
      setTeachers([]);
      setStudents([]);
      setCourses([]);
      setJournal([]);
      setDataError(null);
      setDataReady(false);
      setSynced(false);
      return;
    }
    let cancelled = false;
    setSynced(false);
    const cached = readCache(userId);
    if (cached) {
      setTeachers(cached.teachers);
      setStudents(cached.students);
      setCourses(cached.courses);
      setJournal(cached.journal);
      setDataReady(true); // keshdan darhol ko'rsatish
    } else {
      setDataReady(false);
    }
    loadData(userId).then((res) => {
      if (cancelled) return;
      setDataError(res.error ?? res.warning ?? null);
      if (!res.error) {
        setTeachers(res.teachers);
        setStudents(res.students);
        setCourses(res.courses);
        setJournal(res.journal);
        setSynced(true);
        if (res.imported) toast("Brauzerdagi ma'lumotlar Supabase'ga ko'chirildi");
      }
      setDataReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [userId, toast]);

  // Supabase bilan sinxron bo'lgandan keyingi har bir o'zgarish keshga yoziladi
  useEffect(() => {
    if (userId && synced) writeCache(userId, { teachers, students, courses, journal });
  }, [userId, synced, teachers, students, courses, journal]);

  // Umumiy saqlash: yangi bo'lsa insert, aks holda update. Muvaffaqiyatli bo'lsa true qaytaradi.
  const saveRow = async (table, data, { toRow, fromRow, setList, created, updated = "O'zgarishlar saqlandi" }) => {
    const query = data.id
      ? supabase.from(table).update(toRow(data)).eq("id", data.id)
      : supabase.from(table).insert(toRow(data));
    const { data: row, error } = await query.select().single();
    if (error) {
      toast(dbErrorText(error));
      return false;
    }
    const saved = fromRow(row);
    setList((list) => (data.id ? list.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...list]));
    toast(data.id ? updated : created);
    return true;
  };

  // Umumiy o'chirish (tasdiq so'raladi). Muvaffaqiyatli bo'lsa true qaytaradi.
  const removeRow = async (table, id, label, setList, done) => {
    if (!window.confirm(`${label} o'chirilsinmi?`)) return false;
    const { data, error } = await supabase.from(table).delete().eq("id", id).select();
    if (error || !data.length) {
      toast(error ? dbErrorText(error) : "O'chirib bo'lmadi");
      return false;
    }
    setList((list) => list.filter((x) => x.id !== id));
    toast(done);
    return true;
  };

  // Kurslar ustozlarning fanlaridan avtomatik hosil bo'ladi: har bir fan — bitta kurs.
  // courses jadvalidagi qator (nomi fan bilan bir xil) faqat qo'shimcha ma'lumot beradi: yo'nalish, darslar soni.
  // Ustozi qolmagan, lekin jadvalda turgan kurslar ham ko'rsatiladi (o'chirish mumkin).
  const courseList = useMemo(() => {
    const norm = (s = "") => s.trim().toLowerCase();
    const map = new Map();
    const entry = (title) => {
      const key = norm(title);
      if (!map.has(key)) map.set(key, { key, title: title.trim(), teachers: [], students: 0, details: null });
      return map.get(key);
    };
    for (const t of teachers) if (norm(t.subject)) entry(t.subject).teachers.push(t);
    for (const c of courses) if (norm(c.title)) entry(c.title).details = c;
    for (const s of students) {
      const e = map.get(norm(s.subject));
      if (e) e.students += 1;
    }
    return [...map.values()].sort((a, b) => a.title.localeCompare(b.title));
  }, [teachers, students, courses]);

  const teacherOpts = { toRow: toTeacherRow, fromRow: fromTeacherRow, setList: setTeachers, created: "Taklif yuborildi" };
  const studentOpts = { toRow: toStudentRow, fromRow: fromStudentRow, setList: setStudents, created: "O'quvchi qo'shildi" };
  const courseOpts = { toRow: toCourseRow, fromRow: fromCourseRow, setList: setCourses, created: "Kurs qo'shildi" };

  const deleteTeacher = async (id) => {
    const t = teachers.find((x) => x.id === id);
    if (t && (await removeRow("teachers", id, t.name, setTeachers, "Ustoz o'chirildi"))) setDrawerId(null);
  };
  const deleteStudent = async (id) => {
    const s = students.find((x) => x.id === id);
    // Bazada o'quvchining baho va davomatlari ham o'chadi (on delete cascade) — ro'yxatdan ham olib tashlanadi
    if (s && (await removeRow("students", id, s.name, setStudents, "O'quvchi o'chirildi"))) {
      setJournal((list) => list.filter((e) => e.studentId !== id));
      journalRef.current = journalRef.current.filter((e) => e.studentId !== id);
    }
  };

  // Jurnal: bir o'quvchi uchun bir kunda bitta yozuv (baho va/yoki davomat).
  // Tezlik uchun ekran darhol yangilanadi, Supabase'ga esa orqa fonda yoziladi (xato bo'lsa — eski holat qaytadi).
  // Bitta o'quvchi+sana uchun so'rovlar navbat bilan ketadi, shuning uchun tez-tez bosish natijani buzmaydi.
  const journalRef = useRef(journal);
  journalRef.current = journal;
  const journalQueue = useRef(new Map());
  const sameEntry = (studentId, date) => (e) => e.studentId === studentId && e.date === date;

  // Ekrandagi ro'yxatni darhol o'zgartirish (ref ham shu zahoti yangilanadi — ketma-ket bosishlar uchun)
  const applyJournal = (changes) => {
    let list = journalRef.current;
    for (const { studentId, date, value } of changes) {
      list = list.filter((e) => !sameEntry(studentId, date)(e));
      if (value) list = [...list, value];
    }
    journalRef.current = list;
    setJournal(list);
  };

  // patch — { grade } yoki { attendance, reason }; baho ham davomat ham bo'shab qolsa, yozuv o'chiriladi.
  // Sabab faqat "Yo'q" (absent) uchun saqlanadi; boshqa holatda o'chiriladi.
  const saveJournal = (studentId, date, patch) => {
    const key = `${studentId}|${date}`;
    const current = journalRef.current.find(sameEntry(studentId, date)) ?? null;
    const next = {
      grade: current?.grade ?? null,
      attendance: current?.attendance ?? null,
      reason: current?.reason ?? null,
      ...patch,
    };
    if (next.attendance !== "absent") next.reason = null;
    const empty = next.grade == null && next.attendance == null;
    applyJournal([{ studentId, date, value: empty ? null : { id: current?.id ?? `tmp-${key}`, studentId, date, ...next } }]);

    const send = async () => {
      const { data, error } = empty
        ? await supabase.from("journal").delete().eq("student_id", studentId).eq("on_date", date)
        : await supabase
            .from("journal")
            .upsert(
              {
                student_id: studentId,
                on_date: date,
                grade: next.grade,
                attendance: next.attendance,
                // reason faqat kerak bo'lsa yuboriladi (sabab yozilgan yoki eskisini o'chirish kerak) —
                // shunda bazada reason ustuni hali bo'lmasa ham Bor/baho saqlanaveradi
                ...(next.reason != null || current?.reason != null ? { reason: next.reason } : {}),
              },
              { onConflict: "student_id,on_date" }
            )
            .select()
            .single();
      if (error) {
        toast(dbErrorText(error));
        applyJournal([{ studentId, date, value: current }]); // eski holatga qaytarish
        return false;
      }
      // Faqat shu so'rov oxirgisi bo'lsa — server qaytargan qatorni (haqiqiy id bilan) qo'yamiz
      if (!empty && journalQueue.current.get(key) === task) applyJournal([{ studentId, date, value: fromJournalRow(data) }]);
      return true;
    };
    const task = (journalQueue.current.get(key) ?? Promise.resolve()).then(send);
    journalQueue.current.set(key, task);
    return task;
  };

  // Bir nechta o'quvchiga bir xil o'zgarish (masalan "Hammasi bor") — bitta so'rov bilan
  const saveJournalMany = async (studentIds, date, patch) => {
    const prev = studentIds.map((id) => journalRef.current.find(sameEntry(id, date)) ?? null);
    const rows = studentIds.map((id, i) => {
      const r = {
        student_id: id,
        on_date: date,
        grade: prev[i]?.grade ?? null,
        attendance: prev[i]?.attendance ?? null,
        reason: prev[i]?.reason ?? null,
        ...patch,
      };
      if (r.attendance !== "absent") r.reason = null;
      return r;
    });
    applyJournal(
      rows.map((r, i) => ({
        studentId: r.student_id,
        date,
        value: {
          id: prev[i]?.id ?? `tmp-${r.student_id}|${date}`,
          studentId: r.student_id,
          date,
          grade: r.grade,
          attendance: r.attendance,
          reason: r.reason,
        },
      }))
    );
    // reason ustuni faqat kerak bo'lsa yuboriladi (bazada hali bo'lmasa ham "Hammasi bor" ishlasin)
    const needsReason = rows.some((r, i) => r.reason != null || prev[i]?.reason != null);
    const payload = needsReason ? rows : rows.map(({ reason, ...rest }) => rest); // eslint-disable-line no-unused-vars
    const { data, error } = await supabase.from("journal").upsert(payload, { onConflict: "student_id,on_date" }).select();
    if (error) {
      toast(dbErrorText(error));
      applyJournal(studentIds.map((id, i) => ({ studentId: id, date, value: prev[i] })));
      return false;
    }
    applyJournal(data.map((r) => ({ studentId: r.student_id, date, value: fromJournalRow(r) })));
    return true;
  };

  const value = {
    user,
    authReady,
    login,
    register,
    logout,
    loggingOut,
    dataReady,
    dataError,
    teachers,
    saveTeacher: (data) => saveRow("teachers", data, teacherOpts),
    deleteTeacher,
    students,
    saveStudent: (data) => saveRow("students", data, studentOpts),
    deleteStudent,
    courses,
    courseList,
    journal,
    saveJournal,
    saveJournalMany,
    saveCourse: (data) => saveRow("courses", data, courseOpts),
    deleteCourse: (c) => removeRow("courses", c.id, `"${c.title}" kursi`, setCourses, "Kurs o'chirildi"),
    toast,
    toastMsg,
    modal,
    openModal: (teacher = null) => setModal({ open: true, teacher }),
    closeModal: () => setModal({ open: false, teacher: null }),
    studentModal,
    openStudentModal: (student = null) => setStudentModal({ open: true, student }),
    closeStudentModal: () => setStudentModal({ open: false, student: null }),
    drawerId,
    openDrawer: setDrawerId,
    closeDrawer: () => setDrawerId(null),
    searchQuery,
    setSearchQuery,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
