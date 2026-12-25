import { useState } from "react";
import { Menu, LayoutDashboard } from "lucide-react";
import AdminSidebar from "../components/admin/AdminSidebar";

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f0edff] md:flex">

      {/* Mobile Admin Top Bar */}
      <div className="md:hidden flex items-center justify-between bg-white border-b border-gray-100 shadow-sm px-4 py-3">

        <div className="flex items-center gap-3">

          <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-xl">
            <LayoutDashboard size={21} />
          </div>

          <span className="text-lg font-bold text-gray-900">
            Admin Panel
          </span>

        </div>

        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="p-2.5 rounded-xl bg-gray-50 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition"
          aria-label="Open admin menu"
          aria-expanded={sidebarOpen}
        >
          <Menu size={24} />
        </button>

      </div>

      {/* Admin Sidebar */}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Admin Content */}
      <main className="flex-1 min-w-0">
        {children}
      </main>

    </div>
  );
}