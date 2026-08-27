interface SidebarProps {
  activePage: "dashboard" | "tickets";
  onNavigate: (page: "dashboard" | "tickets") => void;
}

function Sidebar({
  activePage,
  onNavigate,
}: SidebarProps) {
  return (
    <aside className="fixed inset-y-0 left-0 w-64 border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center border-b border-slate-200 px-6">
        <h1 className="text-lg font-bold text-slate-900">
          SupportDesk
        </h1>
      </div>

      <nav className="space-y-1 p-4">
        <button
          onClick={() => onNavigate("dashboard")}
          className={`w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
            activePage === "dashboard"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Dashboard
        </button>

        <button
          onClick={() => onNavigate("tickets")}
          className={`w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
            activePage === "tickets"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Tickets
        </button>
      </nav>
    </aside>
  );
}

export default Sidebar;