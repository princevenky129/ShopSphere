import { useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import {
  KeyRound,
  Mail,
  ArrowLeft,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await axiosInstance.post(
        "/auth/forgot-password",
        { email }
      );

      setMessage(response.data.message);
    } catch (err) {
      const errMessage =
        err.response?.data?.message ||
        "Something went wrong. Please try again.";

      setError(errMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-indigo-100 p-7 sm:p-10">

        {/* Header Icon */}
        <div className="w-20 h-20 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-6">

          <KeyRound
            size={36}
            strokeWidth={1.8}
            className="text-indigo-600"
          />

        </div>

        <h1 className="text-3xl font-bold text-gray-900 text-center">
          Forgot Password?
        </h1>

        <p className="text-sm text-gray-500 text-center leading-relaxed mt-3 mb-7">
          Enter your registered email address to request a
          password reset link.
        </p>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-4 mb-5 text-sm text-red-600"
          >
            <AlertCircle
              size={19}
              className="shrink-0 mt-0.5"
            />

            <span>{error}</span>
          </div>
        )}

        {/* Success Message */}
        {message && (
          <div
            role="status"
            className="rounded-xl bg-green-50 border border-green-200 p-4 mb-5"
          >

            <div className="flex items-center gap-2">
              <CheckCircle2
                size={21}
                className="text-green-600"
              />

              <h2 className="font-semibold text-green-700">
                Request Submitted
              </h2>
            </div>

            <p className="text-sm text-green-700 mt-2 leading-relaxed">
              {message}
            </p>

            <p className="text-xs text-green-700 mt-3">
              If you don't receive an email, please check
              your Spam or Junk folder.
            </p>

          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email Input */}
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
                className="absolute left-4 top-3.5 text-gray-400"
              />

              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                disabled={loading}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 py-3.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
              />

            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-white font-semibold shadow-md hover:shadow-lg hover:from-indigo-700 hover:to-violet-700 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >

            {loading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Sending Request...
              </>
            ) : (
              <>
                {message ? "Resend Reset Link" : "Send Reset Link"}
                <ArrowRight size={18} />
              </>
            )}

          </button>

        </form>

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

export default ForgotPassword;