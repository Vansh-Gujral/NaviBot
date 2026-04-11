import React from 'react';
import { Link } from 'react-router-dom';
import './Auth.css';

const Login = () => {
    return (
        <div className="auth-page">
            <div className="hero-grid-bg"></div>
            <div className="auth-container">
                <div className="auth-card">
                    <div className="auth-header">
                        <h2>Welcome back</h2>
                        <p className="text-muted">Enter your details to access your account.</p>
                    </div>

                    <form className="auth-form">
                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" placeholder="you@company.com" required />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input type="password" placeholder="••••••••" required />
                        </div>

                        <div className="form-options">
                            <label className="checkbox-wrap">
                                <input type="checkbox" />
                                <span>Remember me</span>
                            </label>
                            <a href="#forgot" className="forgot-link">Forgot password?</a>
                        </div>

                        <button type="submit" className="btn btn-primary w-100">Sign In</button>
                    </form>

                    <p className="auth-footer">
                        Don't have an account? <Link to="/signup" className="text-accent">Sign up</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
