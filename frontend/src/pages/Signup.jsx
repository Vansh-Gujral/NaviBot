import React from 'react';
import { Link } from 'react-router-dom';
import './Auth.css';

const Signup = () => {
    return (
        <div className="auth-page">
            <div className="hero-grid-bg"></div>
            <div className="auth-container">
                <div className="auth-card">
                    <div className="auth-header">
                        <h2>Create your account</h2>
                        <p className="text-muted">Join the community and master algorithms interactively.</p>
                    </div>

                    <form className="auth-form">
                        <div className="form-group">
                            <label>Full Name</label>
                            <input type="text" placeholder="Jane Doe" required />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input type="email" placeholder="you@company.com" required />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input type="password" placeholder="Create a password" required />
                        </div>

                        <button type="submit" className="btn btn-primary w-100 mt-top">Get Started</button>
                    </form>

                    <p className="auth-footer">
                        Already have an account? <Link to="/login" className="text-accent">Log in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
