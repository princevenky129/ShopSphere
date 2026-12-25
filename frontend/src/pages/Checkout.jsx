import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  CreditCard,
  Smartphone,
  Landmark,
  Banknote,
  ShoppingBag,
  Ticket,
  Loader2,
  Plus,
} from "lucide-react";
import axiosInstance from "../api/axiosInstance";
import DemoPayment from "../components/DemoPayment";
import { useCart } from "../context/CartContext";

const EMPTY_ADDRESS = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  isDefault: false,
};

export default function Checkout() {
  const navigate = useNavigate();
  const { clearCartAfterOrder } = useCart();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  // --- Coupons ---
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  // --- Shipping address ---
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [showAddAddressModal, setShowAddAddressModal] = useState(false);
  const [newAddressForm, setNewAddressForm] = useState(EMPTY_ADDRESS);
  const [addressError, setAddressError] = useState("");
  const [savingAddress, setSavingAddress] = useState(false);

  // --- Payment Methods ---
  // Card, UPI and Net Banking use demo payments.
  // COD uses Cash on Delivery.
  const [paymentMethod, setPaymentMethod] = useState("cod");

  useEffect(() => {
    const fetchCheckoutData = async () => {
      try {
        const [cartRes, profileRes] = await Promise.all([
          axiosInstance.get("/cart"),
          axiosInstance.get("/users/profile"),
        ]);

        setCart(cartRes.data);

        const fetchedAddresses = profileRes.data.addresses || [];
        setAddresses(fetchedAddresses);

        const defaultAddress = fetchedAddresses.find((a) => a.isDefault);
        if (defaultAddress) {
          setSelectedAddressId(defaultAddress._id);
        } else if (fetchedAddresses.length > 0) {
          setSelectedAddressId(fetchedAddresses[0]._id);
        }
      } catch (err) {
        setError("Could not load checkout details.");
      } finally {
        setLoading(false);
      }
    };
    fetchCheckoutData();
  }, []);

  const items = cart?.items || [];
  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  let discountPreview = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === "percentage") {
      discountPreview = (subtotal * appliedCoupon.discountValue) / 100;
    } else {
      discountPreview = appliedCoupon.discountValue;
    }
    if (discountPreview > subtotal) discountPreview = subtotal;
  }
  const total = subtotal - discountPreview;

  const handleApplyCoupon = async () => {
    setCouponError("");
    if (!couponInput.trim()) return;

    setCheckingCoupon(true);
    try {
      const response = await axiosInstance.post("/coupons/validate", {
        code: couponInput.trim(),
      });
      setAppliedCoupon(response.data);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.response?.data?.message || "Could not apply coupon.");
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  };

  const selectedAddress = addresses.find((a) => a._id === selectedAddressId) || null;

  const handlePickAddress = (addressId) => {
    setSelectedAddressId(addressId);
    setShowAddressPicker(false);
  };

  const openAddAddressModal = () => {
    setNewAddressForm(EMPTY_ADDRESS);
    setAddressError("");
    setShowAddAddressModal(true);
  };

  const closeAddAddressModal = () => {
    setShowAddAddressModal(false);
    setAddressError("");
  };

  const handleNewAddressChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewAddressForm({
      ...newAddressForm,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSaveNewAddress = async (e) => {
    e.preventDefault();
    setAddressError("");
    setSavingAddress(true);

    try {
      const res = await axiosInstance.post("/users/addresses", newAddressForm);
      setAddresses(res.data);
      const newlyAdded = res.data[res.data.length - 1];
      setSelectedAddressId(newlyAdded._id);
      setShowAddAddressModal(false);
      setShowAddressPicker(false);
    } catch (err) {
      setAddressError(err.response?.data?.message || "Failed to save address.");
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePlaceOrder = async (paymentProvider = null) => {
    if (placingOrder) return;

    if (!selectedAddress) {
      setError("Please add or select a shipping address before placing your order.");
      return;
    }

    setPlacingOrder(true);
    setError("");

    try {
      const body = {
        shippingAddress: {
          fullName: selectedAddress.fullName,
          phone: selectedAddress.phone,
          addressLine1: selectedAddress.addressLine1,
          addressLine2: selectedAddress.addressLine2 || "",
          city: selectedAddress.city,
          state: selectedAddress.state,
          postalCode: selectedAddress.postalCode,
          country: selectedAddress.country,
        },
        paymentMethod,
      };

      if (paymentMethod !== "cod") {
        body.paymentProvider = paymentProvider;
      }

      if (appliedCoupon) {
        body.couponCode = appliedCoupon.code;
      }

      const { data: placedOrder } = await axiosInstance.post("/orders", body);

      clearCartAfterOrder();

      navigate("/my-orders", {
        state: {
          orderSuccess: true,
          isDemoPayment: placedOrder.isDemoPayment === true,
          paymentMethod: placedOrder.paymentMethod,
          paymentProvider: placedOrder.paymentProvider,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to place order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const formatPrice = (amount) =>
    Number(amount).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });

  const paymentOptions = [
    {
      value: "card",
      title: "Credit / Debit Card",
      description: "Use a test card",
      icon: CreditCard,
    },
    {
      value: "upi",
      title: "UPI",
      description: "PhonePe, Google Pay, Paytm",
      icon: Smartphone,
    },
    {
      value: "netbanking",
      title: "Net Banking",
      description: "Choose your preferred bank",
      icon: Landmark,
    },
    {
      value: "cod",
      title: "Cash on Delivery",
      description: "Pay when your order arrives",
      icon: Banknote,
    },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-9 h-9 text-indigo-600 animate-spin" />
        <p className="mt-4 text-gray-500">
          Preparing your checkout...
        </p>
      </div>
    );
  }

  if (!cart && error) {
    return (
      <div className="text-center py-16">
        <p className="text-red-600">{error}</p>
        <Link
          to="/cart"
          className="inline-block mt-4 text-indigo-600 font-medium"
        >
          Back to cart
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 mb-5"
      >
        <ArrowLeft size={17} />
        Back to cart
      </Link>

      <h1 className="text-3xl font-bold text-gray-900">
        Checkout
      </h1>

      <p className="text-gray-500 mt-1 mb-8">
        Review your order and choose your payment method.
      </p>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <ShoppingBag className="w-14 h-14 mx-auto text-indigo-300 mb-4" />
          <h2 className="text-xl font-semibold">
            Your cart is empty
          </h2>
          <Link
            to="/"
            className="inline-block mt-5 bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">

          {/* Left column */}
          <fieldset
            disabled={placingOrder}
            className="lg:col-span-3 min-w-0 space-y-6 disabled:opacity-70"
          >

            {/* Delivery Address */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">

              <div className="flex items-center gap-3 mb-5">
                <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                  <MapPin size={22} />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Delivery Address
                </h2>
              </div>

              {selectedAddress ? (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {selectedAddress.fullName}
                      </p>

                      <div className="text-sm text-gray-600 mt-2 leading-relaxed">
                        <p>{selectedAddress.phone}</p>
                        <p>
                          {selectedAddress.addressLine1}
                          {selectedAddress.addressLine2
                            ? `, ${selectedAddress.addressLine2}`
                            : ""}
                        </p>
                        <p>
                          {selectedAddress.city}, {selectedAddress.state}
                          {" "}{selectedAddress.postalCode}
                        </p>
                        <p>{selectedAddress.country}</p>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        setShowAddressPicker(!showAddressPicker)
                      }
                      className="text-sm font-semibold text-indigo-600 hover:underline"
                    >
                      Change
                    </button>
                  </div>
                </div>
              ) : (
                <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  Please add a delivery address to continue.
                </p>
              )}

              {(showAddressPicker || !selectedAddress) && (
                <div className="mt-4 space-y-3">
                  {addresses.map((address) => (
                    <button
                      key={address._id}
                      onClick={() => handlePickAddress(address._id)}
                      className={`w-full text-left rounded-xl border p-4 text-sm transition ${address._id === selectedAddressId
                        ? "border-indigo-500 bg-indigo-50"
                        : "border-gray-200 hover:border-indigo-400"
                        }`}
                    >
                      <p className="font-semibold">
                        {address.fullName}

                        {address.isDefault && (
                          <span className="ml-2 text-xs text-indigo-600">
                            Default
                          </span>
                        )}
                      </p>

                      <p className="text-gray-500 mt-1">
                        {address.addressLine1}, {address.city},{" "}
                        {address.state} {address.postalCode}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              <button
                onClick={openAddAddressModal}
                className="mt-4 inline-flex items-center gap-2 text-sm text-indigo-600 font-semibold hover:underline"
              >
                <Plus size={18} />
                Add New Address
              </button>

            </section>

            {/* Payment Methods */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">

              <div className="flex items-center gap-3 mb-5">
                <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                  <CreditCard size={22} />
                </div>

                <h2 className="text-xl font-semibold text-gray-900">
                  Payment Method
                </h2>
              </div>

              <p className="mb-4 text-sm text-gray-600 rounded-xl bg-amber-50 border border-amber-100 p-3">
                Online payments are simulated. No money will be collected and no physical delivery will occur for online test orders. Cash on Delivery remains available for eligible products.
              </p>

              <div className="space-y-3">
                {paymentOptions.map((method) => {
                  const Icon = method.icon;

                  return (
                    <label
                      key={method.value}
                      className={`flex items-center gap-4 rounded-xl border-2 p-4 cursor-pointer transition-all ${paymentMethod === method.value
                        ? "border-indigo-500 bg-indigo-50"
                        : "border-gray-100 hover:border-indigo-300"
                        }`}
                    >
                      <div className="bg-white rounded-lg p-3 text-indigo-600 shadow-sm">
                        <Icon size={23} />
                      </div>

                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">
                          {method.title}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {method.description}
                        </p>
                      </div>

                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.value}
                        checked={paymentMethod === method.value}
                        onChange={() => {
                          setPaymentMethod(method.value);
                          setError("");
                        }}
                        className="w-5 h-5 accent-indigo-600"
                      />
                    </label>
                  );
                })}
              </div>

            </section>
          </fieldset>

          {/* Right column — Order Summary */}
          <div className="lg:col-span-2 min-w-0 space-y-5">

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">

              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                  <ShoppingBag size={22} />
                </div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Order Summary
                </h2>
              </div>

              {/* Products */}
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.product._id}
                    className="flex items-center gap-3"
                  >
                    <div className="w-16 h-16 shrink-0 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                      {item.product.images?.[0] ? (
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <ShoppingBag className="text-gray-400" size={24} />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 break-words">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <span className="text-sm font-semibold whitespace-nowrap">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <fieldset
                disabled={placingOrder}
                className="min-w-0 border-t border-gray-100 mt-6 pt-5"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Ticket size={19} className="text-indigo-600" />
                  <span className="font-medium text-sm">
                    Apply Coupon
                  </span>
                </div>

                {!appliedCoupon ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) =>
                        setCouponInput(e.target.value.toUpperCase())
                      }
                      placeholder="Enter coupon code"
                      className="flex-1 min-w-0 border border-gray-200 rounded-xl px-3 py-3 text-sm outline-none focus:border-indigo-500"
                    />

                    <button
                      onClick={handleApplyCoupon}
                      disabled={checkingCoupon || !couponInput.trim()}
                      className="bg-indigo-50 text-indigo-700 font-semibold px-4 rounded-xl hover:bg-indigo-100 disabled:opacity-50"
                    >
                      {checkingCoupon ? "Checking..." : "Apply"}
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-between items-center gap-2 bg-green-50 border border-green-200 rounded-xl p-3 text-sm text-green-700">
                    <span>
                      {appliedCoupon.code} applied
                    </span>

                    <button
                      onClick={handleRemoveCoupon}
                      className="underline text-xs"
                    >
                      Remove
                    </button>
                  </div>
                )}

                {couponError && (
                  <p className="text-red-500 text-sm mt-2">
                    {couponError}
                  </p>
                )}
              </fieldset>

              {/* Price details */}
              <div className="border-t border-gray-100 mt-6 pt-5 space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                {appliedCoupon && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Coupon Discount</span>
                    <span>−{formatPrice(discountPreview)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                  <span className="font-semibold text-gray-900">
                    Total Amount
                  </span>
                  <span className="text-2xl font-bold text-indigo-600">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>

              {error && (
                <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              {!selectedAddress ? (
                <p className="mt-5 text-sm text-amber-700 bg-amber-50 rounded-xl p-3">
                  Add a delivery address before placing your order.
                </p>
              ) : (
                <fieldset
                  disabled={placingOrder || checkingCoupon || savingAddress}
                  className="min-w-0 mt-5 disabled:opacity-60"
                >
                  {paymentMethod === "cod" ? (
                    <button
                      type="button"
                      onClick={() => handlePlaceOrder()}
                      disabled={placingOrder}
                      className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-semibold hover:bg-indigo-700 transition"
                    >
                      {placingOrder
                        ? "Placing Order..."
                        : "Place Order — Cash on Delivery"}
                    </button>
                  ) : (
                    <DemoPayment
                      key={paymentMethod}
                      paymentMethod={paymentMethod}
                      total={total}
                      onPayment={handlePlaceOrder}
                      placingOrder={placingOrder}
                    />
                  )}
                </fieldset>
              )}

            </section>
          </div>
        </div>
      )}

      {/* Add New Address modal */}
      {showAddAddressModal && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[80] p-4"
          onClick={closeAddAddressModal}
        >
          <div
            className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold mb-4">Add New Address</h3>

            <form onSubmit={handleSaveNewAddress} className="space-y-3">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Full Name</label>
                <input
                  name="fullName"
                  value={newAddressForm.fullName}
                  onChange={handleNewAddressChange}
                  required
                  className="border p-2 rounded w-full"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Phone</label>
                <input
                  name="phone"
                  value={newAddressForm.phone}
                  onChange={handleNewAddressChange}
                  required
                  className="border p-2 rounded w-full"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Address Line 1</label>
                <input
                  name="addressLine1"
                  value={newAddressForm.addressLine1}
                  onChange={handleNewAddressChange}
                  required
                  className="border p-2 rounded w-full"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">
                  Address Line 2 <span className="text-gray-400">(optional)</span>
                </label>
                <input
                  name="addressLine2"
                  value={newAddressForm.addressLine2}
                  onChange={handleNewAddressChange}
                  className="border p-2 rounded w-full"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">City</label>
                  <input
                    name="city"
                    value={newAddressForm.city}
                    onChange={handleNewAddressChange}
                    required
                    className="border p-2 rounded w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">State</label>
                  <input
                    name="state"
                    value={newAddressForm.state}
                    onChange={handleNewAddressChange}
                    required
                    className="border p-2 rounded w-full"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Postal Code</label>
                  <input
                    name="postalCode"
                    value={newAddressForm.postalCode}
                    onChange={handleNewAddressChange}
                    required
                    className="border p-2 rounded w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Country</label>
                  <input
                    name="country"
                    value={newAddressForm.country}
                    onChange={handleNewAddressChange}
                    required
                    className="border p-2 rounded w-full"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={newAddressForm.isDefault}
                  onChange={handleNewAddressChange}
                />
                Set as default address
              </label>

              {addressError && <p className="text-sm text-red-600">{addressError}</p>}

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={savingAddress}
                  className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
                >
                  {savingAddress ? "Saving..." : "Save & Use This Address"}
                </button>
                <button
                  type="button"
                  onClick={closeAddAddressModal}
                  className="border px-4 py-2 rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}