import { useState, useEffect, useRef } from "react";
import axiosInstance from "../../api/axiosInstance";
import {
  ShoppingBag,
  FlaskConical,
  Search,
  Package,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  X,
} from "lucide-react";

const LIMIT = 10;

const paymentLabels = {
  card: "Credit / Debit Card",
  upi: "UPI",
  netbanking: "Net Banking",
  upi_netbanking: "UPI / Net Banking",
  cod: "Cash on Delivery",
};

const statusStyles = {
  pending: "bg-amber-100 text-amber-700",
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-green-100 text-green-700",
};

const formatPrice = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

function PaymentBadge({ order }) {
  if (order.isDemoPayment) {
    return (
      <span
        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${order.demoPaymentStatus === "success"
          ? "bg-green-100 text-green-700"
          : "bg-amber-100 text-amber-700"
          }`}
      >
        {order.demoPaymentStatus === "success"
          ? "Payment Successful (test)"
          : "Payment Pending (test)"}
      </span>
    );
  }

  if (order.isPaid) {
    return (
      <span className="inline-block bg-green-100 text-green-700 rounded-full px-3 py-1 text-xs font-semibold">
        Paid
      </span>
    );
  }

  if (order.paymentMethod === "cod") {
    return (
      <span className="inline-block bg-amber-100 text-amber-700 rounded-full px-3 py-1 text-xs font-semibold">
        Pay on Delivery
      </span>
    );
  }

  return (
    <span className="inline-block bg-red-100 text-red-600 rounded-full px-3 py-1 text-xs font-semibold">
      Payment Pending
    </span>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [orderFilter, setOrderFilter] = useState("all");

  const [totalOrders, setTotalOrders] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const nextPageRef = useRef(1);
  const fetchingRef = useRef(false);
  const loadMoreRef = useRef(null);

  useEffect(() => {
    fetchOrders(true);
  }, []);

  // Automatically load more orders on scroll
  useEffect(() => {
    if (
      loading ||
      loadingMore ||
      !hasMore ||
      updatingId ||
      error
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchOrders(false);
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

  }, [loading, loadingMore, hasMore, updatingId, error]);

  // Fetch orders with infinite scrolling
  const fetchOrders = async (reset = false) => {
    if (fetchingRef.current) return;

    fetchingRef.current = true;

    const requestPage = reset ? 1 : nextPageRef.current;

    if (reset) {
      setLoading(true);
      setHasMore(true);
      nextPageRef.current = 1;
    } else {
      setLoadingMore(true);
    }

    setError("");

    try {
      const res = await axiosInstance.get("/orders", {
        params: {
          page: requestPage,
          limit: LIMIT,
        },
      });

      const newOrders = res.data.orders || [];

      setOrders((prev) => {
        if (reset) return newOrders;

        const existingIds = new Set(
          prev.map((order) => order._id)
        );

        return [
          ...prev,
          ...newOrders.filter(
            (order) => !existingIds.has(order._id)
          ),
        ];
      });

      setTotalOrders(res.data.totalOrders ?? null);

      setHasMore(
        requestPage < (res.data.totalPages || 1)
      );

      nextPageRef.current = requestPage + 1;

    } catch (err) {
      setError("Failed to load orders.");

      if (reset) {
        setOrders([]);
      }
    } finally {
      fetchingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Update order status
  const handleStatusChange = async (orderId, newStatus) => {
    const selectedOrder = orders.find(
      (order) => order._id === orderId
    );

    // Test orders use the same controls for simulated tracking.
    if (!selectedOrder) return;

    if (updatingId || selectedOrder.status === newStatus) return;

    setUpdatingId(orderId);
    setError("");
    setSuccess("");

    try {
      const res = await axiosInstance.put(
        `/orders/${orderId}/status`,
        { status: newStatus }
      );

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId
            ? {
              ...order,
              status: res.data.status,
              isPaid: res.data.isPaid ?? order.isPaid,
            }
            : order
        )
      );

      setSuccess(selectedOrder.isDemoPayment
        ? "Test tracking status updated successfully."
        : "Order status updated successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Current-page statistics
  const realOrders = orders.filter(
    (order) => !order.isDemoPayment
  ).length;

  const demoOrders = orders.filter(
    (order) => order.isDemoPayment
  ).length;

  // Search and filter current page
  const filteredOrders = orders.filter((order) => {
    const matchesType =
      orderFilter === "all" ||
      (orderFilter === "real" && !order.isDemoPayment) ||
      (orderFilter === "demo" && order.isDemoPayment);

    const query = searchTerm.trim().toLowerCase();

    const matchesSearch =
      !query ||
      order._id.toLowerCase().includes(query.replace(/^#/, "")) ||
      (order.user?.name || "").toLowerCase().includes(query) ||
      (order.user?.email || "").toLowerCase().includes(query);

    return matchesType && matchesSearch;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-gray-900">
            Manage Orders
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Monitor payments, manage customer deliveries and test order tracking.
          </p>

        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={loading || updatingId !== null}
          className="flex items-center gap-2 bg-white border border-indigo-100 text-indigo-600 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-indigo-50 disabled:opacity-50"
        >

          <RefreshCw size={17} />

          Refresh Orders

        </button>

      </div>

      {/* Order Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {[
          {
            label:
              totalOrders !== null
                ? "Total Orders"
                : "Orders — Loaded",
            value: totalOrders ?? orders.length,
            icon: ShoppingBag,
            color: "text-indigo-600",
            background: "bg-indigo-50",
          },
          {
            label: "Real Orders — Loaded",
            value: realOrders,
            icon: Package,
            color: "text-green-600",
            background: "bg-green-50",
          },
          {
            label: "Test Orders — Loaded",
            value: demoOrders,
            icon: FlaskConical,
            color: "text-violet-600",
            background: "bg-violet-50",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4"
            >

              <div className={`${stat.background} ${stat.color} rounded-xl p-3`}>

                <Icon size={26} />

              </div>

              <div>

                <p className="text-sm text-gray-500">
                  {stat.label}
                </p>

                <p className={`text-2xl font-bold mt-1 ${stat.color}`}>
                  {loading ? "—" : stat.value}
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
          className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
        >

          <AlertCircle size={19} className="shrink-0" />

          {error}

        </div>
      )}

      {/* Success Message */}
      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl bg-green-50 border border-green-100 p-4 text-sm text-green-700"
        >

          <CheckCircle2 size={20} />

          <span className="flex-1">{success}</span>

          <button
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* Orders Table */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

        {/* Filters and Search */}
        <div className="p-5 border-b border-gray-100 space-y-4">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div className="flex flex-wrap gap-2">

              {[
                { value: "all", label: "All Orders" },
                { value: "real", label: "Real Orders" },
                { value: "demo", label: "Test Orders" },
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setOrderFilter(filter.value)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${orderFilter === filter.value
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
                    }`}
                >
                  {filter.label}
                </button>
              ))}

            </div>

            <div className="relative w-full sm:w-72">

              <Search
                size={19}
                className="absolute top-3.5 left-4 text-gray-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Customer name or order ID..."
                aria-label="Search loaded orders"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-11 pr-10 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />

              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className="absolute top-3.5 right-3 text-gray-400"
                >
                  <X size={18} />
                </button>
              )}

            </div>

          </div>

          <p className="text-xs text-gray-400">
            Search and filters apply to loaded orders. Test tracking does not trigger physical delivery.
          </p>

        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">

            <Loader2 className="w-9 h-9 text-indigo-600 animate-spin" />

            <p className="text-sm text-gray-500 mt-3">
              Loading orders...
            </p>

          </div>
        ) : error && orders.length === 0 ? (
          <div className="py-12 text-center">

            <button
              onClick={() => fetchOrders(true)}
              className="inline-flex items-center gap-2 text-indigo-600 font-medium"
            >
              <RefreshCw size={17} />
              Try Again
            </button>

          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 text-center">

            <ShoppingBag
              size={45}
              className="mx-auto text-indigo-300 mb-4"
            />

            <h3 className="font-semibold text-gray-900">
              No matching orders
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              Try changing your search or order filter.
            </p>

            <button
              onClick={() => {
                setSearchTerm("");
                setOrderFilter("all");
              }}
              className="text-indigo-600 font-medium text-sm mt-4 hover:underline"
            >
              Clear Filters
            </button>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[900px] text-sm">

              <thead className="bg-gray-50 text-gray-500">

                <tr className="text-left">

                  {[
                    "Order ID",
                    "Customer",
                    "Items",
                    "Amount",
                    "Payment",
                    "Status",
                    "Placed On",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-4 font-medium whitespace-nowrap"
                    >
                      {heading}
                    </th>
                  ))}

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="align-top hover:bg-indigo-50/30 transition-colors"
                  >

                    {/* Order ID */}
                    <td className="p-4">

                      <p
                        title={order._id}
                        className="font-semibold text-gray-900 whitespace-nowrap"
                      >
                        #{order._id.slice(-8).toUpperCase()}
                      </p>



                    </td>

                    {/* Customer */}
                    <td className="p-4">

                      <p className="font-semibold text-gray-900">
                        {order.user?.name || "Unknown"}
                      </p>

                      <p className="text-xs text-gray-500 mt-1 break-all">
                        {order.user?.email}
                      </p>

                    </td>

                    {/* Products */}
                    <td className="p-4">

                      <div className="space-y-2">

                        {order.orderItems.map((item) => (
                          <div
                            key={item._id || item.product}
                            className="flex items-center gap-2"
                          >

                            <div className="w-9 h-9 shrink-0 rounded-lg bg-gray-50 overflow-hidden flex items-center justify-center">

                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <Package
                                  size={17}
                                  className="text-gray-300"
                                />
                              )}

                            </div>

                            <div>

                              <p className="text-xs font-medium text-gray-700">
                                {item.name}
                              </p>

                              <p className="text-xs text-gray-400">
                                Qty: {item.quantity}
                              </p>

                            </div>

                          </div>
                        ))}

                      </div>

                    </td>

                    {/* Order Amount */}
                    <td className="p-4">

                      <p className="font-bold text-indigo-600 whitespace-nowrap">
                        {formatPrice(order.totalPrice)}
                      </p>

                      {order.isDemoPayment && (
                        <p className="text-xs text-gray-400 mt-1">
                          Test total
                        </p>
                      )}

                    </td>

                    {/* Payment */}
                    <td className="p-4">

                      <p className="text-sm font-medium text-gray-800">
                        {paymentLabels[order.paymentMethod] ||
                          "Unknown"}
                      </p>

                      {order.paymentProvider && order.paymentMethod !== "card" && (
                        <p className="text-xs text-gray-500 mt-1">
                          {order.paymentProvider}
                        </p>
                      )}

                      <div className="mt-2">
                        <PaymentBadge order={order} />
                      </div>

                    </td>

                    {/* Delivery Status */}
                    <td className="p-4">

                        <div>

                          <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[order.status] ||
                            "bg-gray-100 text-gray-600"
                            }`}>
                            {order.status}
                          </span>

                          {order.isDemoPayment && (
                            <p className="text-xs text-gray-500 mt-2">
                              Test tracking · no physical delivery
                            </p>
                          )}

                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(
                                order._id,
                                e.target.value
                              )
                            }
                            disabled={updatingId !== null}
                            aria-label={`Update ${order.isDemoPayment ? "test tracking" : "order"} ${order._id} status`}
                            className="block mt-3 w-full min-w-28 rounded-lg border border-gray-200 bg-gray-50 px-2 py-2 text-xs text-gray-700 outline-none focus:border-indigo-500 disabled:opacity-50"
                          >

                            <option value="pending">
                              Pending
                            </option>

                            <option value="shipped">
                              Shipped
                            </option>

                            <option value="delivered">
                              Delivered
                            </option>

                          </select>

                          {updatingId === order._id && (
                            <p className="flex items-center gap-1 text-xs text-indigo-600 mt-2">
                              <Loader2
                                size={13}
                                className="animate-spin"
                              />
                              Updating...
                            </p>
                          )}

                        </div>

                    </td>

                    {/* Order Date */}
                    <td className="p-4 text-xs text-gray-500 whitespace-nowrap">

                      {new Date(
                        order.createdAt
                      ).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

        {/* Infinite Scrolling */}
        {!loading && (
          <div
            ref={loadMoreRef}
            className="border-t border-gray-100 px-5 py-6 text-center"
          >

            {error && hasMore ? (
              <button
                onClick={() => fetchOrders(orders.length === 0)}
                className="text-indigo-600 font-medium text-sm hover:underline"
              >
                Retry Loading Orders
              </button>
            ) : loadingMore ? (
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500">

                <Loader2
                  size={20}
                  className="text-indigo-600 animate-spin"
                />

                Loading more orders...

              </div>
            ) : hasMore ? (
              <p className="text-sm text-gray-500">
                Scroll down to load more orders
              </p>
            ) : (
              <div className="flex flex-col items-center gap-2">

                <CheckCircle2
                  size={23}
                  className="text-green-500"
                />

                <p className="text-sm text-gray-500">
                  All orders loaded
                </p>

              </div>
            )}

            <p className="text-xs text-gray-400 mt-3">
              Loaded {orders.length}
              {totalOrders !== null ? ` of ${totalOrders}` : ""}
              {" orders"}
            </p>

          </div>
        )}
      </section>

    </div>
  );
}

export default AdminOrders;