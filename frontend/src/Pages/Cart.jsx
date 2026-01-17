import React, { useContext } from "react";
import { ShopContext } from "../Context/ShopContext";
import "./CSS/Cart.css";
import remove_icon from "../Components/Assets/cart-minus.png";
import { useNavigate } from "react-router-dom";

const Cart = () => {
  const { all_product, cartItems, removeFromCart, updateCartItemCount } =
    useContext(ShopContext);

  const navigate = useNavigate();

  let subtotal = 0;
  Object.keys(cartItems).forEach(key => {
    if (cartItems[key] > 0) {
      const id = parseInt(key.split('_')[0]);
      const item = all_product.find(product => product.id === id);
      if (item) {
        subtotal += item.new_price * cartItems[key];
      }
    }
  });

  const hasItems = Object.values(cartItems).some(qty => qty > 0);

  return (
    <div className="cart">
      <h1 className="cart-title">🛒 Your Shopping Cart</h1>

      {!hasItems ? (
        <div className="empty-cart">
          <img
            src="https://cdn-icons-png.flaticon.com/512/2038/2038854.png"
            alt="Empty Cart"
            className="empty-cart-img"
          />
          <p>Your cart is empty. Start shopping now!</p>
        </div>
      ) : (
        <div className="cart-content">
          <div className="cart-items">
            {Object.keys(cartItems).map((key) => {
              const quantity = cartItems[key];
              if (quantity > 0) {
                const [idStr, size] = key.split('_');
                const id = Number(idStr);
                const product = all_product.find((p) => p.id === id);
                if (product) {
                  return (
                    <div className="cart-item" key={key}>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="cart-item-image"
                      />
                      <div className="cart-item-details">
                        <h3>{product.name}</h3>
                        <p className="cart-item-price">₹{product.new_price}</p>
                        <p className="cart-item-size">Size: {size}</p>
                        <div className="cart-item-quantity">
                          <button
                            onClick={() =>
                              updateCartItemCount(
                                Math.max(0, quantity - 1),
                                id,
                                size
                              )
                            }
                          >
                            -
                          </button>
                          <span className="quantity-badge">{quantity}</span>
                          <button
                            onClick={() =>
                              updateCartItemCount(quantity + 1, id, size)
                            }
                          >
                            +
                          </button>
                        </div>
                        <p className="cart-item-total">
                          Total: ₹{(product.new_price * quantity).toFixed(2)}
                        </p>
                      </div>
                      <img
                        src={remove_icon}
                        alt="Remove"
                        className="remove-icon"
                        onClick={() => removeFromCart(id, size)}
                      />
                    </div>
                  );
                }
              }
              return null;
            })}
          </div>

          <div className="cart-summary">
            <h2>Cart Summary</h2>
            <div className="summary-item">
              <span>Subtotal:</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-item">
              <span>Shipping:</span>
              <span>₹5.00</span>
            </div>
            <div className="summary-item total">
              <span>Total:</span>
              <span>₹{(subtotal + 5).toFixed(2)}</span>
            </div>
            <button className="checkout-button" onClick={() => navigate("/checkout")}>
              🚀 PROCEED TO CHECKOUT
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
