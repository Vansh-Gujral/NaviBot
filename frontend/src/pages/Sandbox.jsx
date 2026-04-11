import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import MiniVisualizer, { MasterClock } from '../components/MiniVisualizer';
import './Sandbox.css';
import '../pages/Visualizer.css';

const ALGORITHMS = [
    { slug: 'bfs', title: "Breadth First Search (BFS)" },
    { slug: 'dfs', title: "Depth First Search (DFS)" },
    { slug: 'dijkstra', title: "Dijkstra's Algorithm" },
    { slug: 'greedy', title: "Greedy BFS" },
    { slug: 'astar', title: "A* Search" },
    { slug: 'bidirectional', title: "Bidirectional Search" },
    { slug: 'iddfs', title: "Iterative Deepening DFS" },
    { slug: 'jps', title: "Jump Point Search" },
    { slug: 'rrt', title: "Rapidly Exploring Random Tree" }
];

// --- Map Preview Component ---
const MapPreview = ({ mapData }) => {
    if (!mapData || !mapData.config) {
        return (
            <div style={{
                width: '100%', height: '200px', display: 'flex', alignItems: 'center',
                justifyContent: 'center', color: '#8b949e', border: '1px dashed #30363d', borderRadius: '8px'
            }}>
                Loading Preview...
            </div>
        );
    }

    const { grid_size, start_node, end_node, walls } = mapData.config;
    const [rows, cols] = grid_size || [25, 25];

    const wallSet = new Set((walls || []).map(w => `${w[0]},${w[1]}`));

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
            width: '100%',
            maxWidth: '350px',
            aspectRatio: `${cols} / ${rows}`,
            backgroundColor: '#05080f',
            border: '1px solid #30363d',
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
        }}>
            {Array.from({ length: rows }).map((_, r) =>
                Array.from({ length: cols }).map((_, c) => {
                    const isStart = start_node && start_node[0] === r && start_node[1] === c;
                    const isEnd = end_node && end_node[0] === r && end_node[1] === c;
                    const isWall = wallSet.has(`${r},${c}`);

                    let bgColor = 'transparent';
                    let shadow = 'none';
                    let zIndex = 1;

                    if (isStart) {
                        bgColor = '#00ff9d';
                        shadow = '0 0 8px #00ff9d';
                        zIndex = 10;
                    } else if (isEnd) {
                        bgColor = '#ff3366';
                        shadow = '0 0 8px #ff3366';
                        zIndex = 10;
                    } else if (isWall) {
                        bgColor = '#30363d';
                    }

                    return (
                        <div key={`${r}-${c}`} style={{
                            backgroundColor: bgColor,
                            border: '1px solid rgba(255,255,255,0.02)',
                            boxShadow: shadow,
                            zIndex: zIndex,
                            position: 'relative'
                        }} />
                    )
                })
            )}
        </div>
    );
};

// --- Terminal Component ---
const TerminalDisplay = ({ text, isAnalyzing }) => {
    const [displayedText, setDisplayedText] = useState("");

    useEffect(() => {
        if (isAnalyzing) {
            setDisplayedText("> Initializing AI observer...\n> Analyzing telemetry data...");
            return;
        }

        if (!text) {
            return;
        }

        let currentText = "> Race complete.\n> ";
        setDisplayedText(currentText);

        let i = 0;
        const typingInterval = setInterval(() => {
            currentText += text.charAt(i);
            setDisplayedText(currentText);
            i++;
            if (i >= text.length) {
                clearInterval(typingInterval);
            }
        }, 20);

        return () => clearInterval(typingInterval);
    }, [text, isAnalyzing]);

    return (
        <div style={{
            backgroundColor: '#0d1117', color: '#00ff9d', fontFamily: '"Courier New", Courier, monospace',
            padding: '20px', borderRadius: '8px', border: '1px solid #30363d',
            boxShadow: 'inset 0 0 10px rgba(0,0,0,0.8)', whiteSpace: 'pre-wrap',
            minHeight: '120px', maxHeight: '200px', overflowY: 'auto',
            textAlign: 'left', lineHeight: '1.5', fontSize: '1rem',
            position: 'relative'
        }}>
            <div style={{
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
                backgroundSize: '100% 4px, 3px 100%', pointerEvents: 'none', zIndex: 10
            }}></div>

            <div style={{ position: 'relative', zIndex: 20 }}>
                {displayedText}
                <span style={{ animation: 'blink 1s step-end infinite' }}>_</span>
            </div>
            <style>{`@keyframes blink { 50% { opacity: 0; } }`}</style>
        </div>
    );
};

