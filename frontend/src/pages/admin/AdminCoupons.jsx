import { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";
import {
  TicketPercent,
  Plus,
  Trash2,
  Copy,
  Search,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";

const EMPTY_COUPON = {
  code: "",
  discountType: "percentage",
  discountValue: "",
  expiresAt: "",
};

const inputStyle =
  "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition";

const formatDiscount = (type, value) =>
  type === "percentage"
    ? `${value}% OFF`
    : `₹${Number(value).toLocaleString("en-IN")} OFF`;

function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [cleaning, setCleaning] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const [formData, setFormData] = useState(EMPTY_COUPON);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    fetchCoupons();

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  // Fetch coupons
  const fetchCoupons = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await axiosInstance.get("/coupons");

      setCoupons(res.data);
      setNow(Date.now());

    } catch (err) {
      setError("Failed to load coupons.");
    } finally {
      setLoading(false);
    }
  };

  // Update form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "code" ? value.toUpperCase() : value,
    }));
  };

  const resetForm = () => {
    setFormData(EMPTY_COUPON);
    setShowForm(false);
  };

  // Create coupon
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const payload = {
        code: formData.code.trim().toUpperCase(),
        discountType: formData.discountType,
        discountValue: Number(formData.discountValue),
      };

      if (formData.expiresAt) {
        payload.expiresAt = formData.expiresAt;
      }

      await axiosInstance.post("/coupons", payload);

      setSuccess("Coupon created successfully.");
      resetForm();
      fetchCoupons();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to create coupon."
      );
    } finally {
      setSaving(false);
    }
  };

  // Permanently delete a coupon
  const handleDelete = async (coupon) => {
    const confirmed = window.confirm(
      `Permanently delete coupon "${coupon.code}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(coupon._id);
    setError("");
    setSuccess("");

    try {
      await axiosInstance.delete(
        `/coupons/${coupon._id}`
      );

      setCoupons((prev) =>
        prev.filter((item) => item._id !== coupon._id)
      );

      setSuccess("Coupon deleted successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to delete coupon."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Remove old inactive coupons
  const handleCleanup = async () => {
    const confirmed = window.confirm(
      "Permanently delete all old inactive coupons? Active and expired coupons will not be affected unless they were previously deactivated."
    );

    if (!confirmed) return;

    setCleaning(true);
    setError("");
    setSuccess("");

    try {
      const res = await axiosInstance.delete(
        "/coupons/inactive"
      );

      setSuccess(
        `${res.data.deletedCount} old inactive coupon(s) removed.`
      );

      fetchCoupons();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to remove inactive coupons."
      );
    } finally {
      setCleaning(false);
    }
  };

  // Copy coupon code
  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);

      setSuccess(`Coupon code "${code}" copied.`);
      setError("");

    } catch (err) {
      setError("Could not copy coupon code.");
    }
  };

  // Automatically determine expired status
  const isExpired = (coupon) =>
    Boolean(
      coupon.expiresAt &&
      new Date(coupon.expiresAt).getTime() <= now
    );

  // Hide previously deactivated coupons
  const visibleCoupons = coupons.filter(
    (coupon) => coupon.isActive
  );

  const inactiveCount = coupons.filter(
    (coupon) => !coupon.isActive
  ).length;

  const activeCount = visibleCoupons.filter(
    (coupon) => !isExpired(coupon)
  ).length;

  const expiredCount = visibleCoupons.filter(
    (coupon) => isExpired(coupon)
  ).length;

  // Search and filter
  const filteredCoupons = visibleCoupons.filter((coupon) => {
    const expired = isExpired(coupon);

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && !expired) ||
      (filter === "expired" && expired);

    const matchesSearch = coupon.code
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const busy = saving || cleaning || deletingId !== null;

  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Kolkata",
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-gray-900">
            Manage Coupons
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Create discount codes and manage promotional offers.
          </p>

        </div>

        <button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setShowForm(true);
              setError("");
              setSuccess("");
            }
          }}
          disabled={busy}
          className="flex items-center gap-2 bg-indigo-600 text-white rounded-xl px-5 py-3 text-sm font-semibold shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition"
        >

          {showForm ? (
            <>
              <X size={19} />
              Cancel
            </>
          ) : (
            <>
              <Plus size={19} />
              Create Coupon
            </>
          )}

        </button>

      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {[
          {
            label: "Total Coupons",
            count: visibleCoupons.length,
            icon: TicketPercent,
            color: "text-indigo-600",
            background: "bg-indigo-50",
          },
          {
            label: "Active Coupons",
            count: activeCount,
            icon: CheckCircle2,
            color: "text-green-600",
            background: "bg-green-50",
          },
          {
            label: "Expired Coupons",
            count: expiredCount,
            icon: Clock3,
            color: "text-amber-600",
            background: "bg-amber-50",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 flex items-center gap-4"
            >

              <div className={`${stat.background} ${stat.color} rounded-xl p-3`}>
                <Icon size={26} />
              </div>

              <div>

                <p className="text-sm text-gray-500">
                  {stat.label}
                </p>

                <p className={`text-2xl font-bold mt-1 ${stat.color}`}>
                  {loading ? "—" : stat.count}
                </p>

              </div>

            </div>
          );
        })}

      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-600"
        >

          <AlertCircle size={19} className="shrink-0" />

          {error}

        </div>
      )}

      {/* Success Message */}
      {success && (
        <div
          role="status"
          className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl p-4 text-sm text-green-700"
        >

          <CheckCircle2 size={20} />

          <span className="flex-1">{success}</span>

          <button
            onClick={() => setSuccess("")}
            aria-label="Dismiss notification"
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* Old inactive coupon cleanup */}
      {!loading && inactiveCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-amber-50 border border-amber-200 rounded-xl p-4">

          <div>

            <p className="font-semibold text-sm text-amber-800">
              Old Inactive Coupons Found
            </p>

            <p className="text-xs text-amber-700 mt-1">
              {inactiveCount} previously deactivated coupon(s)
              can be permanently removed.
            </p>

          </div>

          <button
            onClick={handleCleanup}
            disabled={busy}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-red-700 disabled:opacity-50"
          >

            {cleaning ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Trash2 size={16} />
            )}

            {cleaning
              ? "Removing..."
              : "Remove Inactive Coupons"}

          </button>

        </div>
      )}

      {/* Create Coupon Form */}
      {showForm && (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">

          <h2 className="flex items-center gap-3 text-xl font-bold text-gray-900 mb-6">

            <TicketPercent size={24} className="text-indigo-600" />

            Create New Coupon

          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            <fieldset
              disabled={saving}
              className="grid grid-cols-1 sm:grid-cols-2 gap-5 min-w-0"
            >

              {/* Coupon Code */}
              <div>

                <label
                  htmlFor="code"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Coupon Code
                </label>

                <input
                  id="code"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  placeholder="e.g. SAVE20"
                  required
                  className={`${inputStyle} uppercase`}
                />

              </div>

              {/* Discount Type */}
              <div>

                <label
                  htmlFor="discountType"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Discount Type
                </label>

                <select
                  id="discountType"
                  name="discountType"
                  value={formData.discountType}
                  onChange={handleChange}
                  className={inputStyle}
                >

                  <option value="percentage">
                    Percentage Discount (%)
                  </option>

                  <option value="flat">
                    Flat Discount (₹)
                  </option>

                </select>

              </div>

              {/* Discount Value */}
              <div>

                <label
                  htmlFor="discountValue"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Discount Value
                </label>

                <input
                  id="discountValue"
                  name="discountValue"
                  value={formData.discountValue}
                  onChange={handleChange}
                  placeholder={
                    formData.discountType === "percentage"
                      ? "e.g. 20"
                      : "e.g. 200"
                  }
                  type="number"
                  min="0.01"
                  max={
                    formData.discountType === "percentage"
                      ? 100
                      : undefined
                  }
                  step="0.01"
                  required
                  className={inputStyle}
                />

              </div>

              {/* Expiry Date */}
              <div>

                <label
                  htmlFor="expiresAt"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Expiry Date (Optional)
                </label>

                <input
                  id="expiresAt"
                  name="expiresAt"
                  value={formData.expiresAt}
                  onChange={handleChange}
                  type="date"
                  min={today}
                  className={inputStyle}
                />

                <p className="text-xs text-gray-500 mt-2">
                  Leave empty for no expiry.
                </p>

              </div>

            </fieldset>

            {/* Live Coupon Preview */}
            <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-violet-600 p-6 text-white">

              <p className="text-xs font-medium text-indigo-200">
                Live Coupon Preview
              </p>

              <h3 className="text-4xl font-extrabold mt-3">

                {formatDiscount(
                  formData.discountType,
                  formData.discountValue || 0
                )}

              </h3>

              <span className="inline-block px-4 py-2 mt-4 bg-white/20 border border-white/30 rounded-lg font-bold tracking-wider">
                {formData.code || "COUPON CODE"}
              </span>

            </div>

            {/* Form Buttons */}
            <div className="flex flex-wrap gap-3">

              <button
                type="submit"
                disabled={busy}
                className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:opacity-50"
              >

                {saving && (
                  <Loader2 size={17} className="animate-spin" />
                )}

                {saving ? "Creating..." : "Create Coupon"}

              </button>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="border border-gray-200 text-gray-600 px-5 py-3 rounded-xl text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>

            </div>

          </form>

        </section>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center justify-between gap-4">

        <div className="flex flex-wrap gap-2">

          {[
            { value: "all", label: "All Coupons" },
            { value: "active", label: "Active" },
            { value: "expired", label: "Expired" },
          ].map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition ${filter === item.value
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
                }`}
            >
              {item.label}
            </button>
          ))}

        </div>

        <div className="relative w-full sm:w-64">

          <Search
            size={19}
            className="absolute left-3 top-3 text-gray-400"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search coupon code..."
            aria-label="Search coupon code"
            className="w-full rounded-xl bg-gray-50 border border-gray-200 pl-10 pr-9 py-3 text-sm outline-none focus:border-indigo-500"
          />

          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
              className="absolute right-3 top-3 text-gray-400"
            >
              <X size={17} />
            </button>
          )}

        </div>

      </div>

      {/* Coupon Cards */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">

          <Loader2 className="w-9 h-9 text-indigo-600 animate-spin" />

          <p className="text-sm text-gray-500 mt-3">
            Loading coupons...
          </p>

        </div>
      ) : error && coupons.length === 0 ? (
        <div className="text-center bg-white rounded-2xl p-10">

          <button
            onClick={fetchCoupons}
            className="text-indigo-600 font-semibold"
          >
            Try Again
          </button>

        </div>
      ) : filteredCoupons.length === 0 ? (
        <div className="text-center bg-white rounded-2xl border border-gray-100 p-14">

          <TicketPercent
            size={48}
            className="mx-auto text-indigo-300 mb-4"
          />

          <h3 className="text-lg font-semibold text-gray-900">
            No coupons found
          </h3>

          <p className="text-sm text-gray-500 mt-2">
            Create a coupon or change your search filters.
          </p>

        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">

          {filteredCoupons.map((coupon) => {
            const expired = isExpired(coupon);

            return (
              <article
                key={coupon._id}
                className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-shadow flex flex-col"
              >

                {/* Coupon Banner */}
                <div className={`relative p-6 text-white overflow-hidden ${expired
                    ? "bg-gradient-to-r from-gray-500 to-gray-400"
                    : coupon.discountType === "percentage"
                      ? "bg-gradient-to-br from-indigo-700 to-indigo-500"
                      : "bg-gradient-to-br from-violet-700 to-purple-500"
                  }`}>

                  <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/10" />

                  <div className="relative">

                    <div className="flex items-center justify-between">

                      <TicketPercent size={28} />

                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${expired
                          ? "bg-amber-100 text-amber-700"
                          : "bg-green-100 text-green-700"
                        }`}>

                        {expired ? "Expired" : "Active"}

                      </span>

                    </div>

                    <h2 className="text-3xl font-extrabold mt-5">

                      {formatDiscount(
                        coupon.discountType,
                        coupon.discountValue
                      )}

                    </h2>

                    <p className="text-xs text-white/80 mt-2">

                      {coupon.discountType === "percentage"
                        ? "Percentage Discount"
                        : "Flat Amount Discount"}

                    </p>

                  </div>

                </div>

                {/* Coupon Details */}
                <div className="p-5 flex-1 flex flex-col gap-4">

                  {/* Coupon Code */}
                  <div className="bg-indigo-50 border border-dashed border-indigo-200 rounded-xl px-4 py-3 flex items-center gap-3">

                    <span className="flex-1 min-w-0 font-bold text-indigo-700 tracking-wider break-all">
                      {coupon.code}
                    </span>

                    {!expired && (
                      <button
                        onClick={() => handleCopy(coupon.code)}
                        title="Copy coupon code"
                        aria-label={`Copy ${coupon.code}`}
                        className="text-indigo-600 p-2 rounded-lg hover:bg-indigo-100"
                      >
                        <Copy size={18} />
                      </button>
                    )}

                  </div>

                  {/* Expiry */}
                  <div className="flex items-center gap-2 text-sm text-gray-500">

                    <CalendarDays size={18} />

                    {coupon.expiresAt ? (
                      <span>

                        {expired ? "Expired: " : "Expires: "}

                        {new Date(
                          coupon.expiresAt
                        ).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "Asia/Kolkata",
                        })}

                      </span>
                    ) : (
                      <span>No expiry date</span>
                    )}

                  </div>

                  {/* Delete Coupon */}
                  <div className="border-t border-gray-100 pt-4 mt-auto">

                    <button
                      onClick={() => handleDelete(coupon)}
                      disabled={busy}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-red-50 text-red-600 py-3 font-medium text-sm hover:bg-red-100 transition disabled:opacity-50"
                    >

                      {deletingId === coupon._id ? (
                        <Loader2
                          size={18}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={17} />
                      )}

                      {deletingId === coupon._id
                        ? "Deleting..."
                        : "Delete Coupon"}

                    </button>

                  </div>

                </div>

              </article>
            );
          })}

        </div>
      )}

    </div>
  );
}

export default AdminCoupons;