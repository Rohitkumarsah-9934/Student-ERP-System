import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { removeToken } from "../utils/token";
import { apiRequest } from "../services/api";

const menuItems = [
  { label: "Dashboard", icon: "▦", active: true },
  { label: "Student Profiles", icon: "♙", path: "/students" },
  { label: "Admissions", icon: "♧", path: "/admissions" },
  { label: "Course Catalog", icon: "▤", path: "/courses" },
  { label: "Attendance", icon: "📅", path: "/attendance" },
  { label: "Academic Management", icon: "♧", soon: true },
  { label: "Reports & Analytics", icon: "▥", soon: true },
  { label: "Settings", icon: "⚙", soon: true },
];

function StatCard({ title, value, icon, color, subtitle }) {
  return (
    <article className="rounded-xl border border-slate-700/70 bg-[#202b3c] p-5 transition hover:border-slate-500">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-300">{title}</p>
        <span className={`text-2xl ${color}`}>{icon}</span>
      </div>
      <p className={`mt-3 text-3xl font-extrabold ${color}`}>{value}</p>
      <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
    </article>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [summary, setSummary] = useState({
    totalStudents: 0,
    totalUsers: 0,
    employees: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSummary() {
      setLoading(true);
      try {
        const data = await apiRequest("/Dashboard/summary");

        if (active) {
          setSummary({
            totalStudents: data.totalStudents ?? 0,
            totalUsers: data.totalUsers ?? 0,
            employees: data.employees ?? 0,
          });
          setError("");
        }
      } catch (err) {
        if (active) setError(err.message || "Unable to load dashboard data.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  function handleLogout() {
    removeToken();
    navigate("/login", { replace: true });
  }

  function openMenu(item) {
    if (item.path) {
      navigate(item.path);
    } else if (item.soon) {
      setNotice(`${item.label} module is coming soon.`);
    }
  }

  const filteredMenu = menuItems.filter((item) =>
    item.label.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#172130] text-slate-100">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-60 shrink-0 border-r border-slate-700 bg-[#202a39] md:flex md:flex-col">
          <div className="flex h-[76px] items-center gap-3 border-b border-slate-700 px-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-bold">
              C
            </div>
            <div>
              <h1 className="text-base font-bold">Campus Nexus ERP</h1>
              <p className="text-xs text-slate-400">Education Management</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 p-3">
            {filteredMenu.map((item) => (
              <button
                key={item.label}
                onClick={() => openMenu(item)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                  item.active
                    ? "bg-blue-700 text-white"
                    : "text-slate-300 hover:bg-slate-700/70 hover:text-white"
                }`}
              >
                <span className="w-5 text-center text-lg">{item.icon}</span>
                <span className="flex-1">{item.label}</span>
                {item.soon && (
                  <span className="text-[9px] text-slate-500">SOON</span>
                )}
              </button>
            ))}
          </nav>

          <div className="border-t border-slate-700 p-4">
            <p className="text-xs text-slate-500">College ERP</p>
            <p className="mt-1 text-xs text-slate-400">Admin workspace</p>
          </div>
        </aside>

        {/* Main area */}
        <div className="min-w-0 flex-1">
          {/* Top navigation */}
          <header className="sticky top-0 z-10 border-b border-slate-700 bg-[#202a39]/95 backdrop-blur">
            <div className="flex min-h-[76px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="md:hidden">
                <p className="font-bold">Campus Nexus ERP</p>
                <p className="text-xs text-slate-400">Admin Dashboard</p>
              </div>

              <label className="relative order-3 w-full max-w-md md:order-none">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  ⌕
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search dashboard sections..."
                  className="w-full rounded-lg border border-slate-600 bg-[#293548] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </label>

              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-semibold">Admin User</p>
                  <p className="text-xs text-slate-400">Administrator</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-700 text-sm font-bold">
                  AU
                </div>
                <button
                  onClick={handleLogout}
                  className="rounded-lg border border-red-400/30 px-3 py-2 text-sm text-red-300 transition hover:bg-red-500/10"
                  title="Logout"
                >
                  ↪
                </button>
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-[1600px] space-y-7 p-4 sm:p-6 lg:p-8">
            {/* Heading */}
            <section>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">
                    Dashboard
                  </h2>
                  <p className="mt-2 text-sm text-slate-400">
                    Welcome to Campus Nexus ERP — Education Management System
                  </p>
                </div>

                <button
                  onClick={() => navigate("/students")}
                  className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold shadow-lg shadow-blue-950/30 transition hover:bg-blue-600"
                >
                  Student Profiles →
                </button>
              </div>

              <button
                onClick={() => window.location.reload()}
                className="mt-5 rounded-lg border border-slate-600 bg-[#202b3c] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
              >
                ⚡ Refresh Dashboard Data
              </button>
            </section>

            {/* Error state */}
            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                <p className="font-semibold">Dashboard data could not load.</p>
                <p className="mt-1">{error}</p>
              </div>
            )}

            {/* Real API statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Total Students"
                value={loading ? "..." : summary.totalStudents.toLocaleString()}
                icon="♙"
                color="text-blue-400"
                subtitle="Student records in database"
              />
              <StatCard
                title="Total Users"
                value={loading ? "..." : summary.totalUsers.toLocaleString()}
                icon="♧"
                color="text-emerald-400"
                subtitle="Registered application users"
              />
              <StatCard
                title="Employees"
                value={loading ? "..." : summary.employees.toLocaleString()}
                icon="♙"
                color="text-violet-400"
                subtitle="Users with Employee role"
              />
              <StatCard
                title="API Status"
                value={loading ? "Checking..." : error ? "Error" : "Connected"}
                icon={loading ? "◷" : error ? "!" : "✓"}
                color={
                  loading
                    ? "text-amber-400"
                    : error
                      ? "text-red-400"
                      : "text-emerald-400"
                }
                subtitle="Dashboard summary endpoint"
              />
            </section>

            {/* Quick access */}
            <section>
              <h3 className="mb-4 text-lg font-bold">Quick Access</h3>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <button
                  onClick={() => navigate("/students")}
                  className="rounded-xl border border-slate-700 bg-[#202b3c] p-5 text-left transition hover:-translate-y-0.5 hover:border-blue-500/70"
                >
                  <span className="text-2xl text-blue-400">♙</span>
                  <h4 className="mt-3 font-bold">Student Profiles</h4>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    View and manage student records.
                  </p>
                  <span className="mt-4 inline-block text-sm font-semibold text-blue-400">
                    Open Students →
                  </span>
                </button>

                <button
                  onClick={() => navigate("/admissions")}
                  className="rounded-xl border border-slate-700 bg-[#202b3c] p-5 text-left transition hover:border-emerald-500/60"
                >
                  <span className="text-2xl text-emerald-400">▤</span>
                  <h4 className="mt-3 font-bold">Admissions</h4>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Admission management module.
                  </p>
                  <span className="mt-4 inline-block text-sm text-slate-500">
                    Coming soon
                  </span>
                </button>

                <button
                  onClick={() => setNotice("Reports module is coming soon.")}
                  className="rounded-xl border border-slate-700 bg-[#202b3c] p-5 text-left transition hover:border-violet-500/60"
                >
                  <span className="text-2xl text-violet-400">▥</span>
                  <h4 className="mt-3 font-bold">Reports & Analytics</h4>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Reporting and analytics module.
                  </p>
                  <span className="mt-4 inline-block text-sm text-slate-500">
                    Coming soon
                  </span>
                </button>
              </div>

              {notice && (
                <div
                  role="status"
                  className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 text-sm text-blue-200"
                >
                  <span>{notice}</span>
                  <button
                    onClick={() => setNotice("")}
                    className="rounded px-2 py-1 hover:bg-white/10"
                    aria-label="Dismiss message"
                  >
                    ✕
                  </button>
                </div>
              )}
            </section>

            {/* Chart placeholders until real analytics APIs exist */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <article className="rounded-xl border border-slate-700 bg-[#202b3c] p-5 sm:p-6">
                <h3 className="font-bold">Student Enrollment Trend</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Student enrollment analytics
                </p>
                <div className="mt-6 flex min-h-44 flex-col items-center justify-center rounded-lg border border-dashed border-slate-600 px-5 text-center">
                  <span className="text-3xl text-blue-400">⌁</span>
                  <p className="mt-3 text-sm font-semibold text-slate-300">
                    Analytics API not connected
                  </p>
                  <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
                    Connect enrollment history data to display a real trend
                    chart.
                  </p>
                </div>
              </article>

              <article className="rounded-xl border border-slate-700 bg-[#202b3c] p-5 sm:p-6">
                <h3 className="font-bold">Weekly Attendance Overview</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Attendance statistics
                </p>
                <div className="mt-6 flex min-h-44 flex-col items-center justify-center rounded-lg border border-dashed border-slate-600 px-5 text-center">
                  <span className="text-3xl text-emerald-400">◷</span>
                  <p className="mt-3 text-sm font-semibold text-slate-300">
                    Attendance API not connected
                  </p>
                  <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
                    Connect attendance records to calculate and show actual
                    percentages.
                  </p>
                </div>
              </article>
            </section>

            <footer className="border-t border-slate-700 pt-5 text-center text-xs text-slate-500">
              Campus Nexus ERP · Secure Admin Workspace
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
