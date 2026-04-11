import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom'; // Added useLocation
import Maps from './Maps';
import './Algorithms.css';

const algorithmsData = [
    { slug: "bfs", title: "Breadth First Search", desc: "Explores nodes level by level, guaranteeing the shortest path in unweighted graphs." },
    { slug: "dfs", title: "Depth First Search", desc: "Explores as far as possible along each branch before backtracking. Great for maze generation." },
    { slug: "dijkstra", title: "Dijkstra's Algorithm", desc: "The father of pathfinding algorithms; guarantees the shortest path on weighted graphs." },
    { slug: "astar", title: "A* Search", desc: "Arguably the best pathfinding algorithm. Uses heuristics to guarantee the shortest path much faster than Dijkstra's." },
    { slug: "greedy", title: "Greedy Best First Search", desc: "A faster, heuristic-heavy algorithm that does not guarantee the shortest path." },
    { slug: "bidirectional", title: "Bi Directional Search", desc: "Simultaneously searches from both the start and goal nodes until they intersect in the middle." },
    { slug: "jps", title: "Jump Point Search", desc: "An optimization for A* on uniform cost grids, skipping over identical symmetrical paths." },
    { slug: "iddfs", title: "Iterative Deepening A*", desc: "A memory-efficient variant of A* that combines the memory efficiency of DFS with the optimality of A*." },
    { slug: "rrt", title: "Rapidly Exploring Random Tree", desc: "Designed for continuously exploring high-dimensional spaces by randomly building a space-filling tree." }
];

const Algorithms = () => {
    const location = useLocation(); // Initialize location listener
    const [isFlipped, setIsFlipped] = useState(false);

    // Watch for the state passed from FeaturesSection
    useEffect(() => {
        if (location.state?.showMaps) {
            setIsFlipped(true);
        } else if (location.state?.showMaps === false) {
            setIsFlipped(false);
        }
    }, [location.state]);

    return (
        <div className="algorithms-page">
            <div className="hero-grid-bg"></div>

            <div className="algorithms-header">
                <h1>{isFlipped ? "Map Library" : "All Algorithms"}</h1>
                <p>
                    {isFlipped
                        ? "Browse built-in terrains and your saved custom grid maps."
                        : "Explore our comprehensive interactive library of search and pathfinding algorithms."}
                </p>

                <div className="toggle-container">
                    <button
                        className={`btn ${!isFlipped ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setIsFlipped(false)}
                    >
                        Explore Algorithms
                    </button>
                    <button
                        className={`btn ${isFlipped ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setIsFlipped(true)}
                    >
                        Explore Maps
                    </button>
                </div>
            </div>

            <div className={`flip-scene ${isFlipped ? 'is-flipped' : ''}`}>

                {/* --- GHOST LAYER --- */}
                <div className="ghost-layer">
                    <div className="algorithms-grid" style={{ visibility: 'hidden' }}>
                        {algorithmsData.map((_, i) => (
                            <div key={i} className="algo-card" style={{ height: '280px' }}></div>
                        ))}
                    </div>
                </div>

                {/* --- ANIMATED CONTENT --- */}
                <div className="flip-card">
                    <div className="flip-face flip-front">
                        <div className="algorithms-grid">
                            {algorithmsData.map((algo, index) => (
                                <Link to={`/visualize/${algo.slug}`} className="algo-card" key={index}>
                                    <div className="algo-icon">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="12" cy="12" r="3"></circle>
                                            <line x1="12" y1="5" x2="12" y2="9"></line>
                                            <line x1="12" y1="15" x2="12" y2="19"></line>
                                            <polyline points="19 12 16 12 14 15"></polyline>
                                            <polyline points="5 12 8 12 10 9"></polyline>
                                        </svg>
                                    </div>
                                    <h3>{algo.title}</h3>
                                    <p>{algo.desc}</p>
                                    <div className="algo-arrow">Explore visually →</div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="flip-face flip-back">
                        <Maps hideHeader={true} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Algorithms;