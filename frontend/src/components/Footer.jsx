import React from 'react';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                {/* <div className="footer-content">
                    <div className="footer-brand">
                        <div className="logo">
                            AlgoViz <span className="logo-dot"></span>
                        </div>
                        <p>Building the premier technical environment for engineers to visualize algorithms visually and interactively.</p>
                    </div>

                    <div className="footer-column">
                        <h4>Platform</h4>
                        <ul className="footer-links">
                            <li><a href="#visualizer">Visualizer Engine</a></li>
                            <li><a href="#sandbox">Sandbox Integration</a></li>
                            <li><a href="#enterprise">Enterprise</a></li>
                        </ul>
                    </div>

                    <div className="footer-column">
                        <h4>Resources</h4>
                        <ul className="footer-links">
                            <li><a href="#docs">Documentation</a></li>
                            <li><a href="#api">API Reference</a></li>
                            <li><a href="#blog">Blog</a></li>
                        </ul>
                    </div>

                    <div className="footer-column">
                        <h4>Company</h4>
                        <ul className="footer-links">
                            <li><a href="#about">About Us</a></li>
                            <li><a href="#careers">Careers</a></li>
                            <li><a href="#contact">Contact</a></li>
                        </ul>
                    </div>
                </div> */}
                
                <div className='main-footer'>
                    <div className="footer-bottom">
                        <p>&copy; {new Date().getFullYear()} AlgoViz Inc. All rights reserved.</p>
                        
                        
                        <div className="social-links">
                            <span style={{ color: 'var(--text-muted)' }}>Designed & Developed by</span>
                            
                            {/* Maitreya's Links */}
                            <div className="developer">
                                <span className="dev-name">Maitreya Pathak</span>
                                <a href="https://github.com/maitreya1605" target="_blank" rel="noopener noreferrer" title="GitHub">
                                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                                </a>
                                <a href="https://linkedin.com/in/" target="_blank" rel="noopener noreferrer" title="LinkedIn">
                                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                                </a>
                            </div>

                            <span style={{ color: 'var(--text-muted)' }}>&amp;</span>
                            

                            {/* Vansh's Links */}
                            <div className="developer">
                                <span className="dev-name">Vansh Gujral</span>
                                <a href="https://github.com/Vansh-Gujral" target="_blank" rel="noopener noreferrer" title="GitHub">
                                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                                </a>
                                <a href="https://linkedin.com/in/" target="_blank" rel="noopener noreferrer" title="LinkedIn">
                                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;