import { useApp } from "../context/AppContext.jsx";
import { PageHead } from "../components/UI.jsx";

export default function Settings() {
  const { user } = useApp();
  return (
    <>
      <PageHead title="Sozlamalar" />
      <section className="card placeholder">
        <h3>Ma'lumotlar</h3>
        <p className="muted">
          Ustozlar, o'quvchilar va kurslar Supabase'da saqlanadi. Siz {user?.email} hisobi bilan kirgansiz.
        </p>
      </section>
    </>
  );
}
