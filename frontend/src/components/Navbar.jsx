import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();

    // Check which page the user is currently on
    const isHomePage = location.pathname === '/';

    // Check if the user is in the "App" section (Solutions, Sorting, Sandbox, Maps, Visualizer)
    const isAppPage = ['/solutions', '/sorting', '/sandbox', '/maps', '/visualize'].some(path =>
        location.pathname.startsWith(path)
    );

    return (
        <nav className="navbar">
            {/* Left Side: Always shows the Logo */}
            <div className="nav-left">
                <Link to="/" className="logo" style={{ textDecoration: 'none' }}>
                    AlgoViz <span className="logo-dot"></span>
                </Link>
            </div>

            {/* Right Side: Dynamic based on the current page */}
            <div className="nav-right" style={{ display: 'flex', gap: '10px' }}>

                {isHomePage ? (
                    null
                ) : isAppPage ? (
                    // 2. APP PAGES: Show the Navigation Buttons in place of Login/Signup
                    <>
                        {/* FIX 1: Make sure Pathfinder doesn't highlight if showMaps state is true */}
                        <Link
                            to="/solutions"
                            state={{ showMaps: false }}
                            className={`btn ${(location.pathname.includes('/solutions') && !location.state?.showMaps) || location.pathname.includes('/visualize/') && !location.pathname.includes('/visualize-sorting') ? 'btn-primary' : 'btn-ghost'}`}
                        >
                            Pathfinder
                        </Link>

                        {/* FIX 2: Check for '/sorting' instead of the typo '/sloutions' */}
                        <Link
                            to="/sorting"
                            className={`btn ${location.pathname.includes('/sorting') || location.pathname.includes('/visualize-sorting') ? 'btn-primary' : 'btn-ghost'}`}
                        >
                            Sorting
                        </Link>

                        <Link
                            to="/solutions"
                            state={{ showMaps: true }}
                            className={`btn ${location.pathname.includes('/solutions') && location.state?.showMaps ? 'btn-primary' : 'btn-ghost'}`}
                        >
                            Maps
                        </Link>
                    </>
                ) : (
                    // 3. OTHER PAGES (Like /login or /signup): Show Auth buttons
                    <>
                        <Link to="/login" className="btn btn-ghost">Login</Link>
                        <Link to="/signup" className="btn btn-primary">Sign Up</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;