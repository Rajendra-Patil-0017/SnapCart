import React, { createContext, useState, useEffect } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import defaultProducts from "../Components/Assets/all_product";
import LoginPromptPopup from "../Components/LoginPromptPopup/LoginPromptPopup";

export const ShopContext = createContext(null);

const ShopContextProvider = ({ children }) => {
  const [all_product, setAllProduct] = useState([]);
  const [cartItems, setCartItems] = useState({});
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [socket, setSocket] = useState(null);

  const backendUrl = 'http://localhost:5001';

  // Get auth token from localStorage
  const getToken = () => localStorage.getItem('authToken');
  const getAuthHeaders = () => ({
    Authorization: `Bearer ${getToken()}`
  });

  // Fetch products from backend
  const fetchProducts = async () => {
    try {
      if (!getToken()) {
        setAllProduct(defaultProducts); // Use static products if no auth token
        setLoading(false);
        return;
      }
      const response = await axios.get(`${backendUrl}/allproducts`, {
        headers: getAuthHeaders()
      });
      if (response.data && response.data.length > 0) {
        setAllProduct(response.data);
      } else {
        // If no backend products, fall back to static
        setAllProduct(defaultProducts);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      // Fall back to static products on error
      setAllProduct(defaultProducts);
    } finally {
      setLoading(false);
    }
  };

  // Fetch cart items from backend
  const fetchCart = async () => {
    try {
      if (!getToken()) return;
      const response = await axios.get(`${backendUrl}/cart`, {
        headers: getAuthHeaders()
      });

      // Convert backend cart format to frontend format
      const cartObject = {};
      response.data.forEach(item => {
        const key = item.size ? `${item.product_id}_${item.size}` : `${item.product_id}_default`;
        cartObject[key] = item.quantity;
      });
      setCartItems(cartObject);
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  useEffect(() => {
    setAllProduct(defaultProducts); // set default local products
    const token = getToken();
    if (token) {
      // Decode token to get user info
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({ id: payload.id, email: payload.email, role: payload.role });
      } catch (e) {
        console.error('Invalid token');
        localStorage.removeItem('authToken');
      }
      fetchProducts();
      fetchCart();
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user && !socket) {
      const newSocket = io('http://localhost:5001');
      newSocket.on('product_update', () => {
        fetchProducts();
      });
      setSocket(newSocket);
    } else if (!user && socket) {
      socket.disconnect();
      setSocket(null);
    }
  }, [user, socket]);

  const addToCart = async (productId, size) => {
    try {
      if (!getToken()) {
        setShowLoginPrompt(true);
        return;
      }

      const response = await axios.post(`${backendUrl}/addtocart`, {
        product_id: productId,
        quantity: 1,
        size: size || null
      }, { headers: getAuthHeaders() });

      if (response.data.success) {
        fetchCart(); // Refresh cart
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add item to cart');
    }
  };

  const removeFromCart = async (productId, size) => {
    try {
      if (!getToken()) return;

      await axios.post(`${backendUrl}/removefromcart`, {
        product_id: productId,
        size: size || null
      }, { headers: getAuthHeaders() });

      fetchCart(); // Refresh cart
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  const updateCartItemCount = async (count, productId, size) => {
    try {
      if (!getToken()) return;

      if (count === 0) {
        removeFromCart(productId, size);
        return;
      }

      // For now, we'll remove and re-add. In production, you'd have a specific update endpoint
      await removeFromCart(productId, size);
      await axios.post(`${backendUrl}/addtocart`, {
        product_id: productId,
        quantity: count,
        size: size || null
      }, { headers: getAuthHeaders() });

      fetchCart();
    } catch (error) {
      console.error('Error updating cart:', error);
    }
  };

  const loginUser = (token, userData) => {
    localStorage.setItem('authToken', token);
    setUser(userData);
    fetchProducts();
    fetchCart();
  };

  const logoutUser = () => {
    localStorage.removeItem('authToken');
    setUser(null);
    setCartItems({});
    setAllProduct(defaultProducts);
  };

  const closeLoginPrompt = () => {
    setShowLoginPrompt(false);
  };

  const contextValue = {
    all_product,
    cartItems,
    loading,
    user,
    addToCart,
    removeFromCart,
    updateCartItemCount,
    loginUser,
    logoutUser,
    fetchProducts,
    fetchCart
  };

  return (
    <ShopContext.Provider value={contextValue}>
      {children}
      <LoginPromptPopup
        isVisible={showLoginPrompt}
        onClose={closeLoginPrompt}
      />
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;
