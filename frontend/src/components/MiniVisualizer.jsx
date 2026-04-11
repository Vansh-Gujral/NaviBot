import React, { useState, useEffect, useRef } from 'react';

// ==========================================
// 1. THE MASTER CLOCK HUD
// ==========================================
export const MasterClock = ({ isRunning, maxVisualTimeMs, totalAlgos, completedCount, algoAnimTimes = [] }) => {
    const [elapsedTime, setElapsedTime] = useState(0);
    const requestRef = useRef();
    const startTimeRef = useRef();

    const animateClock = (time) => {
        if (!startTimeRef.current) startTimeRef.current = time;
        const elapsedMs = time - startTimeRef.current;

        // BUGFIX: Only stop the clock when ALL algos are 100% finished.
        if (completedCount === totalAlgos && totalAlgos > 0) {
            setElapsedTime(maxVisualTimeMs); // Snap to exact perfect finish time
            cancelAnimationFrame(requestRef.current);
            return;
        }

        setElapsedTime(elapsedMs);
        requestRef.current = requestAnimationFrame(animateClock);
    };

    useEffect(() => {
        if (isRunning) {
            startTimeRef.current = null;
            requestRef.current = requestAnimationFrame(animateClock);
        } else if (!isRunning && completedCount === 0) {
            setElapsedTime(0);
            cancelAnimationFrame(requestRef.current);
        } else if (!isRunning && completedCount === totalAlgos && totalAlgos > 0) {
            setElapsedTime(maxVisualTimeMs);
        }
        return () => cancelAnimationFrame(requestRef.current);
    }, [isRunning, completedCount, totalAlgos, maxVisualTimeMs]);

    const size = 160;
    const strokeWidth = 6;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    // Smooth percentage calculation
    const percentage = maxVisualTimeMs > 0 ? Math.min(elapsedTime / maxVisualTimeMs, 1) : 0;
    const strokeDashoffset = circumference - (percentage * circumference);

    // --- DRAW DYNAMIC FINISH LINE MARKERS ---
    const markers = algoAnimTimes.map(algo => {
        const markerPct = maxVisualTimeMs > 0 ? algo.timeMs / maxVisualTimeMs : 0;
        const currentPct = maxVisualTimeMs > 0 ? elapsedTime / maxVisualTimeMs : 0;
        const angle = markerPct * 360; // 0 to 360 degrees

        // Has the neon sweep ring reached this marker yet? (0.005 buffer for smooth trigger)
        const isReached = currentPct >= markerPct - 0.005;

        return (
            <g key={algo.slug} style={{ transform: `rotate(${angle}deg)`, transformOrigin: 'center' }}>
                <circle
                    cx={size / 2}
                    cy={size / 2 - radius} // Position at the very top edge of the ring
                    r={strokeWidth * 1.3} // Slightly larger so it's easy to hover
                    fill="#ffcc00"
                    stroke="#0d1117"
                    strokeWidth="2"
                    style={{
                        opacity: isReached ? 1 : 0,
                        transform: `scale(${isReached ? 1 : 0.4})`,
                        transformOrigin: `${size / 2}px ${size / 2 - radius}px`,
                        transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                        cursor: 'help' // Changes cursor to a question mark so user knows to hover
                    }}
                >
                    {/* Native Browser Tooltip for Hover */}
                    <title>{algo.slug.toUpperCase()} finished in {(algo.timeMs / 1000).toFixed(2)}s</title>
                </circle>
            </g>
        );
    });

    return (
        <div style={{
            display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 30px',
            position: 'relative', width: `${size}px`, height: `${size}px`, fontFamily: '"Fira Code", monospace'
        }}>
            <svg width={size} height={size} style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                {/* Background Track */}
                <circle cx={size / 2} cy={size / 2} r={radius} stroke="#161b22" strokeWidth={strokeWidth} fill="none" />

                {/* Neon Progress Ring */}
                <circle
                    cx={size / 2} cy={size / 2} r={radius} stroke="#00ff9d" strokeWidth={strokeWidth}
                    fill="none" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.1s linear', filter: 'drop-shadow(0 0 8px rgba(0, 255, 157, 0.6))' }}
                />

                {/* The Finish Line Markers (Pop in when reached) */}
                {markers}
            </svg>
            <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <span style={{ fontSize: '0.65rem', color: '#8b949e', textTransform: 'uppercase', letterSpacing: '1px' }}>Master Time</span>
                <span style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#fff', margin: '2px 0' }}>
                    {(elapsedTime / 1000).toFixed(2)}<span style={{ fontSize: '0.9rem', color: '#8b949e' }}>s</span>
                </span>
                <span style={{
                    fontSize: '0.75rem', fontWeight: 'bold', padding: '2px 8px', borderRadius: '12px',
                    color: completedCount === totalAlgos && totalAlgos > 0 ? '#000' : '#ffcc00',
                    background: completedCount === totalAlgos && totalAlgos > 0 ? '#00ff9d' : 'rgba(255, 255, 255, 0.05)',
                }}>
                    {completedCount} / {totalAlgos} Done
                </span>
            </div>
        </div>
    );
};


