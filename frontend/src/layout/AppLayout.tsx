import type { ReactNode } from "react";
import type { UserRole } from "../utils/auth";

interface AppLayoutProps {
  children: ReactNode;
  activePage: "dashboard" | "tickets";
  onNavigate: (page: "dashboard" | "tickets") => void;
  role: UserRole;
  onLogout: () => void;
}

export default function AppLayout({
  children,
  activePage,
  onNavigate,
  role,
  onLogout,
}: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              SupportDesk
            </h1>

            <p className="text-xs text-slate-500">
              Support Ticket & SLA Tracker
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {role}
            </span>

            <button
              type="button"
              onClick={onLogout}
              className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl gap-6 px-6">
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className={`border-b-2 px-1 py-3 text-sm font-medium ${
              activePage === "dashboard"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => onNavigate("tickets")}
            className={`border-b-2 px-1 py-3 text-sm font-medium ${
              activePage === "tickets"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Tickets
          </button>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {children}
      </main>
    </div>
  );
}