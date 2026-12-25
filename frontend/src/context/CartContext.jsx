import { createContext, useCallback, useContext, useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "./AuthContext";
import { readGuestCart, writeGuestCart } from "../utils/guestCart";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(() => ({ items: readGuestCart() }));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!user) {
      setCart({ items: readGuestCart() });
      setError("");
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError("");
    axiosInstance
      .get("/cart")
      .then((response) => {
        if (active) setCart(response.data);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Could not load your cart.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const addItem = useCallback(async (product, quantity = 1) => {
    setError("");
    if (user) {
      const response = await axiosInstance.post("/cart", {
        productId: product._id,
        quantity,
      });
      setCart(response.data);
      return response.data;
    }

    const items = readGuestCart();
    const existingItem = items.find((item) => item.product._id === product._id);
    const nextQuantity = (existingItem?.quantity || 0) + quantity;
    if (product.stock !== undefined && nextQuantity > product.stock) {
      throw new Error(`Only ${product.stock} item(s) are currently in stock.`);
    }
    const updatedItems = existingItem
      ? items.map((item) =>
        item.product._id === product._id ? { ...item, quantity: nextQuantity } : item,
      )
      : [...items, { product, quantity }];
    writeGuestCart(updatedItems);
    setCart({ items: updatedItems });
    return { items: updatedItems };
  }, [user]);

  const updateQuantity = useCallback(async (productId, quantity) => {
    setError("");
    if (quantity < 1) return;
    if (user) {
      const response = await axiosInstance.put(`/cart/${productId}`, { quantity });
      setCart(response.data);
      return response.data;
    }

    const items = readGuestCart();
    const item = items.find((entry) => entry.product._id === productId);
    if (item?.product.stock !== undefined && quantity > item.product.stock) {
      throw new Error(`Only ${item.product.stock} item(s) are currently in stock.`);
    }
    const updatedItems = items.map((entry) =>
      entry.product._id === productId ? { ...entry, quantity } : entry,
    );
    writeGuestCart(updatedItems);
    setCart({ items: updatedItems });
    return { items: updatedItems };
  }, [user]);

  const removeItem = useCallback(async (productId) => {
    setError("");
    if (user) {
      const response = await axiosInstance.delete(`/cart/${productId}`);
      setCart(response.data);
      return response.data;
    }

    const updatedItems = readGuestCart().filter((item) => item.product._id !== productId);
    writeGuestCart(updatedItems);
    setCart({ items: updatedItems });
    return { items: updatedItems };
  }, [user]);

  const clearCartAfterOrder = useCallback(() => {
    setCart((previousCart) => ({
      ...previousCart,
      items: [],
    }));
    setError("");
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        addItem,
        updateQuantity,
        removeItem,
        clearCartAfterOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}