// --- Main Sandbox Component ---
const Sandbox = () => {
    const location = useLocation();
    const [maps, setMaps] = useState([]);
    const [selectedMapId, setSelectedMapId] = useState("");
    const [selectedAlgos, setSelectedAlgos] = useState(['bfs', 'dfs']);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [runToken, setRunToken] = useState(0);

    const [raceResults, setRaceResults] = useState([]);
    const [aiVerdict, setAiVerdict] = useState("");
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    // --- MASTER CLOCK STATES ---
    const [maxRaceTime, setMaxRaceTime] = useState(0);
    const [algoAnimTimes, setAlgoAnimTimes] = useState([]);

    useEffect(() => {
        const fetchMaps = async () => {
            try {
                const res = await fetch("https://navibot-hh3v.onrender.com/maps");
                const data = await res.json();
                setMaps(data);

                if (location.state?.selectedMapId) {
                    setSelectedMapId(location.state.selectedMapId);
                } else if (data.length > 0) {
                    setSelectedMapId(data[0].id);
                }
            } catch (e) {
                console.error(e);
            }
        }
        fetchMaps();
    }, [location.state]);

    useEffect(() => {
        if (runToken > 0 && raceResults.length === selectedAlgos.length && selectedAlgos.length > 0) {
            fetchAiVerdict();
        }
    }, [raceResults, runToken, selectedAlgos.length]);

    const activeMap = maps.find(m => m.id === selectedMapId);

    const toggleAlgo = (slug) => {
        if (selectedAlgos.includes(slug)) {
            setSelectedAlgos(selectedAlgos.filter(s => s !== slug));
        } else {
            setSelectedAlgos([...selectedAlgos, slug]);
        }
    };

    const handleRace = () => {
        setRaceResults([]);
        setAiVerdict("");
        setIsAnalyzing(false);
        setMaxRaceTime(0);
        setAlgoAnimTimes([]); // Reset markers
        setIsModalOpen(true);

        setTimeout(() => {
            setRunToken(Date.now());
        }, 300);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setRunToken(0);
        setRaceResults([]);
        setAiVerdict("");
        setMaxRaceTime(0);
        setAlgoAnimTimes([]); // Reset markers
    };

    const handleAlgoComplete = (algoSlug, stats) => {
        setRaceResults(prev => {
            if (prev.some(r => r.algorithm === algoSlug)) return prev;
            return [...prev, { algorithm: algoSlug, ...stats }];
        });
    };

    // --- CAPTURE ANIMATION TIMES FOR MARKERS ---
    const handleAnimTimeCalculated = (slug, timeMs) => {
        setAlgoAnimTimes(prev => [...prev, { slug, timeMs }]);
        setMaxRaceTime(prevMax => Math.max(prevMax, timeMs));
    };

    const fetchAiVerdict = async () => {
        setIsAnalyzing(true);
        try {
            const res = await fetch("https://navibot-hh3v.onrender.com/analytics/verdict", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    map_name: activeMap ? activeMap.name : "Custom Map",
                    map_id: activeMap ? activeMap.id : "",
                    log_ids: raceResults.map(r => r.log_id).filter(id => id != null),
                    results_list: raceResults
                })
            });

            const data = await res.json();

            if (!res.ok) {
                const errorText = data.detail ? JSON.stringify(data.detail) : "Server error";
                setAiVerdict(`[ERROR] Analysis failed: ${errorText}`);
                return;
            }

            setAiVerdict(typeof data.verdict === 'string' ? data.verdict : JSON.stringify(data));

        } catch (e) {
            setAiVerdict("[CRITICAL] Failed to establish connection to AI core.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const isRaceRunning = runToken > 0 && raceResults.length < selectedAlgos.length;

    return (
        <div className="sandbox-page">
            <div className="sandbox-header">
                <h1>Algorithm Racing Arena</h1>
                <p>Select multiple algorithms below to watch them compete in real-time on your chosen terrain.</p>

                <div className="algo-toggles" style={{ marginTop: '2rem' }}>
                    {ALGORITHMS.map(a => (
                        <div
                            key={a.slug}
                            className={`algo-pill ${selectedAlgos.includes(a.slug) ? 'active' : ''}`}
                            onClick={() => toggleAlgo(a.slug)}
                        >
                            {a.title}
                        </div>
                    ))}
                </div>

                <div style={{
                    marginTop: '40px', padding: '25px', backgroundColor: '#161b22',
                    border: '1px solid #30363d', borderRadius: '12px', display: 'flex',
                    flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
                    maxWidth: '900px', margin: '40px auto 0 auto', gap: '40px'
                }}>
                    <div style={{ textAlign: 'left', flex: 1, minWidth: '250px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div>
                            <span style={{ color: '#8b949e', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Active Terrain</span>
                            <h3 style={{ margin: '5px 0', color: '#fff', fontSize: '1.8rem', fontWeight: '800' }}>
                                {activeMap ? activeMap.name : "Loading Map..."}
                            </h3>
                           <Link 
    to="/solutions" 
    state={{ showMaps: true }} 
    style={{ color: '#8b949e', fontSize: '0.9rem', textDecoration: 'underline' }}
>
    Change Map
</Link>
                        </div>

                        <button
                            className="btn btn-primary"
                            onClick={handleRace}
                            disabled={selectedAlgos.length === 0 || !activeMap}
                            style={{ padding: '14px 36px', fontSize: '1.1rem', fontWeight: 'bold', width: 'fit-content', marginTop: '10px' }}
                        >
                            Start Race
                        </button>
                    </div>

                    <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', minWidth: '250px' }}>
                        <MapPreview mapData={activeMap} />
                    </div>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                    backgroundColor: 'rgba(10, 14, 23, 0.98)', backdropFilter: 'blur(10px)',
                    zIndex: 9999, display: 'flex', flexDirection: 'column',
                    boxSizing: 'border-box', overflow: 'hidden'
                }}>

                    <div style={{
                        padding: '30px 40px 10px 40px',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        flexShrink: 0
                    }}>
                        <h2 style={{ margin: 0, color: '#fff', fontSize: '1.8rem' }}>Live Race: {activeMap?.name}</h2>
                        <button
                            onClick={handleCloseModal}
                            style={{
                                background: 'transparent', border: '1px solid #ff4d4d', color: '#ff4d4d',
                                padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold'
                            }}
                        >
                            Close Arena X
                        </button>
                    </div>

                    {/* --- THE MASTER CLOCK HUD --- */}
                    <div style={{ width: '100%', display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
                        <MasterClock
                            isRunning={isRaceRunning}
                            maxVisualTimeMs={maxRaceTime}
                            totalAlgos={selectedAlgos.length}
                            completedCount={raceResults.length}
                            algoAnimTimes={algoAnimTimes}
                        />
                    </div>

                    <div className="sandbox-arena" style={{
                        flex: 1, overflowY: 'auto', padding: '0px 40px 40px 40px',
                        display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '30px', alignContent: 'start'
                    }}>
                        {activeMap && selectedAlgos.map(slug => {
                            const algoObj = ALGORITHMS.find(a => a.slug === slug);
                            return (
                                <MiniVisualizer
                                    key={`${slug}-${selectedMapId}`}
                                    instanceId={slug}
                                    algo={algoObj}
                                    mapData={activeMap}
                                    runToken={runToken}
                                    onComplete={(stats) => handleAlgoComplete(slug, stats)}
                                    onAnimTimeCalculated={handleAnimTimeCalculated}
                                />
                            );
                        })}
                    </div>

                    {(isAnalyzing || aiVerdict) && (
                        <div style={{
                            flexShrink: 0, padding: '20px 40px', backgroundColor: '#05080f',
                            borderTop: '1px solid #30363d', boxShadow: '0 -10px 20px rgba(0,0,0,0.5)'
                        }}>
                            <TerminalDisplay text={aiVerdict} isAnalyzing={isAnalyzing} />
                        </div>
                    )}

                </div>
            )}
        </div>
    );
};

export default Sandbox;