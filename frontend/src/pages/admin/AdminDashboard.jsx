import { useState, useEffect } from "react";
import axiosInstance from "../../api/axiosInstance";
import {
  IndianRupee,
  ShoppingBag,
  Clock3,
  Truck,
  PackageCheck,
  FlaskConical,
  TrendingUp,
  TriangleAlert,
  Package,
  RefreshCw,
  Loader2,
  CheckCircle2,
  ChartNoAxesCombined,
} from "lucide-react";

const formatPrice = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

const cardStyle =
  "bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6";

// Reusable analytics card
function StatCard({
  title,
  value,
  icon: Icon,
  color,
  background,
  description,
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 hover:shadow-md transition-shadow">

      <div className={`w-12 h-12 flex items-center justify-center rounded-xl ${background} ${color}`}>
        <Icon size={24} />
      </div>

      <p className="text-sm text-gray-500 font-medium mt-4">
        {title}
      </p>

      <p className={`text-2xl font-bold mt-1 break-words ${color}`}>
        {value}
      </p>

      {description && (
        <p className="text-xs text-gray-400 mt-2">
          {description}
        </p>
      )}

    </div>
  );
}

// Prepare all seven days, including days with no revenue
function getLastSevenDays(revenueOverTime) {
  const revenueMap = new Map(
    revenueOverTime.map((day) => [
      day._id,
      Number(day.revenue || 0),
    ])
  );

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();

    date.setUTCDate(date.getUTCDate() - (6 - index));

    const dateKey = date.toISOString().slice(0, 10);

    return {
      dateKey,
      label: date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
      revenue: revenueMap.get(dateKey) || 0,
    };
  });
}

