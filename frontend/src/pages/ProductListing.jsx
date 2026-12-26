import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import ProductCard from "../components/ProductCard";
import {
  ShoppingBag,
  ArrowRight,
  Sparkles,
  LayoutGrid,
  Laptop,
  Shirt,
  House,
  BookOpen,
  SlidersHorizontal,
  ArrowDownUp,
  Star,
  X,
} from "lucide-react";
const LIMIT = 8;

// Remount only the product-results component when filters change.
// Each query gets its own pages and abortable requests.
function ProductResults({ queryKey, paused }) {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const sentinelRef = useRef(null);
  const advancingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const fetchProducts = async () => {
      setLoading(true);
      setError("");
      setIsRetrying(false);

      const params = { ...JSON.parse(queryKey), page, limit: LIMIT };
      const deadline = Date.now() + 120000;

      while (!controller.signal.aborted && Date.now() < deadline) {
        try {
          const response = await axiosInstance.get("/products", {
            params,
            signal: controller.signal,
            timeout: Math.max(1, Math.min(30000, deadline - Date.now())),
          });

          if (controller.signal.aborted) return;

          const batch = response.data.products || [];
          setProducts((previous) => {
            const merged = new Map();
            if (page !== 1) {
              previous.forEach((product) => merged.set(product._id, product));
            }
            batch.forEach((product) => merged.set(product._id, product));
            return Array.from(merged.values());
          });

          const reportedPages = Number(response.data.totalPages);
          setTotalPages(
            Number.isFinite(reportedPages) && reportedPages >= 0
              ? Math.max(1, reportedPages)
              : page + (batch.length === LIMIT ? 1 : 0)
          );
          setTotalProducts(response.data.totalProducts ?? null);
          setIsRetrying(false);
          advancingRef.current = false;
          setLoading(false);
          return;
        } catch (err) {
          if (controller.signal.aborted) return;
          const status = err.response?.status;
          if (status >= 400 && status < 500 && status !== 408 && status !== 429) {
            break;
          }
          setIsRetrying(true);
          await new Promise((resolve) =>
            setTimeout(resolve, Math.min(5000, Math.max(0, deadline - Date.now())))
          );
        }
      }

      if (!controller.signal.aborted) {
        setError("Unable to load products. Please try again.");
        setIsRetrying(false);
        advancingRef.current = false;
        setLoading(false);
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, [queryKey, page, retryKey]);

  const hasMore = page < totalPages;

  const loadNextPage = () => {
    if (paused || loading || error || !hasMore || advancingRef.current) return;
    advancingRef.current = true;
    setLoading(true);
    setPage((previous) => previous + 1);
  };

  useEffect(() => {
    if (paused || loading || error || !hasMore || !sentinelRef.current) return;
    if (typeof IntersectionObserver === "undefined") return;

    const target = sentinelRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadNextPage();
        }
      },
      { rootMargin: "200px 0px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [paused, loading, error, page, hasMore]);

  const retry = () => {
    setError("");
    setLoading(true);
    setRetryKey((previous) => previous + 1);
  };

  return (
    <>
      {loading && products.length === 0 && (
        <div role="status" className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-5"></div>
          <h2 className="text-xl font-semibold text-gray-800">
            {isRetrying ? "Getting your store ready..." : "Loading products..."}
          </h2>
          <p className="text-sm text-gray-500 mt-2">
            Please wait while we load your products.
          </p>
          {isRetrying && (
            <p className="text-xs text-gray-400 mt-2">
              The server may take a moment to wake up.
            </p>
          )}
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p className="text-gray-500 text-center py-10">No products found.</p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

      {error ? (
        <div role="alert" className="flex flex-col items-center justify-center py-10 text-center">
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Try Again
          </button>
        </div>
      ) : (
        <div ref={sentinelRef} className="py-6 text-center">
          {loading && products.length > 0 ? (
            <div role="status" className="flex items-center justify-center gap-3 text-sm text-gray-500">
              <div className="w-5 h-5 border-2 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
              {isRetrying ? "Waiting for the server..." : "Loading more products..."}
            </div>
          ) : !loading && hasMore ? (
            <button
              type="button"
              onClick={loadNextPage}
              className={`text-xs font-medium text-indigo-600 hover:underline ${typeof IntersectionObserver === "undefined" ? "" : "sr-only focus:not-sr-only focus:inline-block"}`}
            >
              Load more products
            </button>
          ) : !loading && products.length > 0 ? (
            <p className="text-sm font-medium text-gray-500">
              You've explored all products.
            </p>
          ) : null}
          {products.length > 0 && (
            <p className="text-xs text-gray-400 mt-2">
              Showing {products.length}{totalProducts !== null ? ` of ${totalProducts}` : ""} products
            </p>
          )}
        </div>
      )}
    </>
  );
}

export default function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "";

  // NEW: read price/rating filters from the URL, same pattern as everything else
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const minRating = searchParams.get("minRating") || "";

  // NEW: local input state for the price boxes.
  // This is SEPARATE from the URL state above — typing here does NOT
  // trigger a re-fetch. It only syncs to the URL (and triggers a fetch)
  // when the user clicks "Apply".
  const [minPriceInput, setMinPriceInput] = useState(minPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice);

  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [ratingInput, setRatingInput] = useState(minRating);
  const [filterError, setFilterError] = useState("");

  // Helper: builds the "next" params object carrying forward every filter
  // that should survive the change, minus page (so it resets to 1).
  // This avoids repeating the same 6 lines in every handler below.
  const buildParams = (overrides) => {
    const merged = {
      category,
      search,
      sort,
      minPrice,
      maxPrice,
      minRating,
      ...overrides,
    };

    const next = {};
    Object.entries(merged).forEach(([key, value]) => {
      // Only keep values that are actually meaningful
      if (value !== undefined && value !== null && value !== "") {
        next[key] = String(value);
      }
    });

    return next;
  };

  const handleCategoryClick = (cat) => {
    setSearchParams(buildParams({ category: cat || undefined }));
  };

  const handleSortChange = (e) => {
    const newSort = e.target.value;
    setSearchParams(buildParams({ sort: newSort || undefined }));
  };


  const handleOpenFilters = () => {
    setMinPriceInput(minPrice);
    setMaxPriceInput(maxPrice);
    setRatingInput(minRating);
    setFilterError("");
    setFilterDrawerOpen(true);
  };

  const handleApplyFilters = () => {
    if (
      (minPriceInput !== "" && Number(minPriceInput) < 0) ||
      (maxPriceInput !== "" && Number(maxPriceInput) < 0)
    ) {
      setFilterError("Price cannot be negative.");
      return;
    }

    if (
      minPriceInput !== "" &&
      maxPriceInput !== "" &&
      Number(minPriceInput) > Number(maxPriceInput)
    ) {
      setFilterError("Maximum price must be greater than or equal to minimum price.");
      return;
    }

    setSearchParams(
      buildParams({
        minPrice: minPriceInput || undefined,
        maxPrice: maxPriceInput || undefined,
        minRating: ratingInput || undefined,
      })
    );

    setFilterError("");
    setFilterDrawerOpen(false);
  };

  const handleClearFilters = () => {
    setMinPriceInput("");
    setMaxPriceInput("");
    setRatingInput("");
    setFilterError("");

    setSearchParams(
      buildParams({
        minPrice: undefined,
        maxPrice: undefined,
        minRating: undefined,
      })
    );
  };

  useEffect(() => {
    if (!filterDrawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setFilterDrawerOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [filterDrawerOpen]);



  const activeFilterCount =
    Number(Boolean(minPrice || maxPrice)) +
    Number(Boolean(minRating));


  const queryKey = JSON.stringify(buildParams({}));

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

      {/* Premium Hero Banner */}
      {!search && !category && (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-700 to-violet-600 px-6 sm:px-10 lg:px-12 py-10 sm:py-14 mb-10 shadow-xl shadow-indigo-200/50">

          {/* Decorative Background */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/5 pointer-events-none"></div>
          <div className="absolute -bottom-40 right-20 w-96 h-96 rounded-full bg-white/5 pointer-events-none"></div>
          <div className="absolute top-10 right-1/3 w-24 h-24 rounded-full bg-violet-400/10 blur-2xl pointer-events-none"></div>

          <div className="relative z-10 flex items-center justify-between gap-8">

            {/* Hero Content */}
            <div className="max-w-xl">

              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-xs font-semibold tracking-wider text-indigo-100 mb-5">
                <Sparkles size={15} />
                WELCOME TO SHOPSPHERE
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Discover More.
                <span className="block text-violet-200">
                  Shop Smarter.
                </span>
              </h1>

              <p className="text-indigo-100 text-sm sm:text-base leading-relaxed mt-5 max-w-md">
                Explore your favourite products across electronics,
                fashion, home essentials and more — all in one place.
              </p>

              <button
                type="button"
                onClick={() =>
                  document.getElementById("explore-products")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  })
                }
                className="inline-flex items-center gap-3 mt-7 bg-white text-indigo-700 hover:bg-indigo-50 px-6 py-3 rounded-xl font-bold text-sm shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                Shop Now
                <ArrowRight size={19} />
              </button>

            </div>

            {/* Shopping Illustration */}
            <div
              aria-hidden="true"
              className="hidden md:flex relative items-center justify-center w-64 lg:w-80 shrink-0"
            >

              <div className="absolute w-56 h-56 rounded-full bg-white/10 blur-sm"></div>

              <div className="relative bg-white/10 border border-white/20 backdrop-blur-sm rounded-[2rem] p-10 rotate-[-10deg] shadow-2xl">
                <ShoppingBag
                  size={130}
                  strokeWidth={1.3}
                  className="text-violet-100"
                />
              </div>

              <div className="absolute bottom-0 right-0 bg-violet-300 rounded-2xl p-5 rotate-12 shadow-xl">
                <ShoppingBag
                  size={48}
                  strokeWidth={1.8}
                  className="text-indigo-800"
                />
              </div>

              <Sparkles
                size={32}
                className="absolute top-0 right-4 text-violet-200"
              />

              <Sparkles
                size={24}
                className="absolute bottom-4 left-0 text-indigo-200"
              />

            </div>

          </div>
        </section>
      )}

      {/* Explore Products Heading */}
      <div
        id="explore-products"
        className="mb-6 scroll-mt-44"
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="w-7 h-1 bg-indigo-600 rounded-full"></span>
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Our Collection
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
          Explore Products
        </h2>

        <p className="text-sm text-gray-500 mt-2">
          Discover something you'll love.
        </p>
      </div>


      <p className="mb-4 text-xs text-gray-500">
        ShopSphere is a demonstration store. Some catalog listings
        contain illustrative product images and sample reviews.
      </p>

      {/* Categories and Filter Toolbar */}
      <div className="w-full min-w-0 flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-8">

        {/* Category Buttons */}
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto min-w-0 max-w-full pb-2">

          {[
            { value: "", label: "All Products", icon: LayoutGrid },
            { value: "Electronics", label: "Electronics", icon: Laptop },
            { value: "Clothing", label: "Clothing", icon: Shirt },
            { value: "Home", label: "Home", icon: House },
            { value: "Books", label: "Books", icon: BookOpen },
          ].map(({ value, label, icon: Icon }) => (
            <button
              key={value || "all"}
              onClick={() => handleCategoryClick(value)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${category === value
                ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200"
                : "bg-white text-gray-700 border-gray-200 hover:border-indigo-400 hover:bg-indigo-50"
                }`}
            >
              <Icon
                size={18}
                className={
                  category === value
                    ? "text-white"
                    : "text-indigo-600"
                }
              />
              {label}
            </button>
          ))}

        </div>

        {/* Filter and Sort Buttons */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">

          <button
            type="button"
            onClick={handleOpenFilters}
            aria-expanded={filterDrawerOpen}
            aria-controls="product-filter-drawer"
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <SlidersHorizontal size={18} />
            Filters

            {activeFilterCount > 0 && (
              <span className="bg-white text-indigo-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-3">

            <ArrowDownUp size={18} className="text-indigo-600" />

            <select
              value={sort}
              onChange={handleSortChange}
              aria-label="Sort products"
              className="bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer"
            >
              <option value="">Sort by: Default</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popularity">Popularity</option>
            </select>

          </div>

        </div>

      </div>

      {/* Active Filter Summary */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">

          <span className="text-sm font-medium text-gray-500">
            Active filters:
          </span>

          {(minPrice || maxPrice) && (
            <span className="bg-indigo-100 text-indigo-700 rounded-full px-3 py-1.5 text-xs font-semibold">
              {minPrice && maxPrice
                ? `₹${minPrice} – ₹${maxPrice}`
                : minPrice
                  ? `From ₹${minPrice}`
                  : `Up to ₹${maxPrice}`}
            </span>
          )}

          {minRating && (
            <span className="flex items-center gap-1 bg-indigo-100 text-indigo-700 rounded-full px-3 py-1.5 text-xs font-semibold">
              <Star size={13} className="fill-amber-400 text-amber-400" />
              {minRating} stars or higher
            </span>
          )}

          <button
            onClick={handleClearFilters}
            className="text-sm text-red-500 hover:text-red-700 font-medium cursor-pointer"
          >
            Clear all
          </button>

        </div>
      )}

      {/* Filter Drawer Overlay */}
      <div
        onClick={() => setFilterDrawerOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-gray-950/50 backdrop-blur-[2px] transition-opacity duration-300 ${filterDrawerOpen
          ? "opacity-100"
          : "opacity-0 pointer-events-none"
          }`}
      />

      {/* Right Side Filter Drawer */}
      <aside
        id="product-filter-drawer"
        role="dialog"
        aria-modal={filterDrawerOpen ? true : undefined}
        aria-label="Filter products"
        inert={!filterDrawerOpen}
        className={`fixed top-0 right-0 z-[70] h-dvh w-full max-w-sm bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${filterDrawerOpen
          ? "translate-x-0"
          : "translate-x-full"
          }`}
      >

        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">

          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
              <SlidersHorizontal size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Filter Products
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Find exactly what you need
              </p>
            </div>
          </div>

          <button
            onClick={() => setFilterDrawerOpen(false)}
            aria-label="Close filters"
            className="p-2 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
          >
            <X size={23} />
          </button>

        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">

          {/* Price Range */}
          <section>

            <h3 className="font-bold text-gray-900 mb-1">
              Price Range
            </h3>

            <p className="text-xs text-gray-500 mb-4">
              Set your preferred budget
            </p>

            <div className="grid grid-cols-2 gap-3">

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">
                  Minimum Price
                </label>

                <input
                  type="number"
                  min="0"
                  aria-label="Minimum price"
                  placeholder="₹ 0"
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">
                  Maximum Price
                </label>

                <input
                  type="number"
                  min="0"
                  aria-label="Maximum price"
                  placeholder="₹ Any"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  className="w-full bg-slate-50 border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>

            </div>

            {filterError && (
              <p role="alert" className="text-sm text-red-600 mt-3">
                {filterError}
              </p>
            )}

          </section>

          <div className="border-t border-gray-100"></div>

          {/* Customer Rating */}
          <section>

            <h3 className="font-bold text-gray-900 mb-1">
              Customer Rating
            </h3>

            <p className="text-xs text-gray-500 mb-4">
              Choose a minimum customer rating
            </p>

            <div className="space-y-2">

              {["", "4", "3", "2", "1"].map((rating) => (
                <label
                  key={rating || "all"}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 cursor-pointer transition-all ${ratingInput === rating
                    ? "border-indigo-400 bg-indigo-50"
                    : "border-gray-100 hover:bg-gray-50"
                    }`}
                >

                  <input
                    type="radio"
                    name="customerRating"
                    value={rating}
                    checked={ratingInput === rating}
                    onChange={() => setRatingInput(rating)}
                    className="w-4 h-4 accent-indigo-600"
                  />

                  {rating === "" ? (
                    <span className="text-sm font-medium text-gray-700">
                      All ratings
                    </span>
                  ) : (
                    <>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={19}
                            className={
                              star <= Number(rating)
                                ? "fill-amber-400 text-amber-400"
                                : "fill-gray-200 text-gray-200"
                            }
                          />
                        ))}
                      </div>

                      <span className="text-xs text-gray-500">
                        & above
                      </span>
                    </>
                  )}

                </label>
              ))}

            </div>

          </section>

        </div>

        {/* Drawer Footer */}
        <div className="border-t border-gray-100 p-5 bg-white space-y-3">

          <button
            onClick={handleApplyFilters}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3.5 font-semibold transition-colors cursor-pointer"
          >
            Apply Filters
          </button>

          <button
            onClick={handleClearFilters}
            className="w-full border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-xl py-3 font-medium transition-colors cursor-pointer"
          >
            Reset Filters
          </button>

        </div>

      </aside>



      {search && (
        <p className="text-sm text-gray-500 mb-4">
          Showing results for "<span className="font-medium">{search}</span>"
        </p>
      )}


      <ProductResults
        key={queryKey}
        queryKey={queryKey}
        paused={filterDrawerOpen}
      />
    </div>
  );
}
