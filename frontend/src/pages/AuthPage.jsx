import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import {
  ShoppingBag,
  Mail,
  LockKeyhole,
  UserRound,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  AlertCircle,
  Heart,
  Package,
} from "lucide-react";

const AuthPage = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const endpoint = isSignup ? "/auth/register" : "/auth/login";

      const payload = isSignup
        ? { name, email, password }
        : { email, password };

      const response = await axiosInstance.post(endpoint, payload);

      const { token, ...user } = response.data;

      await login(user, token);

      if (user.role === "admin") {
        navigate("/admin");
      } else {
        const destination = location.state?.from;

        navigate(
          destination
            ? `${destination.pathname}${destination.search || ""}${destination.hash || ""}`
            : "/",
          { replace: true }
        );
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Something went wrong. Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignup((prev) => !prev);
    setError("");
    setName("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
  };

  const inputStyle =
    "w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 py-3.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition";

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-8 sm:py-12">

      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-xl border border-indigo-100">

        {/* Left Branding Section */}
        <div className="hidden md:flex relative overflow-hidden bg-gradient-to-br from-indigo-800 via-indigo-600 to-violet-600 text-white p-10 lg:p-12 flex-col justify-between">

          {/* Decorative Background */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/10" />

          <div className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-white/10" />

          <div className="relative z-10">

            <Link
              to="/"
              className="inline-flex items-center gap-3"
            >
              <div className="bg-white/20 p-3 rounded-xl">
                <ShoppingBag size={27} />
              </div>

              <span className="text-2xl font-bold">
                ShopSphere
              </span>
            </Link>

            <h2 className="mt-12 text-4xl lg:text-5xl font-bold leading-tight">
              {isSignup
                ? "Your shopping journey starts here."
                : "Welcome back to your shopping world."}
            </h2>

            <p className="mt-5 text-sm lg:text-base text-indigo-100 leading-relaxed">
              Discover your favourite products, manage your wishlist
              and track all your orders in one place.
            </p>

          </div>

          {/* Shopping Illustration */}
          <div className="relative z-10 flex justify-center items-center py-12">

            <div className="relative w-44 h-44 rounded-3xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-xl rotate-6">

              <ShoppingBag
                size={90}
                strokeWidth={1.4}
                className="-rotate-6 text-white"
              />

              <div className="absolute -top-5 -right-5 bg-white rounded-2xl p-4 shadow-lg -rotate-12">
                <Heart
                  size={27}
                  className="text-pink-500 fill-pink-100"
                />
              </div>

              <div className="absolute -bottom-4 -left-6 bg-white rounded-2xl p-4 shadow-lg -rotate-12">
                <Package size={28} className="text-indigo-600" />
              </div>

            </div>

          </div>

        </div>

        {/* Right Authentication Section */}
        <div className="p-6 sm:p-10 lg:p-12 flex flex-col justify-center">

          {/* Mobile Logo */}
          <Link
            to="/"
            className="md:hidden inline-flex items-center gap-2 mb-7 text-indigo-600 font-bold text-xl"
          >
            <ShoppingBag size={24} />
            ShopSphere
          </Link>

          <h1 className="text-3xl font-bold text-gray-900">
            {isSignup ? "Create your account" : "Welcome back!"}
          </h1>

          <p className="text-gray-500 text-sm leading-relaxed mt-2 mb-7">
            {isSignup
              ? "Sign up to start shopping on ShopSphere."
              : "Sign in to access your ShopSphere account."}
          </p>

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mb-5 text-sm text-red-600"
            >
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            <fieldset disabled={loading} className="space-y-5 min-w-0">

              {/* Name — Registration Only */}
              {isSignup && (
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Full Name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={19}
                      className="absolute top-3.5 left-4 text-gray-400"
                    />

                    <input
                      id="name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      className={inputStyle}
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute top-3.5 left-4 text-gray-400"
                  />

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    className={inputStyle}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute top-3.5 left-4 text-gray-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      isSignup ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      isSignup
                        ? "Create a password"
                        : "Enter your password"
                    }
                    required
                    className={`${inputStyle} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-3.5 right-4 text-gray-400 hover:text-indigo-600"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                {/* Forgot Password */}
                {!isSignup && (
                  <div className="text-right mt-3">
                    <Link
                      to="/forgot-password"
                      className="text-sm font-medium text-indigo-600 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                )}
              </div>

            </fieldset>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-3.5 font-semibold shadow-md hover:shadow-lg hover:from-indigo-700 hover:to-violet-700 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />

                  {isSignup
                    ? "Creating account..."
                    : "Signing in..."}
                </>
              ) : (
                <>
                  {isSignup ? "Create Account" : "Sign In"}
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          {/* Login / Signup Switch */}
          <div className="border-t border-gray-100 mt-7 pt-6 text-center">

            <p className="text-sm text-gray-500">
              {isSignup
                ? "Already have an account?"
                : "Don't have an account?"}{" "}

              <button
                type="button"
                onClick={toggleMode}
                disabled={loading}
                className="text-indigo-600 hover:text-indigo-800 hover:underline font-semibold disabled:opacity-50"
              >
                {isSignup ? "Sign In" : "Create Account"}
              </button>
            </p>

          </div>

        </div>

      </div>
    </div>
  );
};

export default AuthPage;