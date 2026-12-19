import { AVATAR_COLORS } from "./data.js";

export const STATUS_LABEL = { active: "Faol", pending: "Kutilmoqda", inactive: "Nofaol" };

export const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

export const colorFor = (id) => AVATAR_COLORS[id % AVATAR_COLORS.length];

// "901234567" yoki "+998901234567" → "+998 90 123 45 67". Boshqa formatlar o'zgarishsiz qoladi.
export function formatPhone(raw = "") {
  let d = raw.replace(/\D/g, "");
  if (d.length === 9) d = "998" + d;
  if (d.length !== 12 || !d.startsWith("998")) return raw.trim();
  return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
}

export function exportTeachersCSV(teachers) {
  const head = ["Ism", "Fan", "Yoshi", "Telefon raqami"];
  const rows = teachers.map((t) => [t.name, t.subject, t.age, t.phone]);
  const csv = [head, ...rows].map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "ustozlar.csv" });
  a.click();
  URL.revokeObjectURL(url);
}
