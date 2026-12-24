export const GUEST_CART_STORAGE_KEY = "shopsphere-guest-cart";

export function readGuestCart() {
  try {
    const savedItems = JSON.parse(localStorage.getItem(GUEST_CART_STORAGE_KEY) || "[]");
    if (!Array.isArray(savedItems)) return [];
    return savedItems.filter(
      (item) => item?.product?._id && Number.isInteger(item.quantity) && item.quantity > 0,
    );
  } catch {
    return [];
  }
}

export function writeGuestCart(items) {
  localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items));
}

export function clearGuestCart() {
  localStorage.removeItem(GUEST_CART_STORAGE_KEY);
}
