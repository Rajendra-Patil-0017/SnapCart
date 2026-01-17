import React, { useEffect, useState } from 'react';
import './LoginPromptPopup.css';

const LoginPromptPopup = ({ isVisible, onClose }) => {
  const [show, setShow] = useState(isVisible);

  useEffect(() => {
    setShow(isVisible);
  }, [isVisible]);

  const handleClose = () => {
    setShow(false);
    setTimeout(onClose, 300); // Match animation duration
  };

  if (!isVisible && !show) return null;

  return (
    <div className={`login-prompt-overlay ${show ? 'show' : ''}`}>
      <div className={`login-prompt-popup ${show ? 'show' : ''}`}>
        <div className="login-prompt-content">
          <button onClick={handleClose} className="close-button">×</button>
          <h3>Please login to add items to cart</h3>
          <p>You need to be logged in to add items to your cart.</p>
          <div className="button-group">
            <button onClick={handleClose} className="cancel-button">Cancel</button>
            <button onClick={handleClose} className="ok-button">OK</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPromptPopup;
