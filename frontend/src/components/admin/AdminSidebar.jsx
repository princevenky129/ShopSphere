import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  ShoppingBag,
  LayoutDashboard,
  Package,
  ShoppingCart,
  TicketPercent,
  Users,
  UserRound,
  LogOut,
  ChevronRight,
  X,
} from "lucide-react";

const ADMIN_LINKS = [
  {
    to: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/admin/products",
    label: "Products",
    icon: Package,
  },
  {
    to: "/admin/orders",
    label: "Orders",
    icon: ShoppingCart,
  },
  {
    to: "/admin/coupons",
    label: "Coupons",
    icon: TicketPercent,
  },
  {
    to: "/admin/customers",
    label: "Customers",
    icon: Users,
  },
  {
    to: "/admin/profile",
    label: "Profile",
    icon: UserRound,
  },
];

export default function AdminSidebar({ isOpen, onClose }) {
  const location = useLocation();
  const { logout } = useAuth();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70] md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-[75] w-64 shrink-0 flex flex-col overflow-y-auto bg-gradient-to-b from-indigo-950 via-indigo-900 to-indigo-950 text-white shadow-xl transition-transform duration-300
          ${isOpen
            ? "translate-x-0 visible"
            : "-translate-x-full invisible"
          }
          md:sticky md:top-0 md:bottom-auto md:self-start md:h-screen md:min-h-0 md:translate-x-0 md:visible md:z-auto`}
      >

        {/* Brand Header */}
        <div className="px-5 py-6 border-b border-white/10">

          <div className="flex items-center gap-3">

            <div className="bg-indigo-500/40 rounded-xl p-3 shadow-sm">

              <ShoppingBag size={26} />

            </div>

            <div className="flex-1">

              <h2 className="text-lg font-bold tracking-tight">
                ShopSphere
              </h2>

              <p className="text-xs text-indigo-300 mt-0.5">
                Admin Panel
              </p>

            </div>

            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin menu"
              className="md:hidden text-indigo-200 hover:text-white hover:bg-white/10 rounded-lg p-1.5"
            >
              <X size={22} />
            </button>

          </div>

        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Admin navigation"
          className="flex-1 px-3 py-6 space-y-2"
        >

          {ADMIN_LINKS.map((link) => {
            const Icon = link.icon;

            const isActive =
              link.to === "/admin"
                ? location.pathname === "/admin" ||
                location.pathname === "/admin/"
                : location.pathname === link.to ||
                location.pathname.startsWith(`${link.to}/`);

            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={`group flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive
                    ? "bg-indigo-600 text-white shadow-lg"
                    : "text-indigo-200 hover:bg-white/10 hover:text-white"
                  }`}
              >

                <Icon
                  size={21}
                  strokeWidth={1.8}
                  className="shrink-0"
                />

                <span className="flex-1">
                  {link.label}
                </span>

                {isActive && (
                  <ChevronRight size={17} />
                )}

              </Link>
            );
          })}

          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium bg-indigo-600/30 text-indigo-100 hover:bg-indigo-600 transition-all"
          >
            <ShoppingBag size={21} />
            View Store
          </Link>

        </nav>

        {/* Logout Section */}
        <div className="px-3 py-5 border-t border-white/10">

          <button
            type="button"
            onClick={() => {
              onClose?.();
              logout();
            }}
            className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl bg-white/5 text-red-300 text-sm font-medium hover:bg-red-500/15 hover:text-red-200 transition-all"
          >

            <LogOut size={21} />

            Logout

          </button>

        </div>

      </aside>
    </>
  );
}