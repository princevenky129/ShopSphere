import { useState, useEffect } from "react";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import {
  UserRound,
  Camera,
  Mail,
  CalendarDays,
  ShieldCheck,
  MapPin,
  Pencil,
  Trash2,
  Plus,
  Headphones,
  Phone,
  Clock,
  MessageCircle,
  Loader2,
  X,
  CheckCircle2,
} from "lucide-react";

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

const inputStyle =
  "w-full border border-gray-200 bg-gray-50 p-3 rounded-xl text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition";

const cardStyle =
  "bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6";

const primaryButton =
  "bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-50";

const secondaryButton =
  "border border-gray-200 px-5 py-2.5 rounded-xl text-sm hover:bg-gray-50 disabled:opacity-50";

export default function Profile() {
  const { updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Profile editing
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  const [currentPasswordForEmail, setCurrentPasswordForEmail] =
    useState("");

  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  // Password change
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  // Profile picture
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [pictureError, setPictureError] = useState("");

  // Address management
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [addressError, setAddressError] = useState("");
  const [savingAddress, setSavingAddress] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  // Fetch profile
  const fetchProfile = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await axiosInstance.get("/users/profile");

      setProfile(res.data);

      setFormData({
        name: res.data.name,
        email: res.data.email,
      });
    } catch (err) {
      setError("Could not load your profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const emailChanged =
    formData.email.trim().toLowerCase() !==
    profile?.email?.trim().toLowerCase();

  // Save profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    setSaveError("");
    setSaveSuccess("");

    if (emailChanged && !currentPasswordForEmail) {
      setSaveError(
        "Enter your current password to change your email."
      );
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
      };

      if (emailChanged) {
        payload.currentPassword = currentPasswordForEmail;
      }

      const res = await axiosInstance.put(
        "/users/profile",
        payload
      );

      setProfile(res.data);

      setFormData({
        name: res.data.name,
        email: res.data.email,
      });

      updateUser({
        name: res.data.name,
        email: res.data.email,
      });

      setSaveSuccess("Profile updated successfully.");
      setEditing(false);
      setCurrentPasswordForEmail("");
    } catch (err) {
      setSaveError(
        err.response?.data?.message ||
        "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setFormData({
      name: profile.name,
      email: profile.email,
    });

    setCurrentPasswordForEmail("");
    setSaveError("");
    setEditing(false);
  };

  // Change password
  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (
      passwordData.newPassword !==
      passwordData.confirmNewPassword
    ) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError(
        "New password must be at least 6 characters."
      );
      return;
    }

    setChangingPassword(true);

    try {
      await axiosInstance.put("/users/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      setPasswordSuccess("Password changed successfully.");

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });

      setShowPasswordForm(false);
    } catch (err) {
      setPasswordError(
        err.response?.data?.message ||
        "Failed to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  // Upload profile picture
  const handlePictureChange = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setUploadingPicture(true);
    setPictureError("");

    try {
      const uploadData = new FormData();
      uploadData.append("image", file);

      const uploadRes = await axiosInstance.post(
        "/upload",
        uploadData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const newPictureUrl = uploadRes.data.url;

      const updateRes = await axiosInstance.put(
        "/users/profile",
        {
          profilePicture: newPictureUrl,
        }
      );

      setProfile(updateRes.data);

      updateUser({
        profilePicture: updateRes.data.profilePicture,
      });
    } catch (err) {
      setPictureError("Failed to upload profile picture.");
    } finally {
      setUploadingPicture(false);
      e.target.value = "";
    }
  };

  // Add address
  const openAddAddressModal = () => {
    setAddressForm(EMPTY_ADDRESS);
    setEditingAddressId(null);
    setAddressError("");
    setShowAddressModal(true);
  };

  // Edit address
  const openEditAddressModal = (address) => {
    setAddressForm({
      fullName: address.fullName,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 || "",
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      isDefault: address.isDefault,
    });

    setEditingAddressId(address._id);
    setAddressError("");
    setShowAddressModal(true);
  };

  const closeAddressModal = () => {
    if (savingAddress) return;

    setShowAddressModal(false);
    setAddressError("");
  };

  const handleAddressFormChange = (e) => {
    const { name, value, type, checked } = e.target;

    setAddressForm({
      ...addressForm,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Save address
  const handleSaveAddress = async (e) => {
    e.preventDefault();

    setAddressError("");
    setSavingAddress(true);

    try {
      let res;

      if (editingAddressId) {
        res = await axiosInstance.put(
          `/users/addresses/${editingAddressId}`,
          addressForm
        );
      } else {
        res = await axiosInstance.post(
          "/users/addresses",
          addressForm
        );
      }

      setProfile((prev) => ({
        ...prev,
        addresses: res.data,
      }));

      setShowAddressModal(false);
      setError("");
    } catch (err) {
      setAddressError(
        err.response?.data?.message ||
        "Failed to save address."
      );
    } finally {
      setSavingAddress(false);
    }
  };

  // Delete address
  const handleDeleteAddress = async (addressId) => {
    const confirmDelete = window.confirm(
      "Delete this address?"
    );

    if (!confirmDelete) return;

    setError("");

    try {
      const res = await axiosInstance.delete(
        `/users/addresses/${addressId}`
      );

      setProfile((prev) => ({
        ...prev,
        addresses: res.data,
      }));
    } catch (err) {
      setError("Failed to delete address.");
    }
  };

  // Set default address
  const handleSetDefaultAddress = async (addressId) => {
    setError("");

    try {
      const res = await axiosInstance.put(
        `/users/addresses/${addressId}/set-default`
      );

      setProfile((prev) => ({
        ...prev,
        addresses: res.data,
      }));
    } catch (err) {
      setError("Failed to set default address.");
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="w-9 h-9 text-indigo-600 animate-spin" />

        <p className="text-gray-500 mt-4">
          Loading your profile...
        </p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-16">

        <p className="text-red-600">
          {error || "Could not load your profile."}
        </p>

        <button
          onClick={fetchProfile}
          className={`${primaryButton} mt-4`}
        >
          Try Again
        </button>

      </div>
    );
  }

  const isAdmin = profile.role === "admin";
  const addresses = profile.addresses || [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

      {/* Page Heading */}
      <h1 className="text-3xl font-bold text-gray-900">
        My Profile
      </h1>

      <p className="text-sm text-gray-500 mt-2 mb-7">
        Manage your personal information and account settings.
      </p>

      {error && (
        <p role="alert" className="bg-red-50 text-red-600 rounded-xl p-4 mb-5">
          {error}
        </p>
      )}

      {/* Profile Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 sm:p-8 text-white mb-6 shadow-lg">

        <div className="absolute -top-20 -right-16 w-64 h-64 rounded-full bg-white/10" />

        <div className="relative flex flex-col sm:flex-row items-center text-center sm:text-left gap-5">

          <div className="relative">

            {profile.profilePicture && !isAdmin ? (
              <img
                src={profile.profilePicture}
                alt="Profile"
                className="w-24 h-24 rounded-full object-cover border-4 border-white/50 shadow-md"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-white/20 border-4 border-white/30 flex items-center justify-center text-4xl font-bold">
                {profile.name?.[0]?.toUpperCase()}
              </div>
            )}

            {!isAdmin && (
              <label className="absolute bottom-0 right-0 bg-white text-indigo-600 p-2.5 rounded-full shadow-md cursor-pointer hover:bg-indigo-50">

                {uploadingPicture ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Camera size={18} />
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePictureChange}
                  disabled={uploadingPicture}
                  aria-label="Change profile picture"
                  className="sr-only"
                />

              </label>
            )}

          </div>

          <div className="min-w-0">

            <h2 className="text-2xl sm:text-3xl font-bold break-words">
              {profile.name}
            </h2>

            <p className="text-indigo-100 text-sm mt-2 break-all">
              {profile.email}
            </p>

            <span className="inline-block bg-white/20 rounded-full px-3 py-1 mt-3 text-xs font-medium capitalize">
              {profile.role} Account
            </span>

            {uploadingPicture && (
              <p className="mt-2 text-sm">
                Uploading profile picture...
              </p>
            )}

            {pictureError && (
              <p className="mt-2 text-sm text-red-200">
                {pictureError}
              </p>
            )}

          </div>

        </div>
      </div>

      {/* Main Profile Layout */}
      <div className={`grid grid-cols-1 gap-6 items-start ${!isAdmin ? "lg:grid-cols-2" : ""
        }`}>

        {/* Left Column */}
        <div className="space-y-6">

          {/* Personal Information */}
          <section className={cardStyle}>

            <div className="flex items-center justify-between gap-3 mb-5">

              <h2 className="flex items-center gap-3 text-lg font-semibold text-gray-900">
                <UserRound size={22} className="text-indigo-600" />
                Personal Information
              </h2>

              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline"
                >
                  <Pencil size={15} />
                  Edit
                </button>
              )}

            </div>

            {saveSuccess && !editing && (
              <p className="flex items-center gap-2 bg-green-50 rounded-xl p-3 mb-4 text-sm text-green-600">
                <CheckCircle2 size={17} />
                {saveSuccess}
              </p>
            )}

            {!editing ? (
              <div className="space-y-4">

                <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">

                  <UserRound size={20} className="text-indigo-500" />

                  <div>
                    <p className="text-xs text-gray-500">
                      Full Name
                    </p>
                    <p className="font-medium text-gray-900 mt-1">
                      {profile.name}
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">

                  <Mail
                    size={20}
                    className="text-indigo-500 shrink-0"
                  />

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Email Address
                    </p>
                    <p className="font-medium text-sm text-gray-900 mt-1 break-all">
                      {profile.email}
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">

                  <CalendarDays size={20} className="text-indigo-500" />

                  <div>
                    <p className="text-xs text-gray-500">
                      Member Since
                    </p>

                    <p className="font-medium text-gray-900 mt-1">
                      {new Date(profile.createdAt).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>

                </div>

              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-4">

                <div>
                  <label htmlFor="profileName" className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>

                  <input
                    id="profileName"
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    required
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label htmlFor="profileEmail" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>

                  <input
                    id="profileEmail"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                    className={inputStyle}
                  />
                </div>

                {emailChanged && (
                  <div>

                    <label htmlFor="emailPassword" className="block text-sm font-medium text-gray-700 mb-2">
                      Current Password
                    </label>

                    <input
                      id="emailPassword"
                      type="password"
                      autoComplete="current-password"
                      value={currentPasswordForEmail}
                      onChange={(e) =>
                        setCurrentPasswordForEmail(e.target.value)
                      }
                      required
                      placeholder="Enter current password"
                      className={inputStyle}
                    />

                    <p className="text-xs text-gray-500 mt-1">
                      Required to change your email address.
                    </p>

                  </div>
                )}

                {saveError && (
                  <p className="text-sm text-red-600">
                    {saveError}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">

                  <button
                    type="submit"
                    disabled={saving}
                    className={primaryButton}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={cancelEdit}
                    disabled={saving}
                    className={secondaryButton}
                  >
                    Cancel
                  </button>

                </div>

              </form>
            )}

          </section>

          {/* Account Security */}
          <section className={cardStyle}>

            <h2 className="flex items-center gap-3 text-lg font-semibold text-gray-900 mb-3">

              <ShieldCheck size={22} className="text-indigo-600" />

              Account Security

            </h2>

            <p className="text-sm text-gray-500 mb-4">
              Manage your account password.
            </p>

            {passwordSuccess && !showPasswordForm && (
              <p className="bg-green-50 rounded-xl p-3 mb-4 text-sm text-green-600">
                {passwordSuccess}
              </p>
            )}

            {!showPasswordForm ? (
              <button
                onClick={() => setShowPasswordForm(true)}
                className="bg-indigo-50 text-indigo-600 font-semibold rounded-xl px-4 py-2.5 text-sm hover:bg-indigo-100"
              >
                Change Password
              </button>
            ) : (
              <form
                onSubmit={handleChangePassword}
                className="space-y-4"
              >

                {[
                  {
                    name: "currentPassword",
                    label: "Current Password",
                  },
                  {
                    name: "newPassword",
                    label: "New Password",
                  },
                  {
                    name: "confirmNewPassword",
                    label: "Confirm New Password",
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
                      type="password"
                      name={field.name}
                      value={passwordData[field.name]}
                      onChange={handlePasswordChange}
                      autoComplete={
                        field.name === "currentPassword"
                          ? "current-password"
                          : "new-password"
                      }
                      required
                      placeholder={field.label}
                      className={inputStyle}
                    />

                  </div>
                ))}

                {passwordError && (
                  <p className="text-sm text-red-600">
                    {passwordError}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">

                  <button
                    type="submit"
                    disabled={changingPassword}
                    className={primaryButton}
                  >
                    {changingPassword
                      ? "Saving..."
                      : "Update Password"}
                  </button>

                  <button
                    type="button"
                    disabled={changingPassword}
                    onClick={() => {
                      setShowPasswordForm(false);

                      setPasswordData({
                        currentPassword: "",
                        newPassword: "",
                        confirmNewPassword: "",
                      });

                      setPasswordError("");
                    }}
                    className={secondaryButton}
                  >
                    Cancel
                  </button>

                </div>

              </form>
            )}

          </section>

        </div>

        {/* Right Column — Customers Only */}
        {!isAdmin && (
          <div className="space-y-6">

            {/* Saved Addresses */}
            <section className={cardStyle}>

              <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                <h2 className="flex items-center gap-3 text-lg font-semibold text-gray-900">

                  <MapPin size={22} className="text-indigo-600" />

                  Saved Addresses

                </h2>

                <button
                  onClick={openAddAddressModal}
                  className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:underline"
                >
                  <Plus size={17} />
                  Add Address
                </button>

              </div>

              {addresses.length === 0 ? (
                <div className="text-center rounded-xl bg-gray-50 py-8">

                  <MapPin size={35} className="text-indigo-300 mx-auto mb-3" />

                  <p className="text-sm text-gray-500">
                    No saved addresses yet.
                  </p>

                  <button
                    onClick={openAddAddressModal}
                    className="text-sm font-medium text-indigo-600 mt-3 hover:underline"
                  >
                    Add your first address
                  </button>

                </div>
              ) : (
                <div className="space-y-4">

                  {addresses.map((address) => (
                    <div
                      key={address._id}
                      className={`rounded-xl border p-4 text-sm ${address.isDefault
                        ? "border-indigo-200 bg-indigo-50/50"
                        : "border-gray-200 bg-gray-50"
                        }`}
                    >

                      {address.isDefault && (
                        <span className="inline-block bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full text-xs font-semibold mb-3">
                          Default Address
                        </span>
                      )}

                      <p className="font-semibold text-gray-900">
                        {address.fullName}
                      </p>

                      <div className="text-gray-600 leading-relaxed mt-2">

                        <p>{address.phone}</p>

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

                      <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-gray-200">

                        <button
                          onClick={() =>
                            openEditAddressModal(address)
                          }
                          className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            handleDeleteAddress(address._id)
                          }
                          className="flex items-center gap-1 text-xs font-medium text-red-500 hover:underline"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>

                        {!address.isDefault && (
                          <button
                            onClick={() =>
                              handleSetDefaultAddress(address._id)
                            }
                            className="text-xs font-medium text-gray-600 hover:text-indigo-600"
                          >
                            Set as Default
                          </button>
                        )}

                      </div>

                    </div>
                  ))}

                </div>
              )}

            </section>

            {/* Customer Support */}
            <section className={cardStyle}>

              <h2 className="flex items-center gap-3 text-lg font-semibold text-gray-900 mb-4">

                <Headphones size={22} className="text-indigo-600" />

                Customer Support

              </h2>

              <p className="text-sm text-gray-500 mb-5">
                Need help? Get in touch with us.
              </p>

              <div className="space-y-4 text-sm">

                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=venkyvenkyy129@gmail.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-gray-700 hover:text-indigo-600 break-all"
                >
                  <Mail
                    size={19}
                    className="text-indigo-500 shrink-0"
                  />

                  venkyvenkyy129@gmail.com

                </a>

                <a
                  href="https://wa.me/918904629757"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-gray-700 hover:text-indigo-600"
                >
                  <Phone size={19} className="text-indigo-500" />

                  +91 8904629757

                </a>

                <div className="flex items-center gap-3 text-gray-700">

                  <Clock
                    size={19}
                    className="text-indigo-500 shrink-0"
                  />

                  Mon - Sat, 9:00 AM - 6:00 PM

                </div>

              </div>

              <a
                href="https://wa.me/918904629757"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex items-center justify-center gap-2 bg-green-600 text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-green-700 transition"
              >

                <MessageCircle size={19} />

                Chat with Us

              </a>

            </section>

          </div>
        )}

      </div>

      {/* Add / Edit Address Modal */}
      {showAddressModal && (
        <div
          className="fixed inset-0 z-[80] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeAddressModal}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="addressModalTitle"
            className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="flex items-center justify-between mb-6">

              <h3 id="addressModalTitle" className="flex items-center gap-2 text-xl font-bold text-gray-900">

                <MapPin size={23} className="text-indigo-600" />

                {editingAddressId ? "Edit Address" : "Add New Address"}

              </h3>

              <button
                onClick={closeAddressModal}
                disabled={savingAddress}
                aria-label="Close address form"
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
              >
                <X size={21} />
              </button>

            </div>

            <form onSubmit={handleSaveAddress} className="space-y-4">

              <fieldset
                disabled={savingAddress}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0"
              >

                {[
                  {
                    name: "fullName",
                    label: "Full Name",
                    full: true,
                  },
                  {
                    name: "phone",
                    label: "Phone Number",
                    full: true,
                  },
                  {
                    name: "addressLine1",
                    label: "Address Line 1",
                    full: true,
                  },
                  {
                    name: "addressLine2",
                    label: "Address Line 2 (Optional)",
                    full: true,
                    optional: true,
                  },
                  {
                    name: "city",
                    label: "City",
                  },
                  {
                    name: "state",
                    label: "State",
                  },
                  {
                    name: "postalCode",
                    label: "Postal Code",
                  },
                  {
                    name: "country",
                    label: "Country",
                  },
                ].map((field) => (
                  <div
                    key={field.name}
                    className={field.full ? "sm:col-span-2" : ""}
                  >

                    <label
                      htmlFor={`address-${field.name}`}
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      {field.label}
                    </label>

                    <input
                      id={`address-${field.name}`}
                      name={field.name}
                      value={addressForm[field.name]}
                      onChange={handleAddressFormChange}
                      type={field.name === "phone" ? "tel" : "text"}
                      required={!field.optional}
                      className={inputStyle}
                    />

                  </div>
                ))}

                <label className="sm:col-span-2 flex items-center gap-2 text-sm text-gray-700">

                  <input
                    type="checkbox"
                    name="isDefault"
                    checked={addressForm.isDefault}
                    onChange={handleAddressFormChange}
                    className="w-4 h-4 accent-indigo-600"
                  />

                  Set as default address

                </label>

              </fieldset>

              {addressError && (
                <p role="alert" className="bg-red-50 rounded-xl p-3 text-sm text-red-600">
                  {addressError}
                </p>
              )}

              <div className="flex gap-3 pt-3">

                <button
                  type="submit"
                  disabled={savingAddress}
                  className={`${primaryButton} flex-1`}
                >
                  {savingAddress ? "Saving..." : "Save Address"}
                </button>

                <button
                  type="button"
                  onClick={closeAddressModal}
                  disabled={savingAddress}
                  className={secondaryButton}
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