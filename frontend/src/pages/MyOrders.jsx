import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import {
  ShoppingBag,
  Package,
  Truck,
  CheckCircle2,
  CalendarDays,
  CreditCard,
  Smartphone,
  Landmark,
  Banknote,
  Info,
  X,
  ArrowRight,
  Loader2,
} from "lucide-react";

const ORDER_STEPS = [
  { value: "pending", label: "Order Placed", icon: Package },
  { value: "shipped", label: "Shipped", icon: Truck },
  { value: "delivered", label: "Delivered", icon: CheckCircle2 },
];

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

const getPaymentLabel = (method, provider) => {
  const label = paymentLabels[method] || "Payment method";
  return provider && method !== "card" && method !== "cod"
    ? `${label} — ${provider}`
    : label;
};

const paymentIcons = {
  card: CreditCard,
  upi: Smartphone,
  netbanking: Landmark,
  upi_netbanking: Landmark,
  cod: Banknote,
};

const formatPrice = (amount) =>
  Number(amount).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

function OrderStatusTracker({ currentStatus }) {
  const currentIndex = ORDER_STEPS.findIndex(
    (step) => step.value === currentStatus
  );

  return (
    <div className="bg-gray-50 rounded-xl px-3 py-5 sm:px-6">

      <div className="flex items-start">

        {ORDER_STEPS.map((step, index) => {
          const isCompleted = index <= currentIndex;
          const Icon = step.icon;

          return (
            <div
              key={step.value}
              className="flex items-start flex-1 last:flex-none"
            >
              <div className="flex flex-col items-center min-w-16">

                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center ${isCompleted
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-gray-200 text-gray-400"
                    }`}
                >
                  <Icon size={21} />
                </div>

                <span
                  className={`text-[11px] sm:text-xs mt-2 text-center font-medium ${isCompleted
                    ? "text-indigo-600"
                    : "text-gray-400"
                    }`}
                >
                  {step.label}
                </span>

              </div>

              {index < ORDER_STEPS.length - 1 && (
                <div
                  className={`flex-1 h-1 rounded-full mx-1 sm:mx-3 mt-5 ${index < currentIndex
                    ? "bg-indigo-600"
                    : "bg-gray-200"
                    }`}
                />
              )}

            </div>
          );
        })}

      </div>
    </div>
  );
}

export default function MyOrders() {
  const location = useLocation();

  const [showSuccess, setShowSuccess] = useState(
    location.state?.orderSuccess === true
  );

  const isDemoPayment = location.state?.isDemoPayment === true;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axiosInstance.get("/orders/my-orders");
        setOrders(response.data);
      } catch (err) {
        setError("Could not load your orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">

      {/* Page Heading */}
      <div className="flex items-center justify-between flex-wrap gap-4 mb-8">

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            My Orders
          </h1>

          <p className="text-gray-500 text-sm mt-2">
            View your purchases and track your orders.
          </p>
        </div>

        {!loading && !error && (
          <span className="bg-indigo-50 text-indigo-700 rounded-full px-4 py-2 text-sm font-semibold">
            {orders.length} {orders.length === 1 ? "Order" : "Orders"}
          </span>
        )}

      </div>

      {/* Success Message */}
      {showSuccess && (
        <div className="mb-7 rounded-2xl border border-green-200 bg-green-50 p-5">

          <div className="flex items-start gap-3">

            <div className="bg-green-100 text-green-600 rounded-full p-3">
              <CheckCircle2 size={26} />
            </div>

            <div className="flex-1">
              <h2 className="text-lg font-bold text-green-700">
                Order Placed Successfully!
              </h2>

              <p className="mt-1 text-sm text-green-700">
                {isDemoPayment
                  ? `${getPaymentLabel(location.state?.paymentMethod, location.state?.paymentProvider)}: payment successful (test). No money was collected and no delivery will occur.`
                  : "Your Cash on Delivery order has been placed successfully."}
              </p>

              <Link
                to="/"
                className="inline-flex items-center gap-2 mt-4 text-sm font-semibold text-green-700 hover:underline"
              >
                Continue Shopping
                <ArrowRight size={16} />
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setShowSuccess(false)}
              aria-label="Dismiss success message"
              className="p-1 text-green-700 hover:bg-green-100 rounded-lg"
            >
              <X size={20} />
            </button>

          </div>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 className="w-9 h-9 text-indigo-600 animate-spin" />

          <p className="mt-4 text-gray-500">
            Loading your orders...
          </p>
        </div>
      ) : error ? (
        <div className="bg-red-50 text-red-600 rounded-xl p-5 text-center">
          {error}
        </div>
      ) : orders.length === 0 ? (

        /* Empty Orders */
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm py-16 px-5 text-center">

          <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-5">
            <ShoppingBag size={42} className="text-indigo-400" />
          </div>

          <h2 className="text-xl font-bold text-gray-900">
            No orders yet
          </h2>

          <p className="text-gray-500 mt-2 mb-6">
            Your purchased products will appear here.
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700"
          >
            Start Shopping
            <ArrowRight size={17} />
          </Link>

        </div>
      ) : (
        <div className="space-y-6">

          {orders.map((order) => {
            const PaymentIcon =
              paymentIcons[order.paymentMethod] || CreditCard;

            return (
              <article
                key={order._id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >

                {/* Order Header */}
                <div className="bg-gray-50/80 border-b border-gray-100 px-5 sm:px-6 py-4 flex items-center justify-between flex-wrap gap-3">

                  <div>
                    <p className="font-semibold text-gray-900">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </p>

                    <p className="flex items-center gap-1.5 text-xs text-gray-500 mt-2">
                      <CalendarDays size={14} />

                      {new Date(order.createdAt).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${statusStyles[order.status] || "bg-gray-100 text-gray-600"}`}
                  >
                    {order.status || "pending"}{order.isDemoPayment ? " (test)" : ""}
                  </span>

                </div>

                <div className="p-5 sm:p-6">

                  {/* Product List */}
                  <div className="divide-y divide-gray-100">

                    {order.orderItems.map((item) => (
                      <div
                        key={item._id}
                        className="flex items-center gap-4 py-4 first:pt-0"
                      >

                        <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl bg-gray-50 overflow-hidden flex items-center justify-center">

                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Package
                              size={28}
                              className="text-gray-300"
                            />
                          )}

                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-900 text-sm sm:text-base break-words">
                            {item.name}
                          </p>

                          <p className="mt-1 text-sm text-gray-500">
                            Quantity: {item.quantity}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {formatPrice(item.price)} each
                          </p>
                        </div>

                        <span className="font-semibold text-sm sm:text-base whitespace-nowrap text-gray-800">
                          {formatPrice(item.price * item.quantity)}
                        </span>

                      </div>
                    ))}

                  </div>

                  {/* Delivery Tracking */}
                  <div className="mt-5 mb-5">
                    <h3 className="font-semibold text-sm mb-3">
                      {order.isDemoPayment ? "Order Tracking (test)" : "Order Tracking"}
                    </h3>

                    <OrderStatusTracker currentStatus={order.status} />

                    {order.isDemoPayment && (
                      <p className="text-xs text-gray-500 mt-2">
                        Tracking is simulated; no physical shipment will occur.
                      </p>
                    )}
                  </div>

                  {/* Payment Summary */}
                  <div className="mt-4 rounded-xl bg-gray-50 p-4 flex flex-wrap items-center justify-between gap-4">

                    <div className="flex items-start gap-3">

                      <div className="bg-indigo-100 text-indigo-600 rounded-xl p-3">
                        <PaymentIcon size={21} />
                      </div>

                      <div>
                        <p className="font-semibold text-sm text-gray-900">
                          {getPaymentLabel(order.paymentMethod, order.paymentProvider)}
                        </p>

                        <div className="mt-2 text-xs font-medium">

                          {order.isDemoPayment ? (
                            order.demoPaymentStatus === "success" ? (
                              <span className="text-green-600 flex items-center gap-1">
                                <CheckCircle2 size={14} />
                                Payment Successful (test)
                              </span>
                            ) : (
                              <span className="text-amber-600">
                                Payment Pending (test)
                              </span>
                            )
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

                        </div>

                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-gray-500 mb-1">
                        {order.isDemoPayment ? "Test order total" : "Total Amount"}
                      </p>

                      <p className="text-xl sm:text-2xl font-bold text-indigo-600">
                        {formatPrice(order.totalPrice)}
                      </p>
                    </div>

                  </div>

                  {/* Test payment disclosure */}
                  {order.isDemoPayment && (
                    <div className="flex items-start gap-2 bg-indigo-50 rounded-lg p-3 mt-4">

                      <Info
                        size={16}
                        className="text-indigo-600 shrink-0 mt-0.5"
                      />

                      <p className="text-xs text-indigo-700 leading-relaxed">
                        Online payment simulation only. No money was collected
                        and no physical delivery will occur.
                      </p>

                    </div>
                  )}

                </div>
              </article>
            );
          })}

        </div>
      )}
    </div>
  );
}