// Order distribution doughnut chart
function OrderStatusChart({ ordersByStatus }) {
  const statuses = [
    {
      label: "Delivered",
      count: Number(ordersByStatus.delivered || 0),
      color: "#22c55e",
    },
    {
      label: "Pending",
      count: Number(ordersByStatus.pending || 0),
      color: "#f59e0b",
    },
    {
      label: "Shipped",
      count: Number(ordersByStatus.shipped || 0),
      color: "#3b82f6",
    },
  ];

  const total = statuses.reduce(
    (sum, status) => sum + status.count,
    0
  );

  const deliveredPercentage =
    total > 0 ? (statuses[0].count / total) * 100 : 0;

  const pendingPercentage =
    total > 0 ? (statuses[1].count / total) * 100 : 0;

  const pendingEnd =
    deliveredPercentage + pendingPercentage;

  const chartBackground =
    total > 0
      ? `conic-gradient(
          #22c55e 0% ${deliveredPercentage}%,
          #f59e0b ${deliveredPercentage}% ${pendingEnd}%,
          #3b82f6 ${pendingEnd}% 100%
        )`
      : "#e5e7eb";

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-5">

      {/* Doughnut Chart */}
      <div
        role="img"
        aria-label={`Delivered: ${statuses[0].count}, Pending: ${statuses[1].count}, Shipped: ${statuses[2].count}`}
        className="relative w-44 h-44 shrink-0 rounded-full flex items-center justify-center"
        style={{ background: chartBackground }}
      >

        <div className="w-[76%] h-[76%] bg-white rounded-full flex flex-col items-center justify-center">

          <p className="text-3xl font-bold text-gray-900">
            {total}
          </p>

          <p className="text-xs text-gray-500 mt-1">
            Real Orders
          </p>

        </div>

      </div>

      {/* Chart Legend */}
      <div className="flex-1 w-full space-y-4">

        {statuses.map((status) => (
          <div
            key={status.label}
            className="flex items-center justify-between gap-3"
          >

            <div className="flex items-center gap-2">

              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: status.color }}
              />

              <span className="text-sm text-gray-600">
                {status.label}
              </span>

            </div>

            <div className="flex items-center gap-3">

              <span className="font-semibold text-gray-900">
                {status.count}
              </span>

              <span className="text-xs text-gray-400 w-12 text-right">
                {total > 0
                  ? ((status.count / total) * 100).toFixed(1)
                  : "0.0"}
                %
              </span>

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}

// Revenue chart
function RevenueChart({ revenueOverTime }) {
  const days = getLastSevenDays(revenueOverTime);

  const highestRevenue = Math.max(
    ...days.map((day) => day.revenue),
    1
  );

  const weeklyRevenue = days.reduce(
    (sum, day) => sum + day.revenue,
    0
  );

  return (
    <div>

      <p className="text-sm text-gray-500 mt-1">
        Total for the last 7 days
      </p>

      <p className="text-2xl font-bold text-indigo-600 mt-2">
        {formatPrice(weeklyRevenue)}
      </p>

      <div className="flex items-end gap-2 sm:gap-3 h-48 mt-7">

        {days.map((day) => (
          <div
            key={day.dateKey}
            tabIndex={0}
            aria-label={`${day.label}: ${formatPrice(day.revenue)}`}
            className="group flex-1 min-w-0 h-full flex flex-col items-center justify-end outline-none"
          >

            <div className="relative w-full flex-1 flex items-end justify-center">

              {/* Revenue Bar */}
              <div
                className={`w-full max-w-12 rounded-t-lg transition-all ${day.revenue > 0
                    ? "bg-gradient-to-t from-indigo-600 to-violet-400 group-hover:opacity-80"
                    : "bg-gray-200"
                  }`}
                style={{
                  height:
                    day.revenue > 0
                      ? `${(day.revenue / highestRevenue) * 100}%`
                      : "3px",
                }}
                title={formatPrice(day.revenue)}
              />

              {/* Hover Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block group-focus:block whitespace-nowrap bg-gray-900 text-white text-xs rounded-lg px-2 py-1 z-10">
                {formatPrice(day.revenue)}
              </div>

            </div>

            <span className="text-[10px] sm:text-xs text-gray-500 mt-3 whitespace-nowrap">
              {day.label}
            </span>

          </div>
        ))}

      </div>

    </div>
  );
}

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await axiosInstance.get("/admin/analytics");
      setAnalytics(res.data);
    } catch (err) {
      setError("Failed to load analytics.");
    } finally {
      setLoading(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">

        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />

        <p className="text-gray-500 mt-4">
          Loading dashboard analytics...
        </p>

      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="p-6">

        <div className="bg-white rounded-2xl border border-red-100 p-8 text-center">

          <TriangleAlert
            size={40}
            className="text-red-400 mx-auto mb-4"
          />

          <p className="text-red-600 font-medium">
            {error}
          </p>

          <button
            onClick={fetchAnalytics}
            className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

        </div>

      </div>
    );
  }

  if (!analytics) return null;

  const {
    totalRevenue = 0,
    totalOrders = 0,
    totalDemoOrders = 0,
    ordersByStatus = {},
    topProducts = [],
    lowStockProducts = [],
    revenueOverTime = [],
  } = analytics;

  const maxUnitsSold = Math.max(
    ...topProducts.map((product) => product.totalSold),
    1
  );

  const statCards = [
    {
      title: "Total Revenue",
      value: formatPrice(totalRevenue),
      icon: IndianRupee,
      color: "text-green-600",
      background: "bg-green-50",
    },
    {
      title: "Real Orders",
      value: totalOrders,
      icon: ShoppingBag,
      color: "text-indigo-600",
      background: "bg-indigo-50",
    },
    {
      title: "Demo Orders",
      value: totalDemoOrders,
      icon: FlaskConical,
      color: "text-violet-600",
      background: "bg-violet-50",
      description: "Test transactions only",
    },
    {
      title: "Pending Orders",
      value: ordersByStatus.pending || 0,
      icon: Clock3,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
    {
      title: "Shipped Orders",
      value: ordersByStatus.shipped || 0,
      icon: Truck,
      color: "text-blue-600",
      background: "bg-blue-50",
    },
    {
      title: "Delivered Orders",
      value: ordersByStatus.delivered || 0,
      icon: PackageCheck,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-7">

      {/* Dashboard Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold text-gray-900">
            Admin Dashboard
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Monitor your store performance and orders.
          </p>

        </div>

        <button
          onClick={fetchAnalytics}
          className="flex items-center gap-2 bg-white border border-indigo-100 text-indigo-600 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-indigo-50 transition"
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>

      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4">

        {statCards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}

      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Order Distribution */}
        <section className={cardStyle}>

          <div className="flex items-center gap-3 mb-4">

            <div className="bg-indigo-50 text-indigo-600 rounded-xl p-2.5">
              <ChartNoAxesCombined size={23} />
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              Orders by Status
            </h2>

          </div>

          <OrderStatusChart
            ordersByStatus={ordersByStatus}
          />

        </section>

        {/* Revenue Chart */}
        <section className={cardStyle}>

          <div className="flex items-center gap-3 mb-4">

            <div className="bg-green-50 text-green-600 rounded-xl p-2.5">
              <TrendingUp size={23} />
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              Revenue Overview
            </h2>

          </div>

          <RevenueChart
            revenueOverTime={revenueOverTime}
          />

        </section>

      </div>

      {/* Products and Stock */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Top-Selling Products */}
        <section className={cardStyle}>

          <div className="flex items-center gap-3 mb-6">

            <div className="bg-indigo-50 text-indigo-600 rounded-xl p-2.5">
              <TrendingUp size={23} />
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              Top-Selling Products
            </h2>

          </div>

          {topProducts.length === 0 ? (
            <p className="text-sm text-gray-500">
              No sales data yet.
            </p>
          ) : (
            <div className="space-y-6">

              {topProducts.map((product, index) => (
                <div key={product._id}>

                  <div className="flex justify-between items-center gap-3 mb-2">

                    <div className="flex items-center gap-3 min-w-0">

                      <span className="shrink-0 w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 text-xs font-semibold flex items-center justify-center">
                        {index + 1}
                      </span>

                      <span className="text-sm font-medium text-gray-700 break-words">
                        {product.name}
                      </span>

                    </div>

                    <span className="text-sm font-semibold text-indigo-600 whitespace-nowrap">
                      {product.totalSold} sold
                    </span>

                  </div>

                  <div className="w-full bg-indigo-50 rounded-full h-2.5 overflow-hidden">

                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-400"
                      style={{
                        width: `${(product.totalSold / maxUnitsSold) * 100}%`,
                      }}
                    />

                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

        {/* Low Stock Alerts */}
        <section className={cardStyle}>

          <div className="flex items-center justify-between flex-wrap gap-3 mb-6">

            <div className="flex items-center gap-3">

              <div className="bg-amber-50 text-amber-600 rounded-xl p-2.5">
                <TriangleAlert size={23} />
              </div>

              <h2 className="text-lg font-semibold text-gray-900">
                Low Stock Alerts
              </h2>

            </div>

            <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-3 py-1.5 rounded-full">
              {lowStockProducts.length} Products
            </span>

          </div>

          {lowStockProducts.length === 0 ? (
            <div className="bg-green-50 rounded-xl p-6 text-center">

              <CheckCircle2
                size={35}
                className="text-green-500 mx-auto mb-3"
              />

              <p className="text-sm text-green-700 font-medium">
                All products are well stocked.
              </p>

            </div>
          ) : (
            <div className="space-y-3">

              {lowStockProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between gap-3 bg-gray-50 rounded-xl p-3"
                >

                  <div className="flex items-center gap-3 min-w-0">

                    <div className="shrink-0 bg-amber-100 text-amber-600 rounded-xl p-2.5">
                      <Package size={20} />
                    </div>

                    <div className="min-w-0">

                      <p className="text-sm font-medium text-gray-900 break-words">
                        {product.name}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {product.stock === 0
                          ? "Out of stock"
                          : "Restock recommended"}
                      </p>

                    </div>

                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${product.stock <= 5
                        ? "bg-red-100 text-red-600"
                        : "bg-amber-100 text-amber-700"
                      }`}
                  >
                    {product.stock} left
                  </span>

                </div>
              ))}

            </div>
          )}

        </section>

      </div>

    </div>
  );
}

export default AdminDashboard;