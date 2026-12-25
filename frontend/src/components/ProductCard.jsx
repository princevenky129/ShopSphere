
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import {
  Heart,
  ArrowRight,
  ImageOff,
  PackageCheck,
  PackageX,
} from "lucide-react";

export default function ProductCard({
  product,
  onWishlistRemove,
}) {
  const { user } = useAuth();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    let cancelled = false;

    setIsWishlisted(false);

    if (!user) return;

    const checkWishlist = async () => {
      try {
        const response = await axiosInstance.get("/wishlist");

        const found = response.data.products.some(
          (p) => p._id === product._id
        );

        if (!cancelled) {
          setIsWishlisted(found);
        }
      } catch (err) {
        // Wishlist status is optional
      }
    };

    checkWishlist();

    return () => {
      cancelled = true;
    };
  }, [user, product._id]);

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      alert("Please log in to use your wishlist.");
      return;
    }

    if (checking) return;

    setChecking(true);

    try {
      if (isWishlisted) {
        await axiosInstance.delete(`/wishlist/${product._id}`);
        setIsWishlisted(false);

        if (onWishlistRemove) {
          onWishlistRemove(product._id);
        }
      } else {
        await axiosInstance.post("/wishlist", {
          productId: product._id,
        });
        setIsWishlisted(true);
      }
    } catch (err) {
      alert("Unable to update wishlist. Please try again.");
    } finally {
      setChecking(false);
    }
  };

  const outOfStock = product.stock === 0;

  return (
    <article className="group relative flex flex-col bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-indigo-100/70 hover:-translate-y-1 transition-all duration-300 overflow-hidden">

      {/* Wishlist Button */}
      <button
        type="button"
        onClick={handleToggleWishlist}
        disabled={checking}
        aria-label={
          isWishlisted
            ? "Remove from wishlist"
            : "Add to wishlist"
        }
        aria-pressed={isWishlisted}
        className={`absolute top-3 right-3 z-10 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full shadow-md transition-all duration-200 hover:scale-110 cursor-pointer disabled:opacity-50 ${isWishlisted
          ? "bg-red-50 text-red-500"
          : "bg-white/95 text-gray-500 hover:text-red-500"
          }`}
      >
        <Heart
          size={20}
          strokeWidth={1.8}
          className={isWishlisted ? "fill-red-500" : ""}
        />
      </button>

      <Link
        to={`/products/${product._id}`}
        className="flex flex-col flex-1"
      >

        {/* Product Image */}
        <div className="relative h-40 sm:h-56 bg-slate-50 overflow-hidden flex items-center justify-center">

          {product.images && product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <ImageOff size={32} strokeWidth={1.5} />
              <span className="text-xs">No image available</span>
            </div>
          )}

          {outOfStock && (
            <span className="absolute bottom-3 left-3 bg-red-50 text-red-600 rounded-lg px-2.5 py-1.5 text-[10px] sm:text-xs font-semibold">
              Out of Stock
            </span>
          )}

        </div>

        {/* Product Information */}
        <div className="flex flex-col flex-1 p-3 sm:p-5">

          {/* Category */}
          <div className="mb-2">
            <span className="inline-block bg-indigo-50 text-indigo-600 rounded-md px-2.5 py-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wide">
              {product.category}
            </span>
          </div>

          {/* Product Name */}
          <h3
            title={product.name}
            className="text-sm sm:text-base font-bold text-gray-900 line-clamp-2 min-h-10 sm:min-h-12 group-hover:text-indigo-600 transition-colors"
          >
            {product.name}
          </h3>

          {/* Product Price */}
          <div className="mt-3">
            <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-gray-900">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </span>
          </div>

          {/* Stock Status */}
          <div className="mt-2 mb-4">

            {outOfStock ? (
              <div className="flex items-center gap-1.5 text-red-500">
                <PackageX size={15} />
                <span className="text-xs font-medium">
                  Currently unavailable
                </span>
              </div>
            ) : product.stock > 0 ? (
              <div className="flex items-center gap-1.5 text-emerald-600">
                <PackageCheck size={15} />
                <span className="text-xs font-medium">
                  In Stock
                </span>
              </div>
            ) : null}

          </div>

          {/* View Product */}
          <div className="mt-auto flex items-center justify-center gap-2 bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white rounded-xl py-2.5 sm:py-3 text-xs sm:text-sm font-semibold transition-all duration-200">
            View Product
            <ArrowRight size={16} />
          </div>

        </div>

      </Link>

    </article>
  );
}
