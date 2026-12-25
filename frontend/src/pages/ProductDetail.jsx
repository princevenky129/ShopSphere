
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";

import {
  ArrowLeft,
  ChevronRight,
  Heart,
  ShoppingCart,
  Star,
  Minus,
  Plus,
  PackageCheck,
  PackageX,
  ImageOff,
  UserRound,
  MessageSquare,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

function StarRating({ rating }) {
  const fullStars = Math.max(
    0,
    Math.min(5, Math.round(Number(rating) || 0))
  );

  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating || 0} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={17}
          className={
            star <= fullStars
              ? "fill-amber-400 text-amber-400"
              : "fill-gray-200 text-gray-200"
          }
        />
      ))}
    </div>
  );
}

const formatPrice = (price) =>
  Number(price).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const [addingToCart, setAddingToCart] = useState(false);
  const [addedMessage, setAddedMessage] = useState("");
  const [cartSuccess, setCartSuccess] = useState(false);

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistChecking, setWishlistChecking] = useState(false);

  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] =
    useState(true);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const fetchProduct = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axiosInstance.get(`/products/${id}`);
      setProduct(response.data);
    } catch (err) {
      setError("Product not found.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setQuantity(1);
    setSelectedImage(0);
    setAddedMessage("");
    setCartSuccess(false);
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");

    window.scrollTo({ top: 0, behavior: "instant" });

    fetchProduct();
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    const fetchRecommendations = async () => {
      setLoadingRecommendations(true);
      setRecommendations([]);

      try {
        const response = await axiosInstance.get(
          `/products/${id}/recommendations`
        );

        if (!cancelled) {
          setRecommendations(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setRecommendations([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingRecommendations(false);
        }
      }
    };

    fetchRecommendations();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    setIsWishlisted(false);

    if (!user) return;

    const checkWishlist = async () => {
      try {
        const response = await axiosInstance.get("/wishlist");

        const found = response.data.products.some(
          (p) => p._id === id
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
  }, [user, id]);

  const handleAddToCart = async () => {
    if (
      addingToCart ||
      !product ||
      quantity < 1 ||
      quantity > product.stock
    ) {
      return;
    }

    setAddingToCart(true);
    setAddedMessage("");
    setCartSuccess(false);

    try {
      await addItem(product, quantity);
      setAddedMessage("Successfully added to your cart!");
      setCartSuccess(true);
    } catch (err) {
      setAddedMessage(
        err.response?.data?.message ||
        err.message ||
        "Failed to add to cart."
      );
    } finally {
      setAddingToCart(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!user) {
      alert("Please log in to use your wishlist.");
      return;
    }

    if (wishlistChecking) return;

    setWishlistChecking(true);

    try {
      if (isWishlisted) {
        await axiosInstance.delete(`/wishlist/${id}`);
        setIsWishlisted(false);
      } else {
        await axiosInstance.post("/wishlist", {
          productId: id,
        });
        setIsWishlisted(true);
      }
    } catch (err) {
      alert("Unable to update wishlist. Please try again.");
    } finally {
      setWishlistChecking(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!reviewComment.trim()) {
      setReviewError("Please enter your review.");
      return;
    }

    setSubmittingReview(true);
    setReviewError("");

    try {
      await axiosInstance.post(`/products/${id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });

      await fetchProduct();

      setReviewComment("");
      setReviewRating(5);
    } catch (err) {
      setReviewError(
        err.response?.data?.message ||
        "Could not submit review."
      );
    } finally {
      setSubmittingReview(false);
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
          Loading product...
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
        <AlertCircle size={45} className="text-red-400 mb-4" />

        <h2 className="text-xl font-bold text-gray-900">
          {error}
        </h2>

        <Link
          to="/"
          className="mt-5 bg-indigo-600 text-white rounded-xl px-5 py-3 text-sm font-semibold"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  if (!product) return null;

  const images = product.images || [];
  const reviews = product.reviews || [];
  const averageRating = Number(product.averageRating) || 0;
  const numReviews = product.numReviews ?? reviews.length;
  const inStock = product.stock > 0;

  const userHasReviewed =
    user &&
    reviews.some(
      (review) =>
        review.user &&
        String(review.user?._id || review.user) ===
        String(user._id)
    );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

      {/* Breadcrumb Navigation */}
      <div className="flex items-center flex-wrap gap-2 text-xs sm:text-sm mb-6">

        <Link
          to="/"
          className="flex items-center gap-2 text-gray-500 hover:text-indigo-600"
        >
          <ArrowLeft size={16} />
          Home
        </Link>

        <ChevronRight size={14} className="text-gray-400" />

        <Link
          to={`/?category=${encodeURIComponent(product.category)}`}
          className="text-gray-500 hover:text-indigo-600"
        >
          {product.category}
        </Link>

        <ChevronRight size={14} className="text-gray-400" />

        <span className="font-semibold text-indigo-600">
          {product.name}
        </span>

      </div>

      {/* Main Product Card */}
      <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-4 sm:p-7 lg:p-9">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">

          {/* Product Gallery */}
          <div>

            <div className="relative aspect-square bg-slate-50 rounded-2xl overflow-hidden flex items-center justify-center">

              {images[selectedImage] ? (
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-gray-400">
                  <ImageOff size={45} strokeWidth={1.5} />
                  <span className="text-sm">
                    No image available
                  </span>
                </div>
              )}

              <span className="absolute bottom-4 left-4 bg-white/90 text-gray-600 text-xs font-semibold rounded-full px-3 py-1.5 shadow-sm">
                {images.length > 0
                  ? `${selectedImage + 1} / ${images.length}`
                  : "No images"}
              </span>

            </div>

            {/* Image Thumbnails */}
            {images.length > 1 && (
              <div className="flex items-center gap-3 mt-4 overflow-x-auto pb-2">

                {images.map((image, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={selectedImage === index}
                    className={`w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden border-2 bg-slate-50 transition-all cursor-pointer ${selectedImage === index
                      ? "border-indigo-600"
                      : "border-gray-100 hover:border-indigo-300"
                      }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}

              </div>
            )}

          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">

            <div className="mb-4">
              <span className="inline-block bg-indigo-50 text-indigo-600 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider">
                {product.category}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
              {product.name}
            </h1>

            {/* Rating Summary */}
            <div className="flex flex-wrap items-center gap-2 mt-4">

              <StarRating rating={averageRating} />

              <span className="text-sm font-bold text-gray-800">
                {averageRating.toFixed(1)}
              </span>

              <a
                href="#customer-reviews"
                className="text-sm text-gray-500 hover:text-indigo-600"
              >
                ({numReviews}{" "}
                {numReviews === 1 ? "review" : "reviews"})
              </a>

            </div>

            {/* Price */}
            <div className="mt-6">
              <p className="text-4xl sm:text-5xl font-extrabold tracking-tight text-indigo-600">
                ₹{formatPrice(product.price)}
              </p>
            </div>

            {/* Stock Status */}
            <div className="mt-5">

              {inStock ? (
                <span className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 rounded-lg px-3 py-2 text-sm font-semibold">
                  <PackageCheck size={18} />
                  In Stock · {product.stock} available
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 bg-red-50 text-red-600 rounded-lg px-3 py-2 text-sm font-semibold">
                  <PackageX size={18} />
                  Out of Stock
                </span>
              )}

            </div>

            <div className="border-t border-gray-100 my-6"></div>

            {/* Short Description */}
            <p className="text-gray-600 text-sm sm:text-base leading-relaxed line-clamp-3">
              {product.description}
            </p>

            <a
              href="#product-description"
              className="text-sm text-indigo-600 font-medium mt-2 hover:underline"
            >
              Read full description
            </a>

            {inStock && (
              <div className="mt-7">

                <label className="block text-sm font-bold text-gray-800 mb-3">
                  Quantity
                </label>

                {/* Quantity Selector */}
                <div className="inline-flex items-center border border-gray-200 bg-slate-50 rounded-xl overflow-hidden">

                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() =>
                      setQuantity((prev) => Math.max(1, prev - 1))
                    }
                    disabled={quantity <= 1 || addingToCart}
                    className="p-3 hover:bg-indigo-100 text-gray-700 disabled:opacity-30 cursor-pointer"
                  >
                    <Minus size={18} />
                  </button>

                  <span className="w-12 text-center font-bold text-gray-900">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      setQuantity((prev) =>
                        Math.min(product.stock, prev + 1)
                      )
                    }
                    disabled={
                      quantity >= product.stock || addingToCart
                    }
                    className="p-3 hover:bg-indigo-100 text-gray-700 disabled:opacity-30 cursor-pointer"
                  >
                    <Plus size={18} />
                  </button>

                </div>

                {/* Total Price */}
                <div className="flex items-center justify-between bg-slate-50 rounded-xl p-4 mt-5">

                  <span className="text-sm text-gray-500 font-medium">
                    Total Price
                  </span>

                  <span className="text-xl font-extrabold text-gray-900">
                    ₹{formatPrice(product.price * quantity)}
                  </span>

                </div>

              </div>
            )}

            {/* Purchase Actions */}
            <div className="flex items-center gap-3 mt-5">

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock || addingToCart}
                className="flex-1 flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-4 px-4 font-bold shadow-lg shadow-indigo-200 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {addingToCart ? (
                  <Loader2 size={21} className="animate-spin" />
                ) : (
                  <ShoppingCart size={21} />
                )}

                {addingToCart
                  ? "Adding..."
                  : inStock
                    ? "Add to Cart"
                    : "Out of Stock"}
              </button>

              <button
                type="button"
                onClick={handleToggleWishlist}
                disabled={wishlistChecking}
                aria-label={
                  isWishlisted
                    ? "Remove from wishlist"
                    : "Add to wishlist"
                }
                aria-pressed={isWishlisted}
                className={`w-14 h-14 shrink-0 flex items-center justify-center border rounded-xl transition-all cursor-pointer disabled:opacity-50 ${isWishlisted
                  ? "bg-red-50 border-red-200 text-red-500"
                  : "bg-white border-gray-200 text-gray-500 hover:text-red-500 hover:border-red-200"
                  }`}
              >
                <Heart
                  size={24}
                  className={isWishlisted ? "fill-red-500" : ""}
                />
              </button>

            </div>

            {/* Cart Feedback */}
            {addedMessage && (
              <div
                role="status"
                className={`flex items-center gap-2 rounded-xl p-3 mt-4 text-sm font-medium ${cartSuccess
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-600"
                  }`}
              >
                {cartSuccess ? (
                  <CheckCircle2 size={19} />
                ) : (
                  <AlertCircle size={19} />
                )}

                <span>{addedMessage}</span>
              </div>
            )}

          </div>

        </div>

      </section>

      {/* Product Description */}
      <section
        id="product-description"
        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-8 mt-8 scroll-mt-40"
      >

        <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 mb-5">
          Product Description
        </h2>

        <div className="border-t border-gray-100 pt-5">

          <p className="text-gray-600 leading-relaxed whitespace-pre-line text-sm sm:text-base">
            {product.description || "No description available."}
          </p>

        </div>

      </section>

      {/* Customer Reviews */}
      <section
        id="customer-reviews"
        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-8 mt-8 scroll-mt-40"
      >

        <div className="flex items-center gap-3 mb-6">

          <div className="bg-indigo-50 text-indigo-600 rounded-xl p-3">
            <MessageSquare size={23} />
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">
              Customer Reviews
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {reviews.some((review) => review.isDemoReview)
                ? "Includes sample reviews for demonstration purposes."
                : "Feedback from our customers"}
            </p>
          </div>

        </div>

        {/* Rating Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-6 bg-slate-50 rounded-2xl p-5 sm:p-6 mb-8">

          <div className="flex flex-col items-center justify-center">

            <span className="text-5xl font-extrabold text-gray-900">
              {averageRating.toFixed(1)}
            </span>

            <div className="mt-3">
              <StarRating rating={averageRating} />
            </div>

            <span className="text-sm text-gray-500 mt-2">
              {numReviews} total reviews
            </span>

          </div>

          <div className="space-y-3">

            {[5, 4, 3, 2, 1].map((rating) => {
              const count = reviews.filter(
                (review) => Number(review.rating) === rating
              ).length;

              const percentage =
                reviews.length > 0
                  ? Math.round((count / reviews.length) * 100)
                  : 0;

              return (
                <div
                  key={rating}
                  className="flex items-center gap-3"
                >

                  <span className="text-sm font-medium text-gray-600 w-3">
                    {rating}
                  </span>

                  <Star
                    size={14}
                    className="fill-amber-400 text-amber-400"
                  />

                  <div className="flex-1 h-2.5 rounded-full bg-gray-200 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <span className="text-xs text-gray-500 w-10 text-right">
                    {percentage}%
                  </span>

                </div>
              );
            })}

          </div>

        </div>

        {/* Individual Reviews */}
        {reviews.length === 0 ? (
          <div className="text-center py-8 mb-6">

            <MessageSquare
              size={38}
              className="mx-auto text-gray-300 mb-3"
            />

            <h3 className="font-semibold text-gray-700">
              No reviews yet
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              Be the first to review this product.
            </p>

          </div>
        ) : (
          <div className="space-y-4 mb-8">

            {reviews.map((review) => (
              <div
                key={review._id}
                className="border border-gray-100 rounded-2xl p-4 sm:p-5"
              >

                <div className="flex items-start gap-3">

                  <div className="w-11 h-11 shrink-0 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center">
                    <UserRound size={21} />
                  </div>

                  <div className="flex-1 min-w-0">

                    <div className="flex flex-wrap items-center justify-between gap-2">

                      <span className="font-bold text-gray-900">
                        {review.name}
                      </span>

                      <span className="text-xs text-gray-400">
                        {new Date(
                          review.createdAt
                        ).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>

                    </div>

                    <div className="mt-2">
                      <StarRating rating={review.rating} />
                    </div>

                    <p className="text-sm text-gray-600 leading-relaxed mt-3 whitespace-pre-wrap break-words">
                      {review.comment}
                    </p>

                  </div>

                </div>

              </div>
            ))}

          </div>
        )}

        {/* Login to Review */}
        {!user && (
          <div className="bg-indigo-50 rounded-xl p-5 text-center">

            <p className="text-sm text-gray-600">
              Want to share your experience?
            </p>

            <Link
              to="/login"
              className="inline-block mt-3 bg-indigo-600 text-white rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              Log in to Write a Review
            </Link>

          </div>
        )}

        {/* Already Reviewed */}
        {user && userHasReviewed && (
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 rounded-xl p-4 text-sm font-medium">

            <CheckCircle2 size={20} />
            You've already reviewed this product.

          </div>
        )}

        {/* Write Review Form */}
        {user && !userHasReviewed && (
          <form
            onSubmit={handleSubmitReview}
            className="bg-slate-50 rounded-2xl p-5 sm:p-6"
          >

            <h3 className="text-lg font-bold text-gray-900 mb-2">
              Write a Review
            </h3>

            <p className="text-sm text-gray-500 mb-5">
              Share your experience with other shoppers.
            </p>

            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Your Rating
            </label>

            {/* Clickable Star Rating */}
            <div className="flex items-center gap-2 mb-5">

              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  aria-label={`Rate ${rating} out of 5 stars`}
                  aria-pressed={reviewRating === rating}
                  onClick={() => setReviewRating(rating)}
                  className="hover:scale-110 transition-transform cursor-pointer"
                >
                  <Star
                    size={30}
                    className={
                      rating <= reviewRating
                        ? "fill-amber-400 text-amber-400"
                        : "fill-gray-200 text-gray-300"
                    }
                  />
                </button>
              ))}

              <span className="text-sm font-medium text-gray-500 ml-2">
                {reviewRating}/5
              </span>

            </div>

            <label
              htmlFor="review-comment"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Your Review
            </label>

            <textarea
              id="review-comment"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              required
              rows={4}
              placeholder="Share your thoughts about this product..."
              className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-y"
            />

            {reviewError && (
              <p role="alert" className="text-sm text-red-600 mt-3">
                {reviewError}
              </p>
            )}

            <button
              type="submit"
              disabled={submittingReview}
              className="flex items-center justify-center gap-2 mt-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 py-3 text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {submittingReview && (
                <Loader2 size={17} className="animate-spin" />
              )}

              {submittingReview
                ? "Submitting..."
                : "Submit Review"}
            </button>

          </form>
        )}

      </section>

      {/* Recommended Products */}
      {!loadingRecommendations && recommendations.length > 0 && (
        <section className="mt-10 mb-6">

          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={17} className="text-indigo-600" />

            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Discover More
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            You May Also Like
          </h2>

          <p className="text-sm text-gray-500 mt-2 mb-6">
            Explore more products you might love.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">

            {recommendations.map((rec) => (
              <ProductCard key={rec._id} product={rec} />
            ))}

          </div>

        </section>
      )}

    </div>
  );
}
