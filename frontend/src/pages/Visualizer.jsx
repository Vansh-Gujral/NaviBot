import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import './Visualizer.css';

const ROWS = 20;
const COLS = 50;

const START_NODE_ROW = 1;
const START_NODE_COL = 2;
const END_NODE_ROW = 19;
const END_NODE_COL = 48;

const ALGO_NAMES = {
    bfs: "Breadth First Search",
    dfs: "Depth First Search",
    dijkstra: "Dijkstra's Algorithm",
    astar: "A* Search",
    greedy: "Greedy Best First Search",
    bidirectional: "Bi Directional Search",
    jps: "Jump Point Search",
    iddfs: "Iterative Deepening A*",
    rrt: "Rapidly Exploring Random Tree"
};

const Node = React.memo(({ row, col, isStart, isEnd, isWall, onMouseDown, onMouseEnter, onMouseUp }) => {
    const extraClassName = isEnd
        ? 'node-end'
        : isStart
            ? 'node-start'
            : isWall
                ? 'node-wall'
                : '';

    return (
        <div
            id={`node-${row}-${col}`}
            className={`node ${extraClassName}`}
            onMouseDown={() => onMouseDown(row, col)}
            onMouseEnter={() => onMouseEnter(row, col)}
            onMouseUp={() => onMouseUp()}
        ></div>
    );
});

