import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Redirect after a successful password reset
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      navigate("/login", { replace: true });
    }, 2000);

    return () => clearTimeout(timer);
  }, [message, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || message) return;

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await axiosInstance.put(
        `/auth/reset-password/${token}`,
        { password }
      );

      setMessage(response.data.message);
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      const errMessage =
        err.response?.data?.message ||
        "This reset link is invalid or has expired. Please request a new one.";

      setError(errMessage);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-12 py-3.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition";

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-indigo-100 p-7 sm:p-10">

        {/* Header Icon */}
        <div className="w-20 h-20 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-6">

          <LockKeyhole
            size={36}
            strokeWidth={1.8}
            className="text-indigo-600"
          />

        </div>

        <h1 className="text-3xl font-bold text-gray-900 text-center">
          Reset Password
        </h1>

        <p className="text-sm text-gray-500 text-center leading-relaxed mt-3 mb-7">
          Create a new password for your ShopSphere account.
        </p>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 border border-red-200 p-4 mb-5 text-sm text-red-600"
          >

            <div className="flex items-start gap-2">
              <AlertCircle
                size={19}
                className="shrink-0 mt-0.5"
              />

              <span>{error}</span>
            </div>

            <Link
              to="/forgot-password"
              className="inline-block mt-3 font-medium underline"
            >
              Request a new reset link
            </Link>

          </div>
        )}

        {/* Success Message */}
        {message ? (
          <div
            role="status"
            className="rounded-xl bg-green-50 border border-green-200 p-5 text-center"
          >

            <CheckCircle2
              size={42}
              className="text-green-600 mx-auto mb-3"
            />

            <h2 className="text-lg font-bold text-green-700">
              Password Reset Successful!
            </h2>

            <p className="text-sm text-green-700 mt-2">
              {message}
            </p>

            <div className="flex justify-center items-center gap-2 text-sm text-green-700 mt-4">
              <Loader2 size={17} className="animate-spin" />
              Redirecting to login...
            </div>

          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* New Password */}
            <div>

              <label
                htmlFor="newPassword"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                New Password
              </label>

              <div className="relative">

                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-3.5 text-gray-400"
                />

                <input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                  minLength={6}
                  disabled={loading}
                  className={inputStyle}
                />

                <button
                  type="button"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3.5 text-gray-400 hover:text-indigo-600"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

              <div className="mt-2 flex items-center gap-1.5">

                <CheckCircle2
                  size={14}
                  className={
                    password.length >= 6
                      ? "text-green-600"
                      : "text-gray-400"
                  }
                />

                <span
                  className={`text-xs ${password.length >= 6
                      ? "text-green-600"
                      : "text-gray-500"
                    }`}
                >
                  At least 6 characters
                </span>

              </div>

            </div>

            {/* Confirm Password */}
            <div>

              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Confirm New Password
              </label>

              <div className="relative">

                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-3.5 text-gray-400"
                />

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  placeholder="Confirm your password"
                  required
                  minLength={6}
                  disabled={loading}
                  className={inputStyle}
                />

                <button
                  type="button"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-3.5 text-gray-400 hover:text-indigo-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

              {/* Live Password Matching */}
              {confirmPassword && (
                <p
                  className={`mt-2 text-xs flex items-center gap-1.5 ${password === confirmPassword
                      ? "text-green-600"
                      : "text-red-500"
                    }`}
                >
                  {password === confirmPassword ? (
                    <>
                      <CheckCircle2 size={14} />
                      Passwords match
                    </>
                  ) : (
                    <>
                      <AlertCircle size={14} />
                      Passwords do not match
                    </>
                  )}
                </p>
              )}

            </div>

            {/* Reset Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-white font-semibold shadow-md hover:shadow-lg hover:from-indigo-700 hover:to-violet-700 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >

              {loading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Resetting Password...
                </>
              ) : (
                <>
                  Reset Password
                  <ArrowRight size={18} />
                </>
              )}

            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
              <ShieldCheck size={16} />
              Choose a unique password for your account.
            </div>

          </form>
        )}

        {/* Back to Login */}
        <div className="border-t border-gray-100 mt-7 pt-6 text-center">

          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <ArrowLeft size={17} />
            Back to Login
          </Link>

        </div>

      </div>
    </div>
  );
};

export default ResetPassword;