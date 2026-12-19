// Soxta (mock) ma'lumotlar — backend ulanganda shu joy API chaqiruvlari bilan almashtiriladi.

export const AVATAR_COLORS = ["#5a1f4a", "#1aa3d9", "#e48ad8", "#19a39a", "#23336b", "#c9851a", "#0f1730", "#8fb4f5"];

// Bugundan n kun oldingi sana — demo ma'lumotlarda "yangi ustozlar" doim ko'rinib turishi uchun
const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString();

export const DEFAULT_TEACHERS = [
  { id: 1, name: "Aziz Karimov", subject: "Dasturlash", age: 34, phone: "+998 90 214 37 85", createdAt: daysAgo(1190) },
  { id: 2, name: "Malika Yusupova", subject: "UX Dizayn", age: 29, phone: "+998 91 562 18 40", createdAt: daysAgo(1150) },
  { id: 3, name: "Jasur Toshmatov", subject: "Informatika nazariyasi", age: 41, phone: "+998 93 708 25 16", createdAt: daysAgo(1050) },
  { id: 4, name: "Dilnoza Rahimova", subject: "Raqamli marketing", age: 31, phone: "+998 94 335 62 09", createdAt: daysAgo(1000) },
  { id: 5, name: "Shahzoda Ergasheva", subject: "Ingliz tili", age: 27, phone: "+998 97 481 90 23", createdAt: daysAgo(960) },
  { id: 6, name: "Bekzod Nurmatov", subject: "Matematika", age: 45, phone: "+998 99 127 54 68", createdAt: daysAgo(820) },
  { id: 7, name: "Madina Zokirova", subject: "Biologiya", age: 38, phone: "+998 90 846 13 72", createdAt: daysAgo(800) },
  { id: 8, name: "Sardor Aliyev", subject: "Kimyo", age: 33, phone: "+998 33 290 47 51", createdAt: daysAgo(680) },
  { id: 9, name: "Nilufar Qodirova", subject: "Fizika", age: 36, phone: "+998 88 613 08 94", createdAt: daysAgo(660) },
  { id: 10, name: "Otabek Saidov", subject: "Tarix", age: 52, phone: "+998 95 774 21 36", createdAt: daysAgo(640) },
  { id: 11, name: "Gulnora Ismoilova", subject: "Ona tili", age: 48, phone: "+998 91 058 66 27", createdAt: daysAgo(7) },
  { id: 12, name: "Rustam Xolmatov", subject: "Geografiya", age: 44, phone: "+998 93 419 82 05", createdAt: daysAgo(5) },
  { id: 13, name: "Kamola Abdullayeva", subject: "Rus tili", age: 30, phone: "+998 97 205 39 48", createdAt: daysAgo(2) },
  { id: 14, name: "Javohir Mirzayev", subject: "Robototexnika", age: 26, phone: "+998 99 640 15 83", createdAt: daysAgo(460) },
  { id: 15, name: "Sevara Hamidova", subject: "Grafik dizayn", age: 28, phone: "+998 90 397 70 12", createdAt: daysAgo(440) },
  { id: 16, name: "Ulug'bek Nazarov", subject: "Algoritmlar", age: 39, phone: "+998 94 851 26 30", createdAt: daysAgo(420) },
  { id: 17, name: "Feruza Tursunova", subject: "Psixologiya", age: 42, phone: "+998 88 126 43 57", createdAt: daysAgo(300) },
  { id: 18, name: "Akmal Sobirov", subject: "Ma'lumotlar bazasi", age: 35, phone: "+998 95 508 91 64", createdAt: daysAgo(52) },
];

// Quyidagi namuna ustoz va o'quvchilar ro'yxatda ko'rsatilmaydi: ular faqat avvaldan bazaga tushib qolgan
// namuna yozuvlarni aniqlab o'chirish uchun kerak (context/AppContext.jsx).
export const DEFAULT_STUDENTS = [
  { id: 1, name: "Bobur Sodiqov", group: "IT-101", course: "Dasturlash asoslari" },
  { id: 2, name: "Oyna Valiyeva", group: "DZ-204", course: "UX/UI dizayn" },
  { id: 3, name: "Doniyor Rasulov", group: "MT-110", course: "Oliy matematika" },
  { id: 4, name: "Zarina Olimova", group: "EN-302", course: "IELTS tayyorlov" },
  { id: 5, name: "Sherzod Qosimov", group: "IT-101", course: "Dasturlash asoslari" },
  { id: 6, name: "Mohira Jo'rayeva", group: "MK-115", course: "Raqamli marketing" },
  { id: 7, name: "Islom Ahmedov", group: "IT-205", course: "Algoritmlar" },
];