const Visualizer = () => {
    const { algo } = useParams();
    const [grid, setGrid] = useState([]);
    const [mouseIsPressed, setMouseIsPressed] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const [currentMapId, setCurrentMapId] = useState(null);
    const [stats, setStats] = useState({ nodes: 0, pathLength: 0 });

    // NEW: State to control our custom error UI
    const [errorMsg, setErrorMsg] = useState(null);

    const algoTitle = ALGO_NAMES[algo] || "Algorithm Visualizer";

    useEffect(() => {
        const initialGrid = [];
        for (let row = 0; row < ROWS; row++) {
            const currentRow = [];
            for (let col = 0; col < COLS; col++) {
                currentRow.push({
                    col,
                    row,
                    isStart: row === START_NODE_ROW && col === START_NODE_COL,
                    isEnd: row === END_NODE_ROW && col === END_NODE_COL,
                    isWall: false,
                });
            }
            initialGrid.push(currentRow);
        }
        setGrid(initialGrid);
    }, []);

    const handleMouseDown = (row, col) => {
        if (isRunning) return;
        const newGrid = getNewGridWithWallToggled(grid, row, col);
        setGrid(newGrid);
        setMouseIsPressed(true);
    };

    const handleMouseEnter = (row, col) => {
        if (!mouseIsPressed || isRunning) return;
        const newGrid = getNewGridWithWallToggled(grid, row, col);
        setGrid(newGrid);
    };

    const handleMouseUp = () => {
        setMouseIsPressed(false);
    };

    const clearBoard = () => {
        if (isRunning) return;
        setErrorMsg(null); // Clear errors when resetting

        const newGrid = grid.map(row =>
            row.map(node => ({ ...node, isWall: false }))
        );
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                const node = document.getElementById(`node-${row}-${col}`);
                if (node) {
                    node.className = `node ${row === START_NODE_ROW && col === START_NODE_COL ? 'node-start' : row === END_NODE_ROW && col === END_NODE_COL ? 'node-end' : ''}`;
                }
            }
        }
        setGrid(newGrid);
        document.getElementById('stats-nodes').innerText = "0";
        document.getElementById('stats-path').innerText = "0";
    };

    const visualizeAlgorithm = async () => {
        if (isRunning) return;

        setIsRunning(true);
        setErrorMsg(null); // Clear previous errors

        document.getElementById('stats-nodes').innerText = "0";
        document.getElementById('stats-path').innerText = "0";

        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                const node = document.getElementById(`node-${row}-${col}`);
                if (node && !grid[row][col].isStart && !grid[row][col].isEnd && !grid[row][col].isWall) {
                    node.className = 'node';
                }
            }
        }

        const walls = [];
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                if (grid[row][col].isWall) walls.push([row, col]);
            }
        }

        const mapPayload = {
            id: currentMapId || null,
            name: "Custom Visualizer Map",
            config: {
                grid_size: [ROWS, COLS],
                start_node: [START_NODE_ROW, START_NODE_COL],
                end_node: [END_NODE_ROW, END_NODE_COL],
                walls: walls,
                weights: {}
            }
        };

        try {
            const mapRes = await fetch("https://navibot-hh3v.onrender.com/maps/save", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(mapPayload)
            });

            if (!mapRes.ok) throw new Error(`Map Save Failed: ${mapRes.status}`);
            const mapData = await mapRes.json();
            setCurrentMapId(mapData.id);

            const simRes = await fetch(`https://navibot-hh3v.onrender.com/simulate/${algo}/${mapData.id}`, {
                method: "POST"
            });

            if (!simRes.ok) throw new Error(`Server responded with a ${simRes.status} error.`);

            const data = await simRes.json();

            // Note: We don't alert here anymore, we let the animation play out first
            animate(data.visited_order || [], data.path || []);

        } catch (e) {
            console.error("Fetch Error:", e);
            setErrorMsg(`Failed to connect to backend: ${e.message}`);
            setIsRunning(false);
        }
    };

    const animate = (visitedOrder, path) => {
        // If there is literally nowhere to go from the very start
        if (visitedOrder.length === 0) {
            setErrorMsg("No path could be found! The destination is completely blocked.");
            setIsRunning(false);
            return;
        }

        for (let i = 0; i <= visitedOrder.length; i++) {
            if (i === visitedOrder.length) {
                setTimeout(() => {
                    if (!path || path.length === 0) {
                        // REPLACE ALERT WITH CUSTOM UI STATE
                        setErrorMsg("No path could be found! The destination is completely blocked.");
                        setIsRunning(false);
                    } else {
                        animatePath(path);
                    }
                }, 10 * i);
                return;
            }

            setTimeout(() => {
                const node = visitedOrder[i];
                if (!node || (node[0] === START_NODE_ROW && node[1] === START_NODE_COL) ||
                    (node[0] === END_NODE_ROW && node[1] === END_NODE_COL)) return;

                const el = document.getElementById(`node-${node[0]}-${node[1]}`);
                if (el) el.className = 'node node-visited';

                const statsEl = document.getElementById('stats-nodes');
                if (statsEl) statsEl.innerText = i + 1;
            }, 10 * i);
        }
    };

    const animatePath = (path) => {
        for (let i = 0; i < path.length; i++) {
            setTimeout(() => {
                const node = path[i];
                if (!node || (node[0] === START_NODE_ROW && node[1] === START_NODE_COL) ||
                    (node[0] === END_NODE_ROW && node[1] === END_NODE_COL)) return;

                const el = document.getElementById(`node-${node[0]}-${node[1]}`);
                if (el) el.className = 'node node-path';

                const pathEl = document.getElementById('stats-path');
                if (pathEl) pathEl.innerText = i + 1;
            }, 30 * i);
        }
        setTimeout(() => {
            setIsRunning(false);
        }, 30 * path.length);
    };

    return (
        <div className="visualizer-page" style={{ position: 'relative' }}>

            {/* --- CUSTOM FLOATING ERROR TOAST --- */}
            {errorMsg && (
                <div style={{
                    position: 'absolute',
                    top: '100px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: '#0d1117',
                    border: '1px solid #ff3366',
                    color: '#ff3366',
                    padding: '16px 24px',
                    borderRadius: '8px',
                    zIndex: 9999,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    boxShadow: '0 10px 30px rgba(255, 51, 102, 0.2)',
                    fontWeight: '600',
                    fontSize: '1.1rem',
                    animation: 'fadeInDown 0.3s ease-out'
                }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <span>{errorMsg}</span>
                    <button
                        onClick={() => setErrorMsg(null)}
                        style={{
                            background: 'transparent', border: 'none', color: '#8b949e',
                            cursor: 'pointer', fontSize: '1.5rem', marginLeft: '10px',
                            display: 'flex', alignItems: 'center'
                        }}
                        title="Close"
                    >
                        &times;
                    </button>
                </div>
            )}
            {/* Inline keyframe for the toast animation */}
            <style>{`
                @keyframes fadeInDown {
                    from { opacity: 0; transform: translate(-50%, -20px); }
                    to { opacity: 1; transform: translate(-50%, 0); }
                }
            `}</style>

            <div className="visualizer-header">
                <h1 className="visualizer-title"><span>{algoTitle}</span> visualizer</h1>
                <div className="visualizer-controls">
                    <div className="visualizer-stats">Nodes: <span id="stats-nodes">0</span> | Path: <span id="stats-path">0</span></div>
                    <button className="btn btn-ghost" onClick={clearBoard} disabled={isRunning}>Clear Board</button>
                    <button className="btn btn-primary" onClick={visualizeAlgorithm}>Visualize!</button>
                </div>
            </div>

            <div className="grid-container" onMouseLeave={() => setMouseIsPressed(false)}>
                <div className="grid" style={{ gridTemplateColumns: `repeat(${COLS}, 25px)` }}>
                    {grid.map((row, rowIdx) => {
                        return row.map((node, nodeIdx) => {
                            const { row, col, isWall, isStart, isEnd } = node;
                            return (
                                <Node
                                    key={`${row}-${col}`}
                                    col={col}
                                    row={row}
                                    isStart={isStart}
                                    isEnd={isEnd}
                                    isWall={isWall}
                                    onMouseDown={(r, c) => handleMouseDown(r, c)}
                                    onMouseEnter={(r, c) => handleMouseEnter(r, c)}
                                    onMouseUp={() => handleMouseUp()}
                                />
                            );
                        });
                    })}
                </div>
            </div>
        </div>
    );
};

const getNewGridWithWallToggled = (grid, row, col) => {
    const newGrid = grid.slice();
    const node = newGrid[row][col];
    if (node.isStart || node.isEnd) return newGrid;

    const newNode = {
        ...node,
        isWall: !node.isWall,
    };
    newGrid[row][col] = newNode;
    return newGrid;
};

export default Visualizer;