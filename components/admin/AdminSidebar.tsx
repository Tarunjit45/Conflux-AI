import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Shield,
  X,
} from "lucide-react";
import { useAuth } from "../../lib/authContext";

const navigation = [
  { label: "Business Graph", path: "/admin/businesses", icon: LayoutDashboard },
  { label: "Location Coverage", path: "/admin/location-coverage", icon: Map },
  { label: "Content CMS", path: "/admin/cms", icon: FileText },
];

export const AdminSidebar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const closeOnNavigate = () => setIsOpen(false);
  const handleLogout = async () => {
    await logout();
    navigate("/auth", { replace: true });
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md lg:hidden">
        <Link
          to="/admin/businesses"
          className="flex items-center gap-2 no-underline"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950 text-white">
            <Shield size={14} />
          </span>
          <span className="text-sm font-bold tracking-tight text-slate-950">
            Conflux <span className="text-blue-700">Admin</span>
          </span>
        </Link>
        <button
          type="button"
          aria-label="Open admin navigation"
          onClick={() => setIsOpen(true)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
        >
          <Menu size={18} />
        </button>
      </div>

      {isOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden cursor-pointer"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200/80 bg-white text-slate-700 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <Link
            to="/admin/businesses"
            onClick={closeOnNavigate}
            className="flex items-center gap-2.5 no-underline group"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 text-white shadow-sm transition-colors group-hover:bg-blue-700">
              <Shield size={15} />
            </span>
            <div className="leading-tight">
              <span className="block text-[14px] font-extrabold tracking-tight text-slate-950">
                Conflux <span className="text-blue-700">AI</span>
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
                Admin Console
              </span>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Workspace
            </p>
            <nav className="space-y-1">
              {navigation.map(({ label, path, icon: Icon }) => {
                const isActive = location.pathname === path;
                return (
                  <Link
                    key={path}
                    to={path}
                    onClick={closeOnNavigate}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                      isActive
                        ? "bg-slate-950 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                    }`}
                  >
                    <Icon size={16} className={isActive ? "text-blue-300" : "text-slate-400"} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Quick Links
            </p>
            <nav className="space-y-1">
              <Link
                to="/list-business"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
              >
                <span>Submission Form</span>
                <ExternalLink size={13} className="text-slate-400" />
              </Link>
              <Link
                to="/"
                className="flex items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950"
              >
                <span>View Live Site</span>
                <ExternalLink size={13} className="text-slate-400" />
              </Link>
            </nav>
          </div>
        </div>

        {/* Account Footer */}
        <div className="border-t border-slate-100 p-3 space-y-2">
          <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-900 to-blue-800 text-xs font-bold text-white">
              {(user?.fullName || user?.email || "A").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900">
                {user?.fullName || "Administrator"}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {user?.email || "Admin access"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
          >
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export const AdminShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <div className="min-h-screen bg-[#f8fafc] font-inter text-slate-950 lg:flex lg:h-screen lg:overflow-hidden">
    <AdminSidebar />
    <main className="min-w-0 flex-1 pt-14 lg:h-screen lg:overflow-y-auto lg:pt-0">
      {children}
    </main>
  </div>
);
