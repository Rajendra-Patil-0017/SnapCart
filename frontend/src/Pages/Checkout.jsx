import React, { useContext, useMemo, useState } from "react";
import { ShopContext } from "../Context/ShopContext";
import { useNavigate } from "react-router-dom";
import jsPDF from 'jspdf';
import "./CSS/Cart.css";

const Checkout = () => {
  const { all_product, cartItems } = useContext(ShopContext);
  const nav = useNavigate();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showTransactionHistory, setShowTransactionHistory] = useState(false);
  const [address, setAddress] = useState({street: '', city: '', state: '', zip: '', country: ''});
  const [selectedPayment, setSelectedPayment] = useState('');
  const [orderId, setOrderId] = useState('');
  const [pdfBlob, setPdfBlob] = useState(null);
  const [transactionHistory, setTransactionHistory] = useState([]);

  const handleConfirmAddress = () => {
    setShowAddressModal(false);
    setShowConfirmationModal(true);
  };

  const handleConfirmPayment = () => {
    const newOrderId = 'ORD-' + Date.now();
    setOrderId(newOrderId);

    // Create transaction record for history
    const newTransaction = {
      id: newOrderId,
      date: new Date().toLocaleString(),
      amount: total,
      paymentMethod: selectedPayment,
      status: 'Completed',
      address: address,
      items: Object.keys(cartItems).filter(key => cartItems[key] > 0).map((key) => {
        const [id, size] = key.split('_');
        const product = all_product.find((p) => p.id === Number(id));
        return product ? { ...product, quantity: cartItems[key], size } : null;
      }).filter(item => item !== null)
    };

    // Get existing transactions or initialize empty array
    const existingTransactions = JSON.parse(localStorage.getItem('transactionHistory') || '[]');
    const updatedTransactions = [newTransaction, ...existingTransactions];
    localStorage.setItem('transactionHistory', JSON.stringify(updatedTransactions));
    setTransactionHistory(updatedTransactions);

    setShowConfirmationModal(false);

    if (selectedPayment === 'UPI') {
      setShowTransactionHistory(true);
    } else {
      setShowSuccessModal(true);
      generatePDF(newOrderId, address, selectedPayment);
    }
  };

  const generatePDF = (orderId, deliveryAddress, paymentMethod) => {
    const doc = new jsPDF();
    let y = 20;
    doc.text('Receipt', 20, y);
    y += 10;
    doc.text(`Order ID: ${orderId}`, 20, y);
    y += 10;
    doc.text('Delivery Address:', 20, y);
    y += 10;
    doc.text(`Street: ${deliveryAddress.street}`, 20, y);
    y += 10;
    doc.text(`City: ${deliveryAddress.city}`, 20, y);
    y += 10;
    doc.text(`State: ${deliveryAddress.state}`, 20, y);
    y += 10;
    doc.text(`ZIP: ${deliveryAddress.zip}`, 20, y);
    y += 10;
    doc.text(`Country: ${deliveryAddress.country}`, 20, y);
    y += 20;
    doc.text('Products:', 20, y);
    y += 10;
    for (const itemKey in cartItems) {
      const qty = cartItems[itemKey];
      if (qty > 0) {
        const [itemId, size] = itemKey.split('_');
        const item = all_product.find(p => p.id === Number(itemId));
        if (item) {
          doc.text(`${item.name} (Size: ${size}), Qty: ${qty}, Total: ₹${(item.new_price * qty).toFixed(2)}`, 20, y);
          y += 10;
        }
      }
    }
    y += 10;
    doc.text(`Total Amount: ₹${total.toFixed(2)}`, 20, y);
    y += 10;
    doc.text(`Payment Method: ${paymentMethod}`, 20, y);
    const pdfOutput = doc.output('blob');
    setPdfBlob(pdfOutput);
  };

  const subtotal = useMemo(() => {
    let s = 0;
    for (const key in cartItems) {
      const qty = cartItems[key];
      if (qty > 0) {
        const [id] = key.split('_');
        const item = all_product.find((p) => p.id === Number(id));
        if (item) s += item.new_price * qty;
      }
    }
    return s;
  }, [all_product, cartItems]);

  const shipping = subtotal > 0 ? 100 : 0;
  const total = subtotal + shipping;

  return (
    <div className="cart" style={{ paddingTop: 30 }}>
      <h1 className="cart-title">Checkout</h1>
      <div className="cart-summary" style={{ margin: "0 auto", maxWidth: 600 }}>
        <h2>Order Summary</h2>
        <div className="checkout-items-header">
          <div className="checkout-item-format" style={{fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0'}}>
            <p style={{width: '40%'}}>Product</p>
            <p style={{width: '20%', textAlign: 'center'}}>Price</p>
            <p style={{width: '15%', textAlign: 'center'}}>Qty</p>
            <p style={{width: '25%', textAlign: 'right'}}>Total</p>
          </div>
          {Object.keys(cartItems).filter(key => cartItems[key] > 0).map((key) => {
            const [id, size] = key.split('_');
            const product = all_product.find((p) => p.id === Number(id));
            if (product) {
              return (
                <div key={key} className="checkout-item-format">
                  <p style={{width: '40%'}}>{product.name} (Size: {size})</p>
                  <p style={{width: '20%', textAlign: 'center'}}>₹{product.new_price}</p>
                  <p style={{width: '15%', textAlign: 'center'}}>{cartItems[key]}</p>
                  <p style={{width: '25%', textAlign: 'right'}}>₹{(product.new_price * cartItems[key]).toFixed(2)}</p>
                </div>
              );
            }
            return null;
          })}
        </div>
        <hr style={{margin: '20px 0'}} />
        <div className="summary-item">
          <span>Subtotal:</span>
          <span>₹{subtotal.toFixed(2)}</span>
        </div>
        <div className="summary-item">
          <span>Shipping:</span>
          <span>₹{shipping.toFixed(2)}</span>
        </div>
        <div className="summary-item total">
          <span>Total:</span>
          <span>₹{total.toFixed(2)}</span>
        </div>
        <button className="checkout-button" style={{ marginTop: 24 }} onClick={() => setShowAddressModal(true)}>Place Order</button>
      </div>
      {showPaymentModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Select Payment Method</h2>
            <form onSubmit={(e) => { e.preventDefault(); setShowPaymentModal(false); setShowConfirmationModal(true); }}>
              <div className="payment-option" data-method="UPI" onClick={() => setSelectedPayment('UPI')}>
                <input type="radio" name="payment" value="UPI" onChange={(e) => setSelectedPayment(e.target.value)} checked={selectedPayment === 'UPI'} required />
                <span className="payment-option-label">UPI</span>
              </div>
              {selectedPayment === 'UPI' && (
                <div className="upi-qr-container">
                  <img src="/qr.jpg" alt="UPI QR Code" />
                  <p>Scan the QR code to pay</p>
                </div>
              )}
              <div className="payment-option" data-method="Cash on Delivery" onClick={() => setSelectedPayment('Cash on Delivery')}>
                <input type="radio" name="payment" value="Cash on Delivery" onChange={(e) => setSelectedPayment(e.target.value)} checked={selectedPayment === 'Cash on Delivery'} required />
                <span className="payment-option-label">Cash on Delivery</span>
              </div>
              <button type="submit">Continue</button>
            </form>
          </div>
        </div>
      )}
      {showAddressModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Delivery Address</h2>
            <form onSubmit={(e) => { e.preventDefault(); setShowAddressModal(false); setShowPaymentModal(true); }}>
              <input type="text" placeholder="Street" value={address.street} onChange={(e) => setAddress({...address, street: e.target.value})} required style={{margin: '5px', width: '100%', padding: '8px'}} />
              <input type="text" placeholder="City" value={address.city} onChange={(e) => setAddress({...address, city: e.target.value})} required style={{margin: '5px', width: '100%', padding: '8px'}} />
              <input type="text" placeholder="State" value={address.state} onChange={(e) => setAddress({...address, state: e.target.value})} required style={{margin: '5px', width: '100%', padding: '8px'}} />
              <input type="text" placeholder="PIN Code" value={address.zip} onChange={(e) => setAddress({...address, zip: e.target.value})} required style={{margin: '5px', width: '100%', padding: '8px'}} />
              <input type="text" placeholder="Country" value={address.country} onChange={(e) => setAddress({...address, country: e.target.value})} required style={{margin: '5px', width: '100%', padding: '8px'}} />
              <button type="submit" style={{marginTop:10, padding: '10px 20px'}}>Continue</button>
            </form>
          </div>
        </div>
      )}
      {showConfirmationModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Confirm Your Order</h2>
            <div style={{marginBottom: '20px'}}>
              <h3>Order Summary</h3>
              {Object.keys(cartItems).filter(key => cartItems[key] > 0).map((key) => {
                const [id, size] = key.split('_');
                const product = all_product.find((p) => p.id === Number(id));
                if (product) {
                  return (
                    <div key={key} style={{display: 'flex', justifyContent: 'space-between', margin: '5px 0'}}>
                      <span>{product.name} (Size: {size}) x {cartItems[key]}</span>
                      <span>₹{(product.new_price * cartItems[key]).toFixed(2)}</span>
                    </div>
                  );
                }
                return null;
              })}
              <hr style={{margin: '10px 0'}} />
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <span>Subtotal:</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <span>Shipping:</span>
                <span>₹{shipping.toFixed(2)}</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 'bold'}}>
                <span>Total:</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>
            <div style={{marginBottom: '20px'}}>
              <h3>Delivery Address</h3>
              <p>{address.street}, {address.city}, {address.state}, {address.zip}, {address.country}</p>
            </div>
            <div style={{marginBottom: '20px'}}>
              <h3>Payment Method</h3>
              <p>{selectedPayment}</p>
            </div>
            <button onClick={handleConfirmPayment} style={{padding: '10px 20px'}}>Confirm Payment</button>
          </div>
        </div>
      )}

      {showSuccessModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="checkmark">
              <svg
                className="checkmark-svg"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 52 52"
              >
                <circle
                  className="checkmark-circle"
                  cx="26"
                  cy="26"
                  r="25"
                  fill="none"
                  stroke="#4CAF50"
                  strokeWidth="2"
                />
                <path
                  className="checkmark-check"
                  fill="none"
                  stroke="#4CAF50"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m14.1 27.2l7.1 7.2 16.7-16.8"
                />
              </svg>
            </div>
            <h2>Order Confirmed!</h2>
            <p>Order ID: {orderId}</p>
            <button disabled={!pdfBlob} onClick={() => { if(pdfBlob) { const link = document.createElement('a'); link.href = URL.createObjectURL(pdfBlob); link.download = 'receipt.pdf'; link.click(); } }} style={{margin: '5px', padding: '10px 20px'}}>Download Receipt</button>
            <button onClick={() => { setShowSuccessModal(false); nav('/'); }} style={{margin: '5px', padding: '10px 20px'}}>Continue Shopping</button>
          </div>
        </div>
      )}

      {showTransactionHistory && selectedPayment === 'UPI' && (
        <div className="modal-overlay">
          <div className="modal-content transaction-history-modal">
            <div className="checkmark">
              <svg
                className="checkmark-svg"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 52 52"
              >
                <circle
                  className="checkmark-circle"
                  cx="26"
                  cy="26"
                  r="25"
                  fill="none"
                  stroke="#4CAF50"
                  strokeWidth="2"
                />
                <path
                  className="checkmark-check"
                  fill="none"
                  stroke="#4CAF50"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m14.1 27.2l7.1 7.2 16.7-16.8"
                />
              </svg>
            </div>
            <h2>Payment Successful! 🎉</h2>
            <div className="transaction-details">
              <h3>Recent Transaction</h3>
              <div className="transaction-item">
                <div className="transaction-info">
                  <strong>Order ID:</strong> {orderId}<br/>
                  <strong>Date:</strong> {new Date().toLocaleString()}<br/>
                  <strong>Amount:</strong> ₹{total.toFixed(2)}<br/>
                  <strong>Payment Method:</strong> UPI<br/>
                  <strong>Status:</strong> <span className="status-completed">Completed</span>
                </div>
              </div>

              <div className="order-items">
                <h4>Ordered Products:</h4>
                {transactionHistory.length > 0 && transactionHistory[0].items.map((item, index) => (
                  <div key={index} className="order-item">
                    <span>{item.name} (Size: {item.size}) x {item.quantity}</span>
                    <span>₹{(item.new_price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <h3>Transaction History</h3>
            <div className="transaction-history-container">
              {transactionHistory.slice(0, 5).map((transaction, index) => (
                <div key={transaction.id} className="transaction-item history-item">
                  <div className="transaction-info">
                    <div className="transaction-header">
                      <span><strong>Order #{transaction.id}</strong></span>
                      <span className="transaction-date">{transaction.date}</span>
                    </div>
                    <div className="transaction-summary">
                      <span>₹{transaction.amount.toFixed(2)}</span>
                      <span className="payment-method">{transaction.paymentMethod}</span>
                      <span className={`status ${transaction.status.toLowerCase()}`}>
                        {transaction.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="modal-actions">
              <button
                className="download-receipt-btn"
                onClick={() => {
                  generatePDF(orderId, address, selectedPayment);
                  if (pdfBlob) {
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(pdfBlob);
                    link.download = 'receipt.pdf';
                    link.click();
                  }
                }}
              >
                Download Receipt
              </button>
              <button
                className="continue-shopping-btn"
                onClick={() => { setShowTransactionHistory(false); nav('/'); }}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
