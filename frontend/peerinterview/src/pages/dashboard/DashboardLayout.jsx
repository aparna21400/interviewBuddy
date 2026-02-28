import { NavLink, Outlet } from "react-router-dom";

export default function DashboardLayout() {
  const links = [
    { to: "overview", label: "Overview" },
    { to: "matches", label: "Matches" },
    { to: "schedule", label: "Schedule" },
    { to: "credits", label: "Credits" },
    { to: "feedback", label: "Feedback" },
    { to: "settings", label: "Settings" },
  ];

  return (
    <div className="min-h-screen flex bg-[#0b0b0b] text-white">
      <aside className="w-64 bg-[#0f0f0f] border-r border-white/10 p-6">
        <h3 className="text-lg font-semibold mb-4">Dashboard</h3>
        <nav className="flex flex-col gap-2">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={`/dashboard/${l.to}`}
              className={({ isActive }) =>
                `px-3 py-2 rounded ${isActive ? "bg-white/10" : "hover:bg-white/5"}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
