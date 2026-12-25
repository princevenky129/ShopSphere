import { Link, useLocation } from "react-router-dom";
import {
    ShoppingBag,
    Mail,
    Clock,
    MessageCircle,
    CreditCard,
    Smartphone,
    Landmark,
    Banknote,
} from "lucide-react";

export default function Footer() {
    const location = useLocation();

    const pathname =
        location.pathname.replace(/\/+$/, "") || "/";

    const isAdminPage =
        pathname === "/admin" ||
        pathname.startsWith("/admin/");

    const isAuthPage =
        pathname === "/login" ||
        pathname === "/forgot-password" ||
        pathname.startsWith("/reset-password");

    // Hide footer on admin and authentication pages
    if (isAdminPage || isAuthPage) {
        return null;
    }

    const quickLinks = [
        { name: "Home", path: "/" },
        { name: "Shopping Cart", path: "/cart" },
        { name: "My Wishlist", path: "/wishlist" },
        { name: "My Orders", path: "/my-orders" },
        { name: "My Profile", path: "/profile" },
    ];

    const paymentMethods = [
        {
            name: "Credit / Debit Card",
            icon: CreditCard,
        },
        {
            name: "UPI",
            icon: Smartphone,
        },
        {
            name: "Net Banking",
            icon: Landmark,
        },
        {
            name: "Cash on Delivery",
            icon: Banknote,
        },
    ];

    return (
        <footer className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 text-indigo-100 mt-auto">

            <div className="max-w-screen-2xl mx-auto px-6 sm:px-10 py-12">

                {/* Main Footer Sections */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

                    {/* ShopSphere Branding */}
                    <div>

                        <Link
                            to="/"
                            className="inline-flex items-center gap-3"
                        >

                            <div className="bg-indigo-600 rounded-xl p-3 shadow-md">

                                <ShoppingBag
                                    size={26}
                                    className="text-white"
                                />

                            </div>

                            <span className="text-2xl font-extrabold text-white tracking-tight">

                                ShopSphere

                            </span>

                        </Link>

                        <p className="text-sm text-indigo-200 leading-relaxed mt-5 max-w-xs">

                            Discover more. Shop smarter. Explore your
                            favourite products across electronics, fashion,
                            home essentials and more.

                        </p>

                    </div>

                    {/* Quick Links */}
                    <div>

                        <h3 className="text-white text-base font-semibold mb-5">

                            Quick Links

                        </h3>

                        <div className="flex flex-col gap-3">

                            {quickLinks.map((link) => (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className="text-sm text-indigo-200 hover:text-white hover:translate-x-1 transition-all"
                                >

                                    {link.name}

                                </Link>
                            ))}

                        </div>

                    </div>

                    {/* Customer Support */}
                    <div>

                        <h3 className="text-white text-base font-semibold mb-5">

                            Customer Support

                        </h3>

                        <div className="space-y-4 text-sm">

                            <a
                                href="https://mail.google.com/mail/?view=cm&fs=1&to=venkyvenkyy129@gmail.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-start gap-3 text-indigo-200 hover:text-white transition"
                            >

                                <Mail
                                    size={19}
                                    className="shrink-0"
                                />

                                <span className="break-all">
                                    venkyvenkyy129@gmail.com
                                </span>

                            </a>

                            <a
                                href="https://wa.me/918904629757"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 text-indigo-200 hover:text-white transition"
                            >

                                <MessageCircle
                                    size={19}
                                    className="shrink-0"
                                />

                                +91 8904629757

                            </a>

                            <div className="flex items-start gap-3">

                                <Clock
                                    size={19}
                                    className="shrink-0"
                                />

                                <div>

                                    <p>Mon – Sat</p>

                                    <p className="text-xs text-indigo-300 mt-1">

                                        9:00 AM – 6:00 PM

                                    </p>

                                </div>

                            </div>

                        </div>

                        <a
                            href="https://wa.me/918904629757"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-xl px-4 py-2.5 mt-5 transition"
                        >

                            <MessageCircle size={18} />

                            Chat with Us

                        </a>

                    </div>

                    {/* Payment Methods */}
                    <div>

                        <h3 className="text-white text-base font-semibold mb-5">

                            Payment Options

                        </h3>

                        <div className="space-y-4">

                            {paymentMethods.map((method) => {
                                const Icon = method.icon;

                                return (
                                    <div
                                        key={method.name}
                                        className="flex items-center gap-3 text-sm text-indigo-200"
                                    >

                                        <div className="bg-white/10 rounded-lg p-2">

                                            <Icon
                                                size={18}
                                                className="text-indigo-100"
                                            />

                                        </div>

                                        {method.name}

                                    </div>
                                );
                            })}

                        </div>

                    </div>

                </div>

                {/* Footer Bottom */}
                <div className="border-t border-white/10 mt-10 pt-6 text-center space-y-2">

                    <p className="text-sm text-indigo-200">

                        © {new Date().getFullYear()} ShopSphere.
                        All rights reserved.

                    </p>

                    <p className="text-xs text-indigo-300">

                        ShopSphere is a demonstration e-commerce project.
                        Online payments are simulated.

                    </p>

                </div>

            </div>

        </footer>
    );
}