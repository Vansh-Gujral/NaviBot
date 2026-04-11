import React from 'react';
import { Link } from 'react-router-dom';
import '../pages/Algorithms.css';

const FeaturesSection = () => {
    const features = [
        {
            title: "Pathfinding Explorer",
            desc: "Visualize Dijkstra, A*, BFS, and more. Watch them navigate complex mazes, avoid obstacles, and find the shortest path in real-time.",
            link: "/solutions",
            state: { showMaps: false }, // Explicitly keep on algorithms side
            linkText: "Explore Pathfinding",
            icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"></polygon>
                    <line x1="9" y1="3" x2="9" y2="18"></line>
                    <line x1="15" y1="6" x2="15" y2="21"></line>
                </svg>
            )
        },
        {
            title: "Sorting Visualizer",
            desc: "See how Quick, Merge, Heap, and Radix sort manipulate data structures. Understand time-complexity through smooth bar chart animations.",
            link: "/sorting",
            state: null,
            linkText: "Explore Sorting",
            icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="20" x2="12" y2="10"></line>
                    <line x1="18" y1="20" x2="18" y2="4"></line>
                    <line x1="6" y1="20" x2="6" y2="16"></line>
                </svg>
            )
        },
        {
            title: "Algorithm Racing Arena",
            desc: "Pit multiple algorithms against each other simultaneously. Compare their speed, nodes explored, and overall efficiency side-by-side.",
            link: "/solutions", // Changed to solutions page
            state: { showMaps: true }, // Send hidden instruction to flip the card
            linkText: "Explore Maps", // Updated text
            icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
            )
        }
    ];

    return (
        <section style={{ padding: '6rem 20px', width: '100%', backgroundColor: 'transparent' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h2 style={{ fontSize: '2.5rem', color: '#ffffff', fontWeight: '800', marginBottom: '1rem', letterSpacing: '-0.02em' }}>
                        Core Engines
                    </h2>
                    <p style={{ color: '#8b949e', fontSize: '1.15rem', maxWidth: '600px', margin: '0 auto', lineHeight: '1.6' }}>
                        Dive into the mechanics of computer science. Choose a module below to start visualizing and comparing algorithms.
                    </p>
                </div>

                <div className="algorithms-grid" style={{ padding: 0 }}>
                    {features.map((feature, index) => (

                        < Link to={feature.link} state={feature.state} className="algo-card" key={index} >
                            <div className="algo-icon">
                                {feature.icon}
                            </div>
                            <h3>{feature.title}</h3>
                            <p>{feature.desc}</p>
                            <div className="algo-arrow">{feature.linkText} →</div>
                        </Link>
                    ))}
                </div>

            </div>
        </section >
    );
};

export default FeaturesSection;