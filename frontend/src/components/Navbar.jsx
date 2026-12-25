
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import {
  ShoppingBag,
  ShoppingCart,
  Search,
  Heart,
  Package,
  UserRound,
  LogOut,
  LogIn,
  Menu,
  X,
} from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/?search=${encodeURIComponent(searchTerm)}`);
    setMobileMenuOpen(false);
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/forgot-password" ||
    location.pathname.startsWith("/reset-password");

  const isAdmin = user && user.role === "admin";

  const cartCount = (cart?.items || []).reduce(
    (count, item) => count + item.quantity,
    0
  );

  const showNavLinks = !isAuthPage;

  const navLinkClass = (path) =>
    `flex items-center gap-2 rounded-xl px-3 py-2.5
     text-sm font-medium transition-all duration-200 ${location.pathname === path
      ? "bg-indigo-50 text-indigo-600"
      : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
    }`;

  // Hide the customer navbar on admin pages
  if (
    location.pathname === "/admin" ||
    location.pathname.startsWith("/admin/")
  ) {
    return null;
  }

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-indigo-100 shadow-sm">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 py-4">

          {/* Brand Logo */}
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="flex items-center gap-2.5 shrink-0"
          >
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white p-2.5 rounded-xl shadow-md shadow-indigo-200">
              <ShoppingBag size={23} strokeWidth={2} />
            </div>

            <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-indigo-600">
              Shop<span className="text-gray-900">Sphere</span>
            </span>
          </Link>

          {/* Search Bar */}
          {showNavLinks && (
            <form
              onSubmit={handleSearch}
              className="relative order-3 lg:order-none w-full lg:flex-1 lg:max-w-lg lg:mx-4"
            >
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full bg-slate-50 border border-gray-200 rounded-full pl-12 pr-24 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition-all"
              />

              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors cursor-pointer"
              >
                Search
              </button>
            </form>
          )}
          {/* Admin Dashboard Shortcut */}
          {isAdmin && !isAuthPage && (
            <Link
              to="/admin"
              onClick={closeMobileMenu}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition"
            >
              <Package size={18} />
              Admin Dashboard
            </Link>
          )}

          {/* Desktop Navigation */}
          {showNavLinks && (
            <div className="hidden lg:flex items-center gap-1 shrink-0">

              <Link to="/cart" className={navLinkClass("/cart")}>
                <div className="relative">
                  <ShoppingCart size={20} />

                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-[10px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center ring-2 ring-white">
                      {cartCount}
                    </span>
                  )}
                </div>
                Cart
              </Link>

              {user ? (
                <>
                  <Link
                    to="/wishlist"
                    className={navLinkClass("/wishlist")}
                  >
                    <Heart size={20} />
                    Wishlist
                  </Link>

                  <Link
                    to="/my-orders"
                    className={navLinkClass("/my-orders")}
                  >
                    <Package size={20} />
                    My Orders
                  </Link>

                  <Link
                    to="/profile"
                    className={navLinkClass("/profile")}
                  >
                    <UserRound size={20} />
                    Profile
                  </Link>

                  <button
                    onClick={logout}
                    className="flex items-center gap-2 ml-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-all"
                >
                  <LogIn size={18} />
                  Login
                </Link>
              )}
            </div>
          )}

          {/* Mobile Navigation Buttons */}
          {showNavLinks && (
            <div className="flex lg:hidden items-center gap-3">

              <Link
                to="/cart"
                onClick={closeMobileMenu}
                aria-label={`Cart, ${cartCount} items`}
                className="relative p-2 text-gray-700 hover:text-indigo-600"
              >
                <ShoppingCart size={23} />

                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors cursor-pointer"
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? (
                  <X size={24} />
                ) : (
                  <Menu size={24} />
                )}
              </button>

            </div>
          )}

        </div>

        {/* Mobile Dropdown Menu */}
        {showNavLinks && mobileMenuOpen && (
          <div className="lg:hidden border-t border-indigo-100 py-3">
            <div className="flex flex-col gap-1">

              <Link
                to="/cart"
                onClick={closeMobileMenu}
                className={navLinkClass("/cart")}
              >
                <ShoppingCart size={20} />
                Cart {cartCount > 0 ? `(${cartCount})` : ""}
              </Link>

              {user ? (
                <>
                  <Link
                    to="/wishlist"
                    onClick={closeMobileMenu}
                    className={navLinkClass("/wishlist")}
                  >
                    <Heart size={20} />
                    Wishlist
                  </Link>

                  <Link
                    to="/my-orders"
                    onClick={closeMobileMenu}
                    className={navLinkClass("/my-orders")}
                  >
                    <Package size={20} />
                    My Orders
                  </Link>

                  <Link
                    to="/profile"
                    onClick={closeMobileMenu}
                    className={navLinkClass("/profile")}
                  >
                    <UserRound size={20} />
                    Profile
                  </Link>

                  <button
                    onClick={() => {
                      closeMobileMenu();
                      logout();
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <LogOut size={20} />
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className={navLinkClass("/login")}
                >
                  <LogIn size={20} />
                  Login
                </Link>
              )}

            </div>
          </div>
        )}

      </div>
    </nav>
  );
}
