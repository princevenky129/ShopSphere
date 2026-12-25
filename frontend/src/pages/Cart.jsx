
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

import {
  ShoppingCart,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  Trash2,
  PackageCheck,
  PackageX,
  ImageOff,
  Loader2,
  AlertCircle,
  ReceiptText,
  LockKeyhole,
} from "lucide-react";

const formatPrice = (price) =>
  Number(price).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

export default function Cart() {
  const { cart, loading, error, updateQuantity, removeItem } =
    useCart();

  const [actionError, setActionError] = useState("");
  const [updatingItem, setUpdatingItem] = useState(null);
  const [removingItem, setRemovingItem] = useState(null);

  const isBusy = updatingItem !== null || removingItem !== null;

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1 || isBusy) return;

    setUpdatingItem(productId);
    setActionError("");

    try {
      await updateQuantity(productId, newQuantity);
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        err.message ||
        "Failed to update quantity."
      );
    } finally {
      setUpdatingItem(null);
    }
  };

  const handleRemove = async (productId) => {
    if (isBusy) return;

    setRemovingItem(productId);
    setActionError("");

    try {
      await removeItem(productId);
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        err.message ||
        "Failed to remove item."
      );
    } finally {
      setRemovingItem(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2
          size={42}
          className="animate-spin text-indigo-600 mb-4"
        />

        <h2 className="font-semibold text-gray-800">
          Loading your cart...
        </h2>

        <p className="text-sm text-gray-500 mt-2">
          Please wait a moment.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-4">

        <AlertCircle
          size={45}
          className="text-red-400 mb-4"
        />

        <h2 className="text-xl font-bold text-gray-900 text-center">
          {error}
        </h2>

        <Link
          to="/"
          className="mt-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 py-3 text-sm font-semibold"
        >
          Continue Shopping
        </Link>

      </div>
    );
  }

  const items = cart?.items || [];

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const totalQuantity = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const hasStockIssue = items.some(
    (item) =>
      typeof item.product.stock === "number" &&
      item.quantity > item.product.stock
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">

      {/* Continue Shopping */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors mb-6"
      >
        <ArrowLeft size={17} />
        Continue Shopping
      </Link>

      {/* Page Header */}
      <div className="flex items-center gap-4 mb-8">

        <div className="bg-indigo-100 text-indigo-600 rounded-2xl p-4">
          <ShoppingCart size={30} strokeWidth={1.8} />
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
            Shopping Cart
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            {totalQuantity}{" "}
            {totalQuantity === 1 ? "item" : "items"} in your cart
          </p>
        </div>

      </div>

      {/* Error Message */}
      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-600 rounded-xl p-4 mb-6 text-sm"
        >
          <AlertCircle size={20} className="shrink-0" />
          {actionError}
        </div>
      )}

      {items.length === 0 ? (

        /* Empty Cart */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm py-16 sm:py-24 px-5 text-center">

          <div className="relative w-32 h-32 mx-auto mb-7 flex items-center justify-center">

            <div className="absolute inset-0 bg-indigo-50 rounded-full"></div>

            <ShoppingCart
              size={65}
              strokeWidth={1.3}
              className="relative text-indigo-400"
            />

            <div className="absolute bottom-0 right-0 bg-white shadow-md rounded-full p-3">
              <ShoppingBag
                size={24}
                className="text-indigo-600"
              />
            </div>

          </div>

          <h2 className="text-2xl font-extrabold text-gray-900">
            Your cart is empty
          </h2>

          <p className="text-gray-500 text-sm sm:text-base mt-3 max-w-sm mx-auto leading-relaxed">
            Looks like you haven't added anything to your cart yet.
            Explore our collection and find something you'll love.
          </p>

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-7 py-3.5 font-semibold mt-7 shadow-lg shadow-indigo-200 transition-all"
          >
            <ShoppingBag size={20} />
            Start Shopping
            <ArrowRight size={18} />
          </Link>

        </div>

      ) : (

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 lg:gap-8 items-start">

          {/* Cart Products */}
          <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

            <div className="flex items-center justify-between px-4 sm:px-6 py-5 border-b border-gray-100">

              <h2 className="text-lg font-bold text-gray-900">
                Cart Items
              </h2>

              <span className="text-xs sm:text-sm text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full font-semibold">
                {items.length}{" "}
                {items.length === 1 ? "product" : "products"}
              </span>

            </div>

            <div className="divide-y divide-gray-100">

              {items.map((item) => {
                const product = item.product;

                const stockKnown =
                  typeof product.stock === "number";

                const outOfStock =
                  stockKnown && product.stock <= 0;

                const exceedsStock =
                  stockKnown && item.quantity > product.stock;

                const isUpdating =
                  updatingItem === product._id;

                const isRemoving =
                  removingItem === product._id;

                return (
                  <div
                    key={product._id}
                    className={`p-4 sm:p-6 transition-all ${isRemoving ? "opacity-50" : ""
                      }`}
                  >

                    <div className="flex items-start gap-3 sm:gap-5">

                      {/* Product Image */}
                      <Link
                        to={`/products/${product._id}`}
                        className="w-24 h-24 sm:w-32 sm:h-32 shrink-0 bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center"
                      >
                        {product.images?.[0] ? (
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            loading="lazy"
                            className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <ImageOff
                            size={30}
                            className="text-gray-300"
                          />
                        )}
                      </Link>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">

                        {product.category && (
                          <span className="inline-block bg-indigo-50 text-indigo-600 rounded-md px-2 py-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wide">
                            {product.category}
                          </span>
                        )}

                        <Link
                          to={`/products/${product._id}`}
                          className="block text-sm sm:text-lg font-bold text-gray-900 hover:text-indigo-600 mt-2 transition-colors"
                        >
                          {product.name}
                        </Link>

                        <p className="text-sm text-gray-500 mt-1">
                          ₹{formatPrice(product.price)} each
                        </p>

                        {/* Stock Information */}
                        {stockKnown && (
                          <div
                            className={`flex items-center gap-1.5 mt-2 text-xs font-medium ${exceedsStock
                              ? "text-red-500"
                              : "text-emerald-600"
                              }`}
                          >
                            {exceedsStock ? (
                              <PackageX size={15} />
                            ) : (
                              <PackageCheck size={15} />
                            )}

                            {outOfStock
                              ? "Out of Stock"
                              : exceedsStock
                                ? `Only ${product.stock} available`
                                : "In Stock"}
                          </div>
                        )}

                        {/* Quantity and Price */}
                        <div className="flex flex-wrap items-center justify-between gap-3 mt-4">

                          <div className="inline-flex items-center border border-gray-200 bg-slate-50 rounded-lg overflow-hidden">

                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${product.name}`}
                              onClick={() =>
                                handleUpdateQuantity(
                                  product._id,
                                  item.quantity - 1
                                )
                              }
                              disabled={
                                item.quantity <= 1 || isBusy
                              }
                              className="p-2.5 hover:bg-indigo-100 text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            >
                              <Minus size={16} />
                            </button>

                            <span className="w-9 sm:w-11 flex items-center justify-center text-sm font-bold text-gray-900">

                              {isUpdating ? (
                                <Loader2
                                  size={16}
                                  className="animate-spin text-indigo-600"
                                />
                              ) : (
                                item.quantity
                              )}

                            </span>

                            <button
                              type="button"
                              aria-label={`Increase quantity of ${product.name}`}
                              onClick={() =>
                                handleUpdateQuantity(
                                  product._id,
                                  item.quantity + 1
                                )
                              }
                              disabled={
                                isBusy ||
                                (stockKnown &&
                                  item.quantity >= product.stock)
                              }
                              className="p-2.5 hover:bg-indigo-100 text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            >
                              <Plus size={16} />
                            </button>

                          </div>

                          <span className="text-lg sm:text-xl font-extrabold text-gray-900">
                            ₹{formatPrice(
                              product.price * item.quantity
                            )}
                          </span>

                        </div>

                      </div>

                      {/* Remove Product */}
                      <button
                        type="button"
                        onClick={() => handleRemove(product._id)}
                        disabled={isBusy}
                        aria-label={`Remove ${product.name} from cart`}
                        title="Remove product"
                        className="shrink-0 p-2 sm:p-2.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer disabled:opacity-40"
                      >
                        {isRemoving ? (
                          <Loader2
                            size={20}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={20} />
                        )}
                      </button>

                    </div>

                  </div>
                );
              })}

            </div>

          </section>

          {/* Order Summary */}
          <aside className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 lg:sticky lg:top-28">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-indigo-50 text-indigo-600 rounded-xl p-3">
                <ReceiptText size={23} />
              </div>

              <h2 className="text-xl font-extrabold text-gray-900">
                Order Summary
              </h2>

            </div>

            <div className="space-y-4">

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Total Products
                </span>

                <span className="text-sm font-semibold text-gray-800">
                  {items.length}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Total Quantity
                </span>

                <span className="text-sm font-semibold text-gray-800">
                  {totalQuantity}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">
                  Subtotal
                </span>

                <span className="font-semibold text-gray-800">
                  ₹{formatPrice(total)}
                </span>
              </div>

            </div>

            <div className="border-t border-dashed border-gray-200 my-6"></div>

            {/* Total Amount */}
            <div className="bg-indigo-50 rounded-xl p-4 mb-5">

              <p className="text-sm font-medium text-indigo-600">
                Total Amount
              </p>

              <p className="text-3xl font-extrabold tracking-tight text-indigo-700 mt-2">
                ₹{formatPrice(total)}
              </p>

            </div>

            <p className="text-xs text-gray-500 leading-relaxed mb-5">
              Any applicable discounts and additional charges
              will be calculated at checkout.
            </p>

            {hasStockIssue && (
              <div
                role="alert"
                className="flex items-start gap-2 bg-red-50 text-red-600 rounded-xl p-3 text-xs mb-4"
              >
                <AlertCircle size={18} className="shrink-0" />

                Please update or remove unavailable products
                before proceeding to checkout.
              </div>
            )}

            {/* Checkout Button */}
            {isBusy || hasStockIssue ? (

              <button
                type="button"
                disabled
                className="w-full flex items-center justify-center gap-2 bg-indigo-300 text-white rounded-xl py-4 text-sm font-bold cursor-not-allowed"
              >
                <LockKeyhole size={18} />
                Proceed to Checkout
              </button>

            ) : (

              <Link
                to="/checkout"
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-4 text-sm font-bold shadow-lg shadow-indigo-200 transition-all"
              >
                <LockKeyhole size={18} />
                Proceed to Checkout
                <ArrowRight size={18} />
              </Link>

            )}

            <Link
              to="/"
              className="flex items-center justify-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 mt-5"
            >
              <ArrowLeft size={16} />
              Continue Shopping
            </Link>

          </aside>

        </div>

      )}

    </div>
  );
}
