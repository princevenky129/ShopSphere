import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import {
  ArrowLeft,
  UserRound,
  Mail,
  CalendarDays,
  ShoppingBag,
  FlaskConical,
  IndianRupee,
  MapPin,
  Phone,
  Package,
  CreditCard,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const statusStyles = {
  pending: "bg-amber-100 text-amber-700",
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-green-100 text-green-700",
};

const paymentLabels = {
  card: "Credit / Debit Card",
  upi: "UPI",
  netbanking: "Net Banking",
  upi_netbanking: "UPI / Net Banking",
  cod: "Cash on Delivery",
};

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

function AdminCustomerDetail() {
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderFilter, setOrderFilter] = useState("all");

  useEffect(() => {
    setOrderFilter("all");
    fetchDetail();
  }, [id]);

  // Fetch customer details
  const fetchDetail = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await axiosInstance.get(
        `/admin/customers/${id}`
      );

      setData(res.data);

    } catch (err) {
      setError("Failed to load customer details.");
    } finally {
      setLoading(false);
    }
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">

        <Loader2 className="w-9 h-9 text-indigo-600 animate-spin" />

        <p className="text-sm text-gray-500 mt-4">
          Loading customer details...
        </p>

      </div>
    );
  }

  // Error Screen
  if (error || !data) {
    return (
      <div className="p-6">

        <Link
          to="/admin/customers"
          className="inline-flex items-center gap-2 text-indigo-600 text-sm font-semibold mb-5"
        >
          <ArrowLeft size={18} />
          Back to Customers
        </Link>

        <div className="bg-white rounded-2xl p-10 text-center">

          <AlertCircle
            size={40}
            className="mx-auto text-red-400 mb-4"
          />

          <p className="text-red-600 text-sm">
            {error || "Customer details unavailable."}
          </p>

          <button
            onClick={fetchDetail}
            className="inline-flex items-center gap-2 bg-indigo-600 text-white rounded-xl px-5 py-2.5 mt-4 text-sm font-medium"
          >
            <RefreshCw size={17} />
            Try Again
          </button>

        </div>

      </div>
    );
  }

  const {
    customer,
    orders = [],
  } = data;

  const addresses = customer.addresses || [];

  // Separate real and demo orders
  const realOrders = orders.filter(
    (order) => !order.isDemoPayment
  );

  const demoOrders = orders.filter(
    (order) => order.isDemoPayment
  );

  // Exclude demo payments and unpaid orders from spending
  const realTotalSpent = realOrders
    .filter((order) => order.isPaid)
    .reduce(
      (sum, order) => sum + Number(order.totalPrice || 0),
      0
    );

  // Order history filter
  const filteredOrders = orders.filter((order) => {
    if (orderFilter === "real") {
      return !order.isDemoPayment;
    }

    if (orderFilter === "demo") {
      return order.isDemoPayment;
    }

    return true;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">

      {/* Back Navigation */}
      <Link
        to="/admin/customers"
        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
      >
        <ArrowLeft size={18} />
        Back to Customers
      </Link>

      {/* Customer Profile Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 sm:p-8 text-white shadow-lg">

        <div className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-white/10" />

        <div className="relative flex flex-col sm:flex-row items-center sm:text-left text-center gap-5">

          {customer.profilePicture ? (
            <img
              src={customer.profilePicture}
              alt={customer.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-white/40 shadow-lg"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-white/20 border-4 border-white/30 flex items-center justify-center text-4xl font-bold">

              {customer.name?.[0]?.toUpperCase() || "C"}

            </div>
          )}

          <div className="min-w-0">

            <h1 className="text-3xl font-bold break-words">
              {customer.name}
            </h1>

            <p className="flex items-center justify-center sm:justify-start gap-2 text-sm text-indigo-100 mt-3 break-all">

              <Mail size={17} className="shrink-0" />

              {customer.email}

            </p>

            <p className="flex items-center justify-center sm:justify-start gap-2 text-xs text-indigo-200 mt-2">

              <CalendarDays size={15} />

              Member since {formatDate(customer.createdAt)}

            </p>

          </div>

        </div>

      </section>

      {/* Customer Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {[
          {
            label: "Real Orders",
            value: realOrders.length,
            icon: ShoppingBag,
            color: "text-indigo-600",
            background: "bg-indigo-50",
          },
          {
            label: "Demo Orders",
            value: demoOrders.length,
            icon: FlaskConical,
            color: "text-violet-600",
            background: "bg-violet-50",
          },
          {
            label: "Total Spent",
            value: formatPrice(realTotalSpent),
            icon: IndianRupee,
            color: "text-green-600",
            background: "bg-green-50",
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
                  {stat.value}
                </p>

              </div>

            </div>
          );
        })}

      </div>

      {/* Customer Information */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">

        <h2 className="flex items-center gap-3 text-lg font-semibold text-gray-900 mb-5">

          <UserRound size={22} className="text-indigo-600" />

          Customer Information

        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

          {[
            {
              label: "Full Name",
              value: customer.name,
            },
            {
              label: "Email Address",
              value: customer.email,
            },
            {
              label: "Last Profile Update",
              value: formatDate(customer.updatedAt),
            },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-gray-50 rounded-xl p-4"
            >

              <p className="text-xs text-gray-500 mb-1">
                {item.label}
              </p>

              <p className="text-sm font-semibold text-gray-900 break-all">
                {item.value}
              </p>

            </div>
          ))}

        </div>

      </section>

      {/* Saved Addresses */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">

        <div className="flex items-center justify-between gap-3 mb-5">

          <h2 className="flex items-center gap-3 text-lg font-semibold text-gray-900">

            <MapPin size={23} className="text-indigo-600" />

            Saved Addresses

          </h2>

          <span className="text-xs font-semibold bg-indigo-50 text-indigo-600 rounded-full px-3 py-1">

            {addresses.length}

          </span>

        </div>

        {addresses.length === 0 ? (
          <p className="text-sm text-gray-500">
            No saved addresses.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {addresses.map((address) => (
              <div
                key={address._id}
                className={`rounded-xl border p-4 text-sm ${address.isDefault
                    ? "border-indigo-200 bg-indigo-50/50"
                    : "border-gray-200 bg-gray-50"
                  }`}
              >

                {address.isDefault && (
                  <span className="inline-block bg-indigo-100 text-indigo-700 rounded-full px-2.5 py-1 text-xs font-semibold mb-3">

                    Default Address

                  </span>
                )}

                <p className="font-semibold text-gray-900">
                  {address.fullName}
                </p>

                {address.phone && (
                  <p className="flex items-center gap-2 text-gray-600 mt-2">

                    <Phone size={15} className="text-indigo-500" />

                    {address.phone}

                  </p>
                )}

                <div className="text-gray-600 mt-2 leading-relaxed">

                  <p>
                    {address.addressLine1}
                    {address.addressLine2
                      ? `, ${address.addressLine2}`
                      : ""}
                  </p>

                  <p>
                    {address.city}, {address.state}{" "}
                    {address.postalCode}
                  </p>

                  <p>{address.country}</p>

                </div>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* Order History */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">

          <h2 className="flex items-center gap-3 text-lg font-semibold text-gray-900">

            <ShoppingBag size={23} className="text-indigo-600" />

            Order History

          </h2>

          {/* Order Type Filters */}
          <div className="flex flex-wrap gap-2">

            {[
              { value: "all", label: "All Orders" },
              { value: "real", label: "Real Orders" },
              { value: "demo", label: "Demo Orders" },
            ].map((filter) => (
              <button
                key={filter.value}
                onClick={() => setOrderFilter(filter.value)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${orderFilter === filter.value
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-indigo-50"
                  }`}
              >
                {filter.label}
              </button>
            ))}

          </div>

        </div>

        {filteredOrders.length === 0 ? (
          <div className="bg-gray-50 rounded-xl py-10 text-center">

            <ShoppingBag
              size={35}
              className="mx-auto text-indigo-300 mb-3"
            />

            <p className="text-sm text-gray-500">
              No matching orders.
            </p>

          </div>
        ) : (
          <div className="space-y-4">

            {filteredOrders.map((order) => (
              <article
                key={order._id}
                className="rounded-xl border border-gray-200 overflow-hidden"
              >

                {/* Order Header */}
                <div className="bg-gray-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">

                  <div>

                    <p className="text-sm font-semibold text-gray-900">

                      Order #{order._id.slice(-8).toUpperCase()}

                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      {formatDate(order.createdAt)}
                    </p>

                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${order.isDemoPayment
                      ? "bg-violet-100 text-violet-700"
                      : statusStyles[order.status] ||
                      "bg-gray-100 text-gray-600"
                    }`}>

                    {order.isDemoPayment
                      ? "Demo Order"
                      : order.status}

                  </span>

                </div>

                <div className="p-4">

                  {/* Ordered Products */}
                  <div className="space-y-3">

                    {order.orderItems.map((item) => (
                      <div
                        key={item._id || item.product}
                        className="flex items-center gap-3"
                      >

                        <div className="w-12 h-12 shrink-0 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center">

                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Package
                              size={23}
                              className="text-gray-300"
                            />
                          )}

                        </div>

                        <div className="flex-1 min-w-0">

                          <p className="text-sm font-medium text-gray-900 break-words">
                            {item.name}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            Quantity: {item.quantity}
                          </p>

                        </div>

                        <span className="text-sm font-semibold text-gray-700 whitespace-nowrap">

                          {formatPrice(
                            item.price * item.quantity
                          )}

                        </span>

                      </div>
                    ))}

                  </div>

                  {/* Order Payment Details */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 mt-4 pt-4">

                    <div className="flex items-start gap-3">

                      <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
                        <CreditCard size={19} />
                      </div>

                      <div>

                        <p className="text-sm font-semibold text-gray-800">

                          {paymentLabels[order.paymentMethod] ||
                            "Unknown Payment Method"}

                        </p>

                        {order.paymentProvider && (
                          <p className="text-xs text-gray-500 mt-1">
                            {order.paymentProvider}
                          </p>
                        )}

                        <p className="text-xs font-medium mt-1">

                          {order.isDemoPayment ? (
                            <span className="text-violet-600">

                              {order.demoPaymentStatus === "success"
                                ? "Demo Payment Successful"
                                : "Demo Payment Pending"}

                            </span>
                          ) : order.isPaid ? (
                            <span className="text-green-600">
                              Paid
                            </span>
                          ) : order.paymentMethod === "cod" ? (
                            <span className="text-amber-600">
                              Pay on Delivery
                            </span>
                          ) : (
                            <span className="text-red-500">
                              Payment Pending
                            </span>
                          )}

                        </p>

                      </div>

                    </div>

                    <div className="text-right">

                      <p className="text-xs text-gray-500">

                        {order.isDemoPayment
                          ? "Demo Amount"
                          : "Total Amount"}

                      </p>

                      <p className="text-lg font-bold text-indigo-600">

                        {formatPrice(order.totalPrice)}

                      </p>

                    </div>

                  </div>

                  {/* Demo Notice */}
                  {order.isDemoPayment && (
                    <p className="mt-4 bg-violet-50 rounded-lg p-3 text-xs text-violet-600">

                      Demo transaction — no real payment or
                      physical delivery required.

                    </p>
                  )}

                </div>

              </article>
            ))}

          </div>
        )}

      </section>

    </div>
  );
}

export default AdminCustomerDetail;