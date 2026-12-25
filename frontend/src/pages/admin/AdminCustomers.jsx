import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import {
  Users,
  UserRound,
  Search,
  Eye,
  Loader2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";

const LIMIT = 10;

const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatPrice = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const getInitials = (name) =>
  (name || "Customer")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

const avatarColors = [
  "bg-indigo-100 text-indigo-700",
  "bg-violet-100 text-violet-700",
  "bg-green-100 text-green-700",
  "bg-pink-100 text-pink-700",
  "bg-blue-100 text-blue-700",
  "bg-amber-100 text-amber-700",
];

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [totalCustomers, setTotalCustomers] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const nextPageRef = useRef(1);
  const fetchingRef = useRef(false);
  const loadMoreRef = useRef(null);

  // Initial loading
  useEffect(() => {
    fetchCustomers(true);
  }, []);

  // Infinite scrolling
  useEffect(() => {
    if (loading || loadingMore || !hasMore || error) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchCustomers(false);
        }
      },
      {
        rootMargin: "200px",
      }
    );

    const target = loadMoreRef.current;

    if (target) {
      observer.observe(target);
    }

    return () => observer.disconnect();

  }, [loading, loadingMore, hasMore, error, searchTerm]);

  // Fetch customers
  const fetchCustomers = async (reset = false) => {
    if (fetchingRef.current) return;

    fetchingRef.current = true;

    const requestPage = reset ? 1 : nextPageRef.current;

    if (reset) {
      setLoading(true);
      nextPageRef.current = 1;
      setHasMore(true);
    } else {
      setLoadingMore(true);
    }

    setError("");

    try {
      const res = await axiosInstance.get("/admin/customers", {
        params: {
          page: requestPage,
          limit: LIMIT,
        },
      });

      const newCustomers = res.data.customers || [];

      setCustomers((prev) => {
        if (reset) return newCustomers;

        const existingIds = new Set(
          prev.map((customer) => customer._id)
        );

        return [
          ...prev,
          ...newCustomers.filter(
            (customer) => !existingIds.has(customer._id)
          ),
        ];
      });

      setTotalCustomers(res.data.totalCustomers ?? null);

      setHasMore(
        requestPage < (res.data.totalPages || 1)
      );

      nextPageRef.current = requestPage + 1;

    } catch (err) {
      setError("Failed to load customers.");

      if (reset) {
        setCustomers([]);
      }

    } finally {
      fetchingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Customer search
  const filteredCustomers = customers.filter((customer) => {
    const query = searchTerm.trim().toLowerCase();

    return (
      (customer.name || "").toLowerCase().includes(query) ||
      (customer.email || "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-gray-900">
            Manage Customers
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            View customer information and purchase history.
          </p>

        </div>

        <button
          onClick={() => fetchCustomers(true)}
          disabled={loading || loadingMore}
          className="flex items-center gap-2 bg-white border border-indigo-100 text-indigo-600 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-indigo-50 disabled:opacity-50 transition"
        >

          <RefreshCw size={17} />

          Refresh Customers

        </button>

      </div>

      {/* Customer Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">

          <div className="bg-indigo-50 text-indigo-600 rounded-xl p-3">
            <Users size={27} />
          </div>

          <div>

            <p className="text-sm text-gray-500">
              {totalCustomers !== null
                ? "Total Customers"
                : "Loaded Customers"}
            </p>

            <p className="text-2xl font-bold text-indigo-600 mt-1">
              {loading
                ? "—"
                : totalCustomers ?? customers.length}
            </p>

          </div>

        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">

          <div className="bg-green-50 text-green-600 rounded-xl p-3">
            <UserRound size={27} />
          </div>

          <div>

            <p className="text-sm text-gray-500">
              Customers Loaded
            </p>

            <p className="text-2xl font-bold text-green-600 mt-1">
              {loading ? "—" : customers.length}
            </p>

          </div>

        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">

          <div className="bg-violet-50 text-violet-600 rounded-xl p-3">
            <Search size={27} />
          </div>

          <div>

            <p className="text-sm text-gray-500">
              Search Results
            </p>

            <p className="text-2xl font-bold text-violet-600 mt-1">
              {loading ? "—" : filteredCustomers.length}
            </p>

          </div>

        </div>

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

      {/* Customer Directory */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

        {/* Search Header */}
        <div className="p-5 border-b border-gray-100">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">

              <Users size={22} className="text-indigo-600" />

              Customer Directory

            </h2>

            <div className="relative w-full sm:w-72">

              <Search
                size={19}
                className="absolute left-4 top-3.5 text-gray-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
                placeholder="Search name or email..."
                aria-label="Search loaded customers"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-10 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />

              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-3 text-gray-400"
                >
                  <X size={18} />
                </button>
              )}

            </div>

          </div>

          {searchTerm && hasMore && (
            <p className="text-xs text-gray-400 mt-3">
              Search covers loaded customers. More customers
              are included as they load.
            </p>
          )}

        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">

            <Loader2 className="w-9 h-9 text-indigo-600 animate-spin" />

            <p className="text-sm text-gray-500 mt-4">
              Loading customers...
            </p>

          </div>
        ) : error && customers.length === 0 ? (
          <div className="text-center py-12">

            <button
              onClick={() => fetchCustomers(true)}
              className="text-indigo-600 font-semibold"
            >
              Try Again
            </button>

          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="text-center py-16">

            <Users
              size={48}
              className="text-indigo-300 mx-auto mb-4"
            />

            <h3 className="font-semibold text-gray-900">
              {searchTerm
                ? "No matching customers"
                : "No customers yet"}
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              {searchTerm
                ? "Try a different name or email."
                : "Registered customers will appear here."}
            </p>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-sm">

              <thead className="bg-gray-50 text-gray-500">

                <tr className="text-left">

                  <th className="px-5 py-4 font-medium">
                    Customer
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Joined
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Last Updated
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Orders
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Total Spent
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Action
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredCustomers.map((customer, index) => (
                  <tr
                    key={customer._id}
                    className="hover:bg-indigo-50/30 transition-colors"
                  >

                    {/* Customer Name and Avatar */}
                    <td className="p-5">

                      <div className="flex items-center gap-3">

                        {customer.profilePicture ? (
                          <img
                            src={customer.profilePicture}
                            alt={customer.name}
                            className="w-11 h-11 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <div className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${avatarColors[index % avatarColors.length]
                            }`}>

                            {getInitials(customer.name)}

                          </div>
                        )}

                        <div>

                          <p className="font-semibold text-gray-900">
                            {customer.name}
                          </p>

                          <p className="text-xs text-gray-500 mt-1 break-all">
                            {customer.email}
                          </p>

                        </div>

                      </div>

                    </td>

                    {/* Joined Date */}
                    <td className="p-5 text-gray-600 whitespace-nowrap">

                      {formatDate(customer.createdAt)}

                    </td>

                    {/* Updated Date */}
                    <td className="p-5 text-gray-500 whitespace-nowrap">

                      {formatDate(customer.updatedAt)}

                    </td>

                    {/* Order Count */}
                    <td className="p-5">

                      <span className="inline-block bg-indigo-50 text-indigo-600 font-semibold px-3 py-1.5 rounded-full text-xs">

                        {customer.totalOrders ?? 0}

                      </span>

                    </td>

                    {/* Total Spent */}
                    <td className="p-5 font-semibold text-green-600 whitespace-nowrap">

                      {formatPrice(customer.totalSpent)}

                    </td>

                    {/* View Customer */}
                    <td className="p-5">

                      <Link
                        to={`/admin/customers/${customer._id}`}
                        className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 font-semibold rounded-xl px-3 py-2.5 text-xs hover:bg-indigo-100 transition"
                      >

                        <Eye size={17} />

                        View Details

                      </Link>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

        {/* Infinite Scroll */}
        {!loading && (
          <div
            ref={loadMoreRef}
            className="text-center border-t border-gray-100 p-6"
          >

            {error ? (
              <button
                onClick={() =>
                  fetchCustomers(customers.length === 0)
                }
                className="text-indigo-600 text-sm font-semibold hover:underline"
              >
                Retry Loading Customers
              </button>
            ) : loadingMore ? (
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500">

                <Loader2
                  size={20}
                  className="text-indigo-600 animate-spin"
                />

                Loading more customers...

              </div>
            ) : hasMore ? (
              <p className="text-sm text-gray-500">
                Scroll down to load more customers
              </p>
            ) : (
              <div className="flex flex-col items-center gap-2">

                <CheckCircle2
                  size={23}
                  className="text-green-500"
                />

                <p className="text-sm text-gray-500">
                  All customers loaded
                </p>

              </div>
            )}

            <p className="text-xs text-gray-400 mt-3">

              Loaded {customers.length}

              {totalCustomers !== null
                ? ` of ${totalCustomers}`
                : ""}

              {" customers"}

            </p>

          </div>
        )}

      </section>

    </div>
  );
}

export default AdminCustomers;