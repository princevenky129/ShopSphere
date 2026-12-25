import { useState, useEffect, useRef } from "react";
import axiosInstance from "../../api/axiosInstance";
import {
  Package,
  PackageCheck,
  PackageX,
  Plus,
  Pencil,
  Trash2,
  Search,
  UploadCloud,
  ImageOff,
  Loader2,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const EMPTY_PRODUCT = {
  name: "",
  price: "",
  category: "",
  stock: "",
  description: "",
  images: [],
};

const LIMIT = 10;

const inputStyle =
  "w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition";

const formatPrice = (price) =>
  Number(price).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_PRODUCT);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(null);

  const formRef = useRef(null);
  const requestId = useRef(0);

  useEffect(() => {
    fetchProducts();
  }, [page, search]);

  // Fetch products
  const fetchProducts = async () => {
    const currentRequest = ++requestId.current;

    setLoading(true);
    setError("");

    try {
      const res = await axiosInstance.get("/products", {
        params: {
          page,
          limit: LIMIT,
          ...(search ? { search } : {}),
        },
      });

      if (currentRequest !== requestId.current) return;

      setProducts(res.data.products || []);
      setTotalPages(Math.max(1, res.data.totalPages || 1));
      setTotalProducts(res.data.totalProducts ?? null);

    } catch (err) {
      if (currentRequest === requestId.current) {
        setError("Failed to load products.");
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  };

  // Search products
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchTerm.trim());
  };

  const clearSearch = () => {
    setSearchTerm("");
    setSearch("");
    setPage(1);
  };

  // Form input
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Cloudinary image upload
  const handleImageChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setUploadingImage(true);
    setUploadError("");

    try {
      const uploadData = new FormData();
      uploadData.append("image", file);

      const res = await axiosInstance.post(
        "/upload",
        uploadData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setFormData((prev) => ({
        ...prev,
        images: [res.data.url],
      }));

    } catch (err) {
      setUploadError("Image upload failed. Please try again.");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const resetForm = () => {
    setFormData(EMPTY_PRODUCT);
    setEditingId(null);
    setShowForm(false);
    setUploadError("");
  };

  const openAddForm = () => {
    setFormData(EMPTY_PRODUCT);
    setEditingId(null);
    setShowForm(true);
    setUploadError("");
    setError("");
    setSuccess("");
  };

  // Create or update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving || uploadingImage) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        await axiosInstance.put(
          `/products/${editingId}`,
          formData
        );

        setSuccess("Product updated successfully.");
      } else {
        await axiosInstance.post("/products", formData);

        setSuccess("Product created successfully.");
      }

      resetForm();
      fetchProducts();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to save product."
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit product
  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      price: product.price,
      category: product.category,
      stock: product.stock,
      description: product.description || "",
      images: product.images || [],
    });

    setEditingId(product._id);
    setShowForm(true);
    setUploadError("");
    setError("");
    setSuccess("");

    setTimeout(() => {
      formRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  };

  // Delete product
  const handleDelete = async (id) => {
    if (deletingId) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      await axiosInstance.delete(`/products/${id}`);

      if (editingId === id) {
        resetForm();
      }

      setSuccess("Product deleted successfully.");

      if (products.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        fetchProducts();
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const goToPage = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;

    setPage(newPage);
  };

  const inStock = products.filter(
    (product) => product.stock > 0
  ).length;

  const outOfStock = products.filter(
    (product) => product.stock === 0
  ).length;

  const busy =
    saving || uploadingImage || deletingId !== null;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">

      {/* Page Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold text-gray-900">
            Manage Products
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Manage your product catalogue, pricing and inventory.
          </p>

        </div>

        <button
          onClick={showForm ? resetForm : openAddForm}
          disabled={busy}
          className="flex items-center gap-2 bg-indigo-600 text-white rounded-xl px-5 py-3 text-sm font-semibold shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition"
        >

          {showForm ? (
            <>
              <X size={19} />
              Cancel
            </>
          ) : (
            <>
              <Plus size={19} />
              Add Product
            </>
          )}

        </button>

      </div>

      {/* Product Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {[
          {
            label:
              totalProducts !== null
                ? "Matching Products"
                : "Products on This Page",
            value: totalProducts ?? products.length,
            icon: Package,
            color: "text-indigo-600",
            background: "bg-indigo-50",
          },
          {
            label: "In Stock — This Page",
            value: inStock,
            icon: PackageCheck,
            color: "text-green-600",
            background: "bg-green-50",
          },
          {
            label: "Out of Stock — This Page",
            value: outOfStock,
            icon: PackageX,
            color: "text-red-500",
            background: "bg-red-50",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex items-center gap-4"
            >

              <div className={`${stat.background} ${stat.color} p-3 rounded-xl`}>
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

      {/* Error and Success Messages */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-600"
        >
          <AlertCircle size={19} className="shrink-0" />

          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl p-4 text-sm text-green-700"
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

      {/* Add / Edit Product Form */}
      {showForm && (
        <section
          ref={formRef}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6"
        >

          <div className="flex justify-between items-center mb-6">

            <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900">

              {editingId ? (
                <Pencil size={21} className="text-indigo-600" />
              ) : (
                <Package size={23} className="text-indigo-600" />
              )}

              {editingId ? "Edit Product" : "Add New Product"}

            </h2>

            <button
              onClick={resetForm}
              disabled={busy}
              aria-label="Close product form"
              className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg"
            >
              <X size={21} />
            </button>

          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <fieldset
              disabled={saving || deletingId !== null}
              className="grid grid-cols-1 sm:grid-cols-2 gap-5 min-w-0"
            >

              {[
                {
                  name: "name",
                  label: "Product Name",
                  placeholder: "Enter product name",
                  type: "text",
                },
                {
                  name: "category",
                  label: "Category",
                  placeholder: "Enter category",
                  type: "text",
                },
                {
                  name: "price",
                  label: "Price (₹)",
                  placeholder: "0.00",
                  type: "number",
                  min: "0",
                  step: "0.01",
                },
                {
                  name: "stock",
                  label: "Stock Quantity",
                  placeholder: "0",
                  type: "number",
                  min: "0",
                  step: "1",
                },
              ].map((field) => (
                <div key={field.name}>

                  <label
                    htmlFor={field.name}
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    {field.label}
                  </label>

                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    value={formData[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    min={field.min}
                    step={field.step}
                    required
                    className={inputStyle}
                  />

                </div>
              ))}

              {/* Product Description */}
              <div className="sm:col-span-2">

                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe your product..."
                  className={`${inputStyle} resize-y`}
                />

              </div>

              {/* Product Image Upload */}
              <div className="sm:col-span-2">

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Image
                </label>

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-indigo-200 rounded-2xl bg-indigo-50/50 p-7 text-center cursor-pointer hover:bg-indigo-50 transition">

                  {uploadingImage ? (
                    <Loader2
                      size={34}
                      className="text-indigo-600 animate-spin mb-3"
                    />
                  ) : (
                    <UploadCloud
                      size={35}
                      className="text-indigo-500 mb-3"
                    />
                  )}

                  <p className="text-sm font-semibold text-indigo-600">
                    {uploadingImage
                      ? "Uploading image..."
                      : "Click to upload product image"}
                  </p>

                  <p className="text-xs text-gray-500 mt-2">
                    JPG, PNG or WEBP
                  </p>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    disabled={uploadingImage || saving}
                    aria-label="Upload product image"
                    className="sr-only"
                  />

                </label>

                {uploadError && (
                  <p className="text-sm text-red-600 mt-2">
                    {uploadError}
                  </p>
                )}

                {formData.images.length > 0 && (
                  <div className="mt-4 flex items-center gap-4">

                    <img
                      src={formData.images[0]}
                      alt="Product preview"
                      className="w-28 h-28 object-contain bg-gray-50 rounded-xl border border-gray-200"
                    />

                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-medium text-green-600">
                        <CheckCircle2 size={16} />
                        Image Ready
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        Upload another image to replace it.
                      </p>
                    </div>

                  </div>
                )}

              </div>

            </fieldset>

            {/* Form Buttons */}
            <div className="flex flex-wrap gap-3 pt-2">

              <button
                type="submit"
                disabled={busy}
                className="flex items-center justify-center gap-2 bg-indigo-600 text-white rounded-xl px-6 py-3 text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
              >

                {saving && (
                  <Loader2 size={17} className="animate-spin" />
                )}

                {saving
                  ? "Saving Product..."
                  : editingId
                    ? "Update Product"
                    : "Create Product"}

              </button>

              <button
                type="button"
                onClick={resetForm}
                disabled={busy}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

            </div>

          </form>

        </section>
      )}

      {/* Product Catalogue */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

        {/* Search Bar */}
        <div className="p-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">

          <h2 className="text-lg font-semibold text-gray-900">
            Product Catalogue
          </h2>

          <form
            onSubmit={handleSearch}
            className="flex gap-2 w-full sm:w-auto"
          >

            <div className="relative flex-1">

              <Search
                size={19}
                className="absolute left-3 top-3 text-gray-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full sm:w-64 pl-10 pr-9 py-3 bg-gray-50 rounded-xl border border-gray-200 text-sm outline-none focus:border-indigo-500"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="absolute right-3 top-3 text-gray-400"
                >
                  <X size={17} />
                </button>
              )}

            </div>

            <button
              type="submit"
              className="bg-indigo-50 text-indigo-600 rounded-xl px-4 text-sm font-semibold hover:bg-indigo-100"
            >
              Search
            </button>

          </form>

        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center">

            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />

            <p className="text-sm text-gray-500 mt-3">
              Loading products...
            </p>

          </div>
        ) : error && products.length === 0 ? (
          <div className="py-12 text-center">

            <button
              onClick={fetchProducts}
              className="text-indigo-600 font-medium"
            >
              Try Again
            </button>

          </div>
        ) : products.length === 0 ? (
          <div className="py-16 text-center">

            <Package
              size={48}
              className="mx-auto text-indigo-300 mb-4"
            />

            <h3 className="font-semibold text-gray-900">
              No products found
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              {search
                ? "Try searching for another product."
                : "Add your first product to the catalogue."}
            </p>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-sm min-w-[650px]">

              <thead className="bg-gray-50 text-gray-500">

                <tr className="text-left">

                  <th className="px-5 py-4 font-medium">
                    Product
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Category
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Price
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Stock
                  </th>

                  <th className="px-5 py-4 font-medium">
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {products.map((product) => (
                  <tr
                    key={product._id}
                    className="hover:bg-indigo-50/30 transition-colors"
                  >

                    {/* Product Image and Name */}
                    <td className="p-5">

                      <div className="flex items-center gap-3">

                        <div className="w-14 h-14 shrink-0 bg-gray-50 border border-gray-100 rounded-xl overflow-hidden flex items-center justify-center">

                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <ImageOff
                              size={23}
                              className="text-gray-300"
                            />
                          )}

                        </div>

                        <span className="font-semibold text-gray-900">
                          {product.name}
                        </span>

                      </div>

                    </td>

                    {/* Category */}
                    <td className="p-5">

                      <span className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium whitespace-nowrap">
                        {product.category}
                      </span>

                    </td>

                    {/* Price */}
                    <td className="p-5 font-semibold text-indigo-600 whitespace-nowrap">
                      {formatPrice(product.price)}
                    </td>

                    {/* Stock */}
                    <td className="p-5">

                      <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${product.stock === 0
                          ? "bg-red-100 text-red-600"
                          : product.stock <= 10
                            ? "bg-amber-100 text-amber-700"
                            : "bg-green-100 text-green-700"
                        }`}>

                        {product.stock === 0
                          ? "Out of Stock"
                          : `${product.stock} in stock`}

                      </span>

                    </td>

                    {/* Action Buttons */}
                    <td className="p-5">

                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => handleEdit(product)}
                          disabled={busy}
                          title="Edit product"
                          aria-label={`Edit ${product.name}`}
                          className="bg-indigo-50 text-indigo-600 rounded-lg p-2.5 hover:bg-indigo-100 transition disabled:opacity-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(product._id)}
                          disabled={busy}
                          title="Delete product"
                          aria-label={`Delete ${product.name}`}
                          className="bg-red-50 text-red-500 rounded-lg p-2.5 hover:bg-red-100 transition disabled:opacity-50"
                        >

                          {deletingId === product._id ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <Trash2 size={17} />
                          )}

                        </button>

                      </div>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 p-5">

            <span className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </span>

            <div className="flex gap-2">

              <button
                onClick={() => goToPage(page - 1)}
                disabled={page === 1 || busy}
                className="flex items-center gap-1.5 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 hover:bg-indigo-50 disabled:opacity-40"
              >
                <ChevronLeft size={17} />

                Previous

              </button>

              <button
                onClick={() => goToPage(page + 1)}
                disabled={page === totalPages || busy}
                className="flex items-center gap-1.5 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 hover:bg-indigo-50 disabled:opacity-40"
              >
                Next

                <ChevronRight size={17} />
              </button>

            </div>

          </div>
        )}

      </section>

    </div>
  );
}

export default AdminProducts;