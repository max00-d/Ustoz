// Baholash (1–10), davomat, choraklik va yillik baholar uchun yordamchilar.

// O'quv yili sentabrdan boshlanadi. Choraklar oylar bo'yicha (iyun 4-chorakka qo'shiladi, iyul-avgust — ta'til).
export const QUARTERS = [
  { n: 1, label: "1-chorak", months: [9, 10] },
  { n: 2, label: "2-chorak", months: [11, 12] },
  { n: 3, label: "3-chorak", months: [1, 2, 3] },
  { n: 4, label: "4-chorak", months: [4, 5, 6] },
];

// Davomat: Bor / Yo'q. (Avvalgi "late" yozuvlari "Bor" deb hisoblanadi.)
export const ATTENDANCE = { present: "Bor", absent: "Yo'q" };
export const attendanceLabel = (a) => (a == null ? "—" : a === "absent" ? ATTENDANCE.absent : ATTENDANCE.present);

const normText = (s = "") => s.trim().toLowerCase();
// Faqat kursda bor o'quvchilar: fani kurslar ro'yxatidagi (ustozi bor) fanlardan biri bo'lgan o'quvchilar
export const studentsInCourses = (students, courseList) => {
  const titles = new Set(courseList.filter((c) => c.teachers.length).map((c) => c.key));
  return students.filter((s) => titles.has(normText(s.subject)));
};
export const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const today = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD (mahalliy sana)

// "2026-12-05" -> 2026 (2026–2027 o'quv yili); "2027-03-10" -> 2026
export const schoolYearOf = (date) => {
  const [y, m] = date.split("-").map(Number);
  return m >= 9 ? y : y - 1;
};
export const schoolYearLabel = (y) => `${y}–${y + 1} o'quv yili`;
export const quarterOf = (date) => QUARTERS.find((q) => q.months.includes(Number(date.slice(5, 7))))?.n ?? null;

const round1 = (x) => Math.round(x * 10) / 10;
export const average = (nums) => (nums.length ? round1(nums.reduce((s, n) => s + n, 0) / nums.length) : null);

// 10 ballik baho: o'rtacha qiymat yaxlitlanadi (8.5 -> 9, 8.4 -> 8)
const toTen = (x) => (x == null ? null : Math.min(10, Math.max(1, Math.round(x))));

// Bitta o'quvchining o'quv yili bo'yicha natijalari (avtomatik):
// choraklik baho — chorakdagi kunlik baholar o'rtachasi, 10 ballik butun songa yaxlitlanadi;
// yillik baho — choraklik baholar o'rtachasi, u ham yaxlitlanadi. Aniq o'rtachalar ham qaytariladi.
export function summarize(entries, year) {
  const inYear = entries.filter((e) => schoolYearOf(e.date) === year);
  const quarterAverages = QUARTERS.map((q) =>
    average(inYear.filter((e) => e.grade != null && quarterOf(e.date) === q.n).map((e) => e.grade))
  );
  const quarters = quarterAverages.map(toTen);
  const yearlyAverage = average(quarters.filter((x) => x != null));
  const yearly = toTen(yearlyAverage);
  const marked = inYear.filter((e) => e.attendance);
  const absent = marked.filter((e) => e.attendance === "absent").length;
  return {
    quarters,
    quarterAverages,
    yearly,
    yearlyAverage,
    gradesCount: inYear.filter((e) => e.grade != null).length,
    attendance: {
      total: marked.length,
      present: marked.length - absent,
      absent,
      percent: marked.length ? Math.round(((marked.length - absent) / marked.length) * 100) : null,
    },
  };
}

// Baho rangi: 9–10 a'lo, 7–8 yaxshi, 5–6 o'rta, 1–4 past
export const gradeClass = (g) => (g == null ? "" : g >= 9 ? "g-high" : g >= 7 ? "g-good" : g >= 5 ? "g-mid" : "g-low");
export const fmtGrade = (g) => (g == null ? "—" : Number.isInteger(g) ? String(g) : g.toFixed(1));
