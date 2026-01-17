import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ShopContext } from "../Context/ShopContext";
import axios from "axios";
import './CSS/Login.css'

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const { loginUser } = useContext(ShopContext);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleLogin = async () => {
        if (!formData.email || !formData.password) {
            setErrorMessage('Please fill in all fields.');
            setShowErrorModal(true);
            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setErrorMessage('Please enter a valid email address.');
            setShowErrorModal(true);
            return;
        }
        if (formData.password.length < 6) {
            setErrorMessage('Password must be at least 6 characters.');
            setShowErrorModal(true);
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post('http://localhost:5001/login', {
                email: formData.email,
                password: formData.password
            });

            if (response.data.success) {
                loginUser(response.data.token, response.data.user);
                setShowSuccessModal(true);
            } else {
                setErrorMessage(response.data.error || 'Login failed');
                setShowErrorModal(true);
            }
        } catch (error) {
            setErrorMessage(error.response?.data?.error || 'Login failed');
            setShowErrorModal(true);
        } finally {
            setLoading(false);
        }
    };

    const handleSuccessOK = () => {
        setShowSuccessModal(false);
        navigate('/');
    };

    return (
        <div className='login'>
            <div className="login-container">
                <h1>Login</h1>
                <div className="login-fields">
                    <input type="email" name="email" placeholder='Email Address' value={formData.email} onChange={handleChange} />
                    <input type="password" name="password" placeholder='Password' value={formData.password} onChange={handleChange} />
                </div>
                <button onClick={handleLogin} disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                </button>
                <p className="login-signup">Don't have an account? <span onClick={() => navigate('/signup')}>Sign up here</span></p>
            </div>
            {showErrorModal && (
                <div className="modal-overlay">
                    <div className="modal-content error-modal">
                        <h2>Error</h2>
                        <p>{errorMessage}</p>
                        <button className="ok-button error-ok" onClick={() => setShowErrorModal(false)}>OK</button>
                    </div>
                </div>
            )}
            {showSuccessModal && (
                <div className="modal-overlay">
                    <div className="modal-content success-modal">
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
                        <h2>Login successful!</h2>
                        <button className="ok-button success-ok" onClick={handleSuccessOK}>OK</button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Login;
