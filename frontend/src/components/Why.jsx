import React from 'react';
import './Why.css';

const Why = () => {
    const reasons = [
        {
            title: "Interactive Mastery",
            desc: "Draw your own mazes, place obstacles, and watch 9+ complex algorithms navigate them in real-time. Gain an intuitive understanding you can't get from a textbook.",
            icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <path d="M12 18v-6"></path>
                    <path d="M9 15l3-3 3 3"></path>
                </svg>
            )
        },
        {
            title: "God-Tier Visuals",
            desc: "Buttery-smooth 60 FPS canvas animations built strictly with optimized CSS rendering. Watch the search space rapidly expand across the grid flawlessly.",
            icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                </svg>
            )
        },
        {
            title: "Powered by Python",
            desc: "Authentic backend pathfinding driven by a lightning-fast FastAPI server simulating true data structures like priority queues and hash sets natively.",
            icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect>
                    <rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect>
                    <line x1="6" y1="6" x2="6.01" y2="6"></line>
                    <line x1="6" y1="18" x2="6.01" y2="18"></line>
                </svg>
            )
        }
    ];

    return (
        <section className="why-section">
            <div className="why-header">
                <h2>Why choose <span>AlgoViz</span>?</h2>
                <p>We built the ultimate environment to deeply understand pathfinding and search spaces.</p>
            </div>
            <div className="why-grid">
                {reasons.map((r, i) => (
                    <div className="why-card" key={i}>
                        <div className="why-icon">{r.icon}</div>
                        <h3>{r.title}</h3>
                        <p>{r.desc}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Why;