// ==========================================
// 2. THE MINI VISUALIZER 
// ==========================================
const MiniVisualizer = ({ instanceId, algo, mapData, runToken, onComplete, onAnimTimeCalculated }) => {
    const ROWS = mapData.config?.grid_size?.[0] || 20;
    const COLS = mapData.config?.grid_size?.[1] || 50;
    const startNode = mapData.config.start_node;
    const endNode = mapData.config.end_node;

    const wallsObj = {};
    if (mapData.config.walls) {
        mapData.config.walls.forEach(w => wallsObj[`${w[0]}-${w[1]}`] = true);
    }

    const [grid, setGrid] = useState([]);
    const [isRunning, setIsRunning] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const [computeTime, setComputeTime] = useState("0.00");
    const [visualTime, setVisualTime] = useState("0.00");

    const requestRef = useRef();
    const startTimeRef = useRef();

    const animateVisualClock = (time) => {
        if (!startTimeRef.current) startTimeRef.current = time;
        const progress = (time - startTimeRef.current) / 1000;
        setVisualTime(progress.toFixed(2));
        requestRef.current = requestAnimationFrame(animateVisualClock);
    };

    useEffect(() => {
        const initialGrid = [];
        for (let r = 0; r < ROWS; r++) {
            const current = [];
            for (let c = 0; c < COLS; c++) {
                current.push({
                    row: r, col: c,
                    isStart: r === startNode[0] && c === startNode[1],
                    isEnd: r === endNode[0] && c === endNode[1],
                    isWall: !!wallsObj[`${r}-${c}`]
                });
            }
            initialGrid.push(current);
        }
        setGrid(initialGrid);
    }, [mapData]);

    useEffect(() => {
        if (runToken === 0) {
            setVisualTime("0.00");
            setComputeTime("0.00");
            setIsRunning(false);
            setErrorMsg("");
            cancelAnimationFrame(requestRef.current);
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    const n = document.getElementById(`grid-${instanceId}-node-${r}-${c}`);
                    if (n && !wallsObj[`${r}-${c}`] && !(r === startNode[0] && c === startNode[1]) && !(r === endNode[0] && c === endNode[1])) {
                        n.className = 'node ';
                    }
                }
            }
        } else {
            runSimulation();
        }
        return () => cancelAnimationFrame(requestRef.current);
    }, [runToken]);

    const runSimulation = async () => {
        setIsRunning(true);
        setErrorMsg("");
        startTimeRef.current = null;
        requestRef.current = requestAnimationFrame(animateVisualClock);

        try {
            // const res = await fetch(`http://localhost:8080/simulate/${algo.slug}/${mapData.id}`, { method: 'POST' });
            const res = await fetch(`https://navibot-hh3v.onrender.com/simulate/${algo.slug}/${mapData.id}`, { method: 'POST' });
            if (!res.ok) throw new Error("Connection to AI Core failed");

            const data = await res.json();
            const sessionId = data.log_id || data.id;

            let trueTime = 0;
            const huntForTime = (obj) => {
                if (!obj || typeof obj !== 'object') return;
                for (const [key, val] of Object.entries(obj)) {
                    const k = key.toLowerCase();
                    if (typeof val === 'number' && (k.includes('time') || k.includes('ms') || k.includes('duration') || k.includes('exec'))) {
                        trueTime = val;
                    } else if (typeof val === 'object') {
                        huntForTime(val);
                    }
                }
            };
            huntForTime(data);

            if (sessionId) {
                try {
                    const dbRes = await fetch(`https://navibot-hh3v.onrender.com/logs/${sessionId}`);
                    const dbData = await dbRes.json();
                    huntForTime(dbData);
                } catch (dbError) {
                    console.warn("Could not fetch from DB.");
                }
            }

            if (trueTime > 0) setComputeTime(Number(trueTime).toFixed(2));

            const stats = {
                nodes_explored: data.visited_order ? data.visited_order.length : 0,
                path_length: data.path ? data.path.length : 0,
                log_id: sessionId
            };

            if (!data.visited_order) {
                setErrorMsg("No path exists.");
                stopClocks();
                if (onComplete) onComplete(stats);
                return;
            }

            // --- REPORT SLUG AND ANIMATION TIME TO MASTER HUD ---
            const totalAnimMs = (data.visited_order.length * 10) + (data.path.length * 30);
            if (onAnimTimeCalculated) {
                onAnimTimeCalculated(algo.slug, totalAnimMs);
            }

            animate(data.visited_order, data.path, stats);

        } catch (e) {
            console.error("Simulation Error:", e);
            setErrorMsg("Error connecting to backend");
            stopClocks();
        }
    };

    const stopClocks = () => {
        setIsRunning(false);
        cancelAnimationFrame(requestRef.current);
    };

    const animate = (visitedOrder, path, stats) => {
        for (let i = 0; i <= visitedOrder.length; i++) {
            if (i === visitedOrder.length) {
                setTimeout(() => animatePath(path, stats), 10 * i);
                return;
            }
            setTimeout(() => {
                const node = visitedOrder[i];
                if (!node || (node[0] === startNode[0] && node[1] === startNode[1]) || (node[0] === endNode[0] && node[1] === endNode[1])) return;
                const el = document.getElementById(`grid-${instanceId}-node-${node[0]}-${node[1]}`);
                if (el) el.className = 'node node-visited';
                const statBlock = document.getElementById(`grid-${instanceId}-stats`);
                if (statBlock) statBlock.innerText = i + 1;
            }, 10 * i);
        }
    };

    const animatePath = (path, stats) => {
        for (let i = 0; i < path.length; i++) {
            setTimeout(() => {
                const node = path[i];
                if (!node || (node[0] === startNode[0] && node[1] === startNode[1]) || (node[0] === endNode[0] && node[1] === endNode[1])) return;
                const el = document.getElementById(`grid-${instanceId}-node-${node[0]}-${node[1]}`);
                if (el) el.className = 'node node-path';
            }, 30 * i);
        }
        setTimeout(() => {
            stopClocks();
            if (onComplete) onComplete(stats);
        }, 30 * path.length);
    };

    return (
        <div className="mini-visualizer-card" style={{
            padding: '15px', borderRadius: '12px', background: '#0d1117', border: '1px solid #30363d',
            display: 'flex', flexDirection: 'column', fontFamily: '"Fira Code", monospace'
        }}>
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                    <h4 style={{ margin: '0', color: '#fff', fontSize: '1rem' }}>{algo.title}</h4>
                    <div style={{ fontSize: '0.7rem', color: '#8b949e' }}>Terrain: {mapData.name}</div>
                </div>

                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <div style={{ fontSize: '0.75rem', color: '#8b949e' }}>
                        Explored: <span id={`grid-${instanceId}-stats`} style={{ color: '#fff', fontWeight: 'bold' }}>0</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#8b949e' }}>
                        Execution: <span style={{ color: '#00ff9d', fontWeight: 'bold' }}>{computeTime}ms</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#8b949e' }}>
                        Animation: <span style={{ color: '#ffcc00', fontWeight: 'bold' }}>{visualTime}s</span>
                    </div>
                </div>
            </div>

            {errorMsg && <div style={{ color: '#ff4d4d', fontSize: '0.75rem', marginBottom: '8px', textAlign: 'center' }}>{errorMsg}</div>}

            <div className="mini-grid" style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, 15px)`, gap: '0px', alignSelf: 'center', border: '1px solid #161b22' }}>
                {grid.map((row) => row.map((n) => {
                    let cls = 'node ';
                    if (n.isStart) cls += 'node-start';
                    else if (n.isEnd) cls += 'node-end';
                    else if (n.isWall) cls += 'node-wall';
                    return <div key={`${n.row}-${n.col}`} id={`grid-${instanceId}-node-${n.row}-${n.col}`} className={cls} style={{ width: '15px', height: '15px', borderRadius: '1px' }}></div>;
                }))}
            </div>
        </div>
    );
};

export default MiniVisualizer;