import React from 'react';
import { Link } from 'react-router-dom';

const Hero = () => {
    return (
        <section className="hero">
            <div className="hero-grid-bg"></div>

            <div className="hero-content">
                <h1 className="hero-headline">
                    <span className="text-muted-dark">The future of algorithms</span>
                    <span className="text-white">
                        is
                        <span className="icon" style={{ margin: '0 8px' }}>
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#00ff9d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10" />
                                <path d="M12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6" />
                                <path d="M12 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2" />
                            </svg>
                        </span>
                        interactive +
                        <span className="icon" style={{ margin: '0 8px' }}>
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#00ff9d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
                            </svg>
                        </span>
                        visual
                    </span>
                </h1>

                <p className="hero-subhead">
                    We help you map the structures you need, track the concepts you know, and close your knowledge gaps to thrive in technical interviews.
                </p>

                <div className="hero-btn-container">
                    <Link to="/solutions" className="btn btn-ghost" style={{ padding: '14px 28px', fontSize: '1.05rem' }}>
                        Visualize Pathfinding
                    </Link>
                    <Link to="/sorting" className="btn btn-ghost" style={{ padding: '14px 28px', fontSize: '1.05rem' }}>
                        Visualize Sorting
                    </Link>
                </div>
            </div>

            {/* The Glowing Floor */}
            <div className="hero-floor">
                <div className="hero-glow"></div>
                <div className="hero-particle"></div>
                {/* The Silhouette Road */}
                <div className="hero-road"></div>
            </div>
        </section>
    );
};

export default Hero;