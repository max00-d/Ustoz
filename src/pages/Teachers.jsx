import { useEffect, useMemo, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { Icon } from "../components/Icons.jsx";
import { PageHead, Person, StatCard } from "../components/UI.jsx";

const PER_PAGE = 8;
const RECENT_DAYS = 30;
const COLUMNS = [
  { key: "name", label: "Ustoz" },
  { key: "subject", label: "Fan" },
  { key: "age", label: "Yoshi", num: true },
  { key: "phone", label: "Telefon raqami" },
];

export default function Teachers() {
  const { teachers, openModal, openDrawer, deleteTeacher, searchQuery, setSearchQuery } = useApp();
  const [sort, setSort] = useState({ key: "name", dir: 1 });
  const [page, setPage] = useState(1);

  // Qidiruv o'zgarsa 1-sahifaga qaytish
  useEffect(() => setPage(1), [searchQuery]);

  const total = teachers.length;
  const recent = teachers.filter(
    (t) => t.createdAt && Date.now() - Date.parse(t.createdAt) <= RECENT_DAYS * 864e5
  ).length;

  // Har bir fanda nechta ustoz borligi (katta-kichik harf farqlanmaydi)
  const bySubject = new Map();
  for (const t of teachers) {
    const key = t.subject.trim().toLowerCase();
    const cur = bySubject.get(key) ?? { name: t.subject.trim(), n: 0 };
    bySubject.set(key, { ...cur, n: cur.n + 1 });
  }
  const topSubject = [...bySubject.values()].sort((a, b) => b.n - a.n)[0];

  const ages = teachers.map((t) => Number(t.age)).filter((a) => a > 0);
  const avgAge = ages.length ? Math.round(ages.reduce((s, a) => s + a, 0) / ages.length) : "—";

  const list = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    return teachers
      .filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          (digits && (t.phone || "").replace(/\D/g, "").includes(digits))
      )
      .sort(
        (a, b) =>
          String(a[sort.key] ?? "").localeCompare(String(b[sort.key] ?? ""), undefined, { numeric: true }) * sort.dir
      );
  }, [teachers, searchQuery, sort]);

  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PER_PAGE;
  const rows = list.slice(start, start + PER_PAGE);

  const toggleSort = (key) =>
    setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: 1 }));

  return (
    <>
      <PageHead eyebrow="Kuz semestri 2026" title="Ustozlar">
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Icon.Plus />
          Ustoz taklif qilish
        </button>
      </PageHead>

      <div className="stats">
        <StatCard label="Jami ustozlar" value={total}>
          <span>ro'yxatdagi ustozlar</span>
        </StatCard>
        <StatCard label="Yangi ustozlar" value={recent}>
          <span>so'nggi {RECENT_DAYS} kunda qo'shilgan</span>
        </StatCard>
        <StatCard label="Fanlar" value={bySubject.size}>
          <span>
            {!topSubject
              ? "Ma'lumot yo'q"
              : topSubject.n > 1
                ? `eng ko'p: ${topSubject.name} (${topSubject.n} ustoz)`
                : "har bir fanda bittadan ustoz"}
          </span>
        </StatCard>
        <StatCard label="O'rtacha yosh" value={avgAge}>
          <span>{ages.length ? `${Math.min(...ages)} – ${Math.max(...ages)} yosh oralig'ida` : "Ma'lumot yo'q"}</span>
        </StatCard>
      </div>

      <section className="card">
        <div className="toolbar">
          <div className="search">
            <Icon.Search />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ism, fan yoki telefon bo'yicha qidirish"
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {COLUMNS.map((c) => {
                  const sorted = sort.key === c.key;
                  return (
                    <th
                      key={c.key}
                      className={`sortable ${c.num ? "num" : ""} ${sorted ? "sorted" : ""}`}
                      onClick={() => toggleSort(c.key)}
                    >
                      {c.label}
                      <span className="sort-ic">{sorted ? (sort.dir > 0 ? "▲" : "▼") : "⇅"}</span>
                    </th>
                  );
                })}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={COLUMNS.length + 1} className="empty">Hech narsa topilmadi</td>
                </tr>
              )}
              {rows.map((t) => (
                <tr key={t.id} onClick={() => openDrawer(t.id)}>
                  <td><Person name={t.name} id={t.id} /></td>
                  <td>{t.subject}</td>
                  <td className="num">{t.age || "—"}</td>
                  <td>{t.phone || "—"}</td>
                  <td className="num">
                    <span className="row-actions" onClick={(e) => e.stopPropagation()}>
                      <button className="icon-btn" title="Tahrirlash" onClick={() => openModal(t)}>
                        <Icon.Edit />
                      </button>
                      <button className="icon-btn" title="O'chirish" onClick={() => deleteTeacher(t.id)}>
                        <Icon.Trash />
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-foot">
          <span>{list.length ? `${start + 1}–${start + rows.length} / ${list.length} ta ustoz` : "0 ta ustoz"}</span>
          <div className="pager">
            <button disabled={current === 1} onClick={() => setPage(current - 1)}>‹</button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={p === current ? "active" : ""} onClick={() => setPage(p)}>
                {p}
              </button>
            ))}
            <button disabled={current === pages} onClick={() => setPage(current + 1)}>›</button>
          </div>
        </div>
      </section>
    </>
  );
}
