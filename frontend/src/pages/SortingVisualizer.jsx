import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import './Algorithms.css';

const ALGO_TITLES = {
    bubble: "Bubble Sort",
    selection: "Selection Sort",
    insertion: "Insertion Sort",
    merge: "Merge Sort",
    quick: "Quick Sort",
    heap: "Heap Sort",
    counting: "Counting Sort",
    radix: "Radix Sort",
    bucket: "Bucket Sort"
};

// --- NEW: Dictionary holding theory and complexity for each algorithm ---
const ALGO_INFO = {
    bubble: {
        theory: "Bubble Sort is a simple sorting algorithm that repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order. The pass through the list is repeated until the list is sorted. It is named for the way larger or smaller elements 'bubble' to the top of the list.",
        time: { best: "Ω(n)", avg: "Θ(n²)", worst: "O(n²)" },
        space: "O(1)"
    },
    selection: {
        theory: "Selection Sort divides the input list into two parts: a sorted sublist built up from left to right, and a sublist of the remaining unsorted items. It repeatedly finds the minimum element from the unsorted part and puts it at the beginning.",
        time: { best: "Ω(n²)", avg: "Θ(n²)", worst: "O(n²)" },
        space: "O(1)"
    },
    insertion: {
        theory: "Insertion Sort builds the final sorted array one item at a time. It iterates through the input data, removing one element per iteration, finding the location it belongs within the already-sorted list, and inserting it there.",
        time: { best: "Ω(n)", avg: "Θ(n²)", worst: "O(n²)" },
        space: "O(1)"
    },
    merge: {
        theory: "Merge Sort is an efficient, stable, divide-and-conquer algorithm. It divides the unsorted list into n sublists, each containing one element, and then repeatedly merges sublists to produce new sorted sublists until there is only one sorted list remaining.",
        time: { best: "Ω(n log n)", avg: "Θ(n log n)", worst: "O(n log n)" },
        space: "O(n)"
    },
    quick: {
        theory: "Quick Sort is an efficient divide-and-conquer algorithm. It selects a 'pivot' element and partitions the other elements into two sub-arrays, according to whether they are less than or greater than the pivot. The sub-arrays are then sorted recursively.",
        time: { best: "Ω(n log n)", avg: "Θ(n log n)", worst: "O(n²)" },
        space: "O(log n)"
    },
    heap: {
        theory: "Heap Sort is a comparison-based sorting algorithm that uses a binary heap data structure. It divides its input into a sorted and an unsorted region, and iteratively shrinks the unsorted region by extracting the largest element and moving that to the sorted region.",
        time: { best: "Ω(n log n)", avg: "Θ(n log n)", worst: "O(n log n)" },
        space: "O(1)"
    },
    counting: {
        theory: "Counting Sort is an integer sorting algorithm that operates by counting the number of objects that possess distinct key values. It uses arithmetic to calculate the positions of each key value in the output sequence.",
        time: { best: "Ω(n+k)", avg: "Θ(n+k)", worst: "O(n+k)" },
        space: "O(n+k)"
    },
    radix: {
        theory: "Radix Sort is a non-comparative integer sorting algorithm that sorts data with integer keys by grouping keys by the individual digits which share the same significant position and value.",
        time: { best: "Ω(nk)", avg: "Θ(nk)", worst: "O(nk)" },
        space: "O(n+k)"
    },
    bucket: {
        theory: "Bucket Sort works by distributing the elements of an array into a number of buckets. Each bucket is then sorted individually, either using a different sorting algorithm, or by recursively applying the bucket sorting algorithm.",
        time: { best: "Ω(n+k)", avg: "Θ(n+k)", worst: "O(n²)" },
        space: "O(n)"
    }
};

const SortingVisualizer = () => {
    const { algo } = useParams();
    const title = ALGO_TITLES[algo] || "Sorting Visualizer";
    const info = ALGO_INFO[algo] || ALGO_INFO.bubble; // Fallback to bubble if not found

    const [array, setArray] = useState([]);
    const [arraySize, setArraySize] = useState(50);
    const [speed, setSpeed] = useState(50);

    const [steps, setSteps] = useState([]);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [highlights, setHighlights] = useState([]);
    const [status, setStatus] = useState("Ready to sort.");
    const [isSorted, setIsSorted] = useState(false);
    const [isFetching, setIsFetching] = useState(false);

    const generateArray = useCallback(() => {
        const newArr = [];
        for (let i = 0; i < arraySize; i++) {
            newArr.push(Math.floor(Math.random() * 90) + 10);
        }
        setArray(newArr);
        setSteps([]);
        setCurrentStepIndex(0);
        setIsPlaying(false);
        setIsSorted(false);
        setHighlights([]);
        setStatus("New array generated. Ready to sort.");
    }, [arraySize]);

    useEffect(() => {
        generateArray();
    }, [generateArray]);

    useEffect(() => {
        let timer;
        if (isPlaying && currentStepIndex < steps.length) {
            timer = setTimeout(() => {
                const step = steps[currentStepIndex];

                if (step && Array.isArray(step.array)) {
                    setArray(step.array);
                    setHighlights(step.highlights || []);
                    setStatus(step.status || "Sorting...");
                } else {
                    console.warn("Received malformed step from backend:", step);
                }

                setCurrentStepIndex(prev => prev + 1);
            }, speed);
        } else if (isPlaying && currentStepIndex >= steps.length && steps.length > 0) {
            setIsPlaying(false);
            setIsSorted(true);
            setHighlights([]);
            setStatus("Array is fully sorted!");
        }
        return () => clearTimeout(timer);
    }, [isPlaying, currentStepIndex, steps, speed]);

    const startSort = async () => {
        if (isSorted) return;
        if (steps.length > 0 && currentStepIndex > 0) {
            setIsPlaying(true);
            return;
        }

        setIsFetching(true);
        setStatus("Calculating steps...");
        try {
            const response = await fetch(`https://navibot-hh3v.onrender.com/simulate/sort/${algo}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ array: array })
            });

            if (!response.ok) throw new Error("Failed to fetch sorting steps.");

            const data = await response.json();
            const fetchedSteps = data.steps || [];

            if (!Array.isArray(fetchedSteps) || fetchedSteps.length === 0) {
                setStatus("[ERROR] Backend returned empty or invalid steps.");
                return;
            }

            setSteps(fetchedSteps);
            setCurrentStepIndex(0);
            setIsPlaying(true);
        } catch (error) {
            console.error(error);
            setStatus("[ERROR] Could not connect to sorting backend.");
        } finally {
            setIsFetching(false);
        }
    };

    const handlePause = () => {
        setIsPlaying(false);
        setStatus("Paused.");
    };

    const handleReset = () => {
        generateArray();
    };

    const safeArray = Array.isArray(array) ? array : [];
    const maxVal = Math.max(...safeArray, 100);

    return (
        <div className="algorithms-page" style={{ paddingTop: '80px', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div className="algorithms-header" style={{ marginBottom: '1rem', width: '100%', maxWidth: '1400px', padding: '0 20px' }}>
                <Link to="/sorting" style={{ color: '#8b949e', textDecoration: 'none', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    ← Back to Library
                </Link>
                <h1 style={{ textAlign: 'center', margin: '10px 0' }}>{title}</h1>

                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '20px', background: '#161b22', padding: '15px 30px', borderRadius: '12px', border: '1px solid #30363d' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <label style={{ color: '#8b949e', fontSize: '0.8rem', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '1px' }}>Array Size: {arraySize}</label>
                        <input
                            type="range" min="10" max="150" value={arraySize}
                            onChange={(e) => setArraySize(Number(e.target.value))}
                            disabled={isPlaying || steps.length > 0}
                            style={{ width: '150px', cursor: 'pointer' }}
                        />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <label style={{ color: '#8b949e', fontSize: '0.8rem', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '1px' }}>Speed: {speed}ms</label>
                        <input
                            type="range" min="5" max="300" value={speed}
                            onChange={(e) => setSpeed(Number(e.target.value))}
                            style={{ width: '150px', cursor: 'pointer', direction: 'rtl' }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
                        <button className="btn btn-ghost" onClick={handleReset} disabled={isPlaying || isFetching} style={{ padding: '8px 16px' }}>
                            Generate New
                        </button>

                        {!isPlaying ? (
                            <button className="btn btn-primary" onClick={startSort} disabled={isSorted || isFetching} style={{ padding: '8px 24px' }}>
                                {isFetching ? "Loading..." : steps.length > 0 ? "Resume" : "Start Sort"}
                            </button>
                        ) : (
                            <button className="btn btn-ghost" onClick={handlePause} style={{ padding: '8px 24px', borderColor: '#ff4d4d', color: '#ff4d4d' }}>
                                Pause
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* --- NEW LAYOUT: Flex container for Visualizer (Left) and Theory Box (Right) --- */}
            <div style={{ width: '100%', maxWidth: '1400px', padding: '0 20px', display: 'flex', gap: '30px', flexWrap: 'wrap', justifyContent: 'center' }}>
                
                {/* LEFT COLUMN: Visualizer */}
                <div style={{ flex: '1 1 700px', display: 'flex', flexDirection: 'column', minWidth: '300px' }}>
                    <div style={{
                        background: '#05080f', border: '1px solid #30363d', borderRadius: '8px',
                        padding: '12px 20px', fontFamily: '"Courier New", Courier, monospace',
                        color: '#00ff9d', marginBottom: '20px', fontSize: '1rem',
                        boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'
                    }}>
                        {">"} {status}
                    </div>

                    <div style={{
                        width: '100%',
                        height: '450px',
                        background: '#0d1117', border: '1px solid #30363d',
                        borderRadius: '12px', display: 'flex', alignItems: 'flex-end', padding: '20px',
                        gap: arraySize > 80 ? '1px' : '3px',
                        overflow: 'hidden'
                    }}>
                        {safeArray.map((val, idx) => {
                            const isHighlighted = highlights.includes(idx);
                            const barColor = isSorted ? '#00ff9d' : (isHighlighted ? '#ff3366' : '#58a6ff');

                            return (
                                <div
                                    key={idx}
                                    style={{
                                        flex: 1,
                                        width: '10px',
                                        backgroundColor: barColor,
                                        height: `${((val || 0) / maxVal) * 100}%`,
                                        borderRadius: '4px 4px 0 0',
                                        transition: speed > 50 ? 'height 0.1s ease, background-color 0.1s ease' : 'none',
                                        boxShadow: isHighlighted ? `0 0 10px ${barColor}` : 'none'
                                    }}
                                ></div>
                            )
                        })}
                    </div>

                    {steps.length > 0 && (
                        <div style={{ width: '100%', height: '4px', background: '#30363d', marginTop: '20px', borderRadius: '2px', overflow: 'hidden' }}>
                            <div style={{
                                height: '100%', background: '#00ff9d',
                                width: `${(currentStepIndex / steps.length) * 100}%`,
                                transition: 'width 0.1s linear'
                            }}></div>
                        </div>
                    )}
                </div>

                {/* RIGHT COLUMN: Theory & Complexity Box */}
                <div style={{
                    flex: '0 0 350px',
                    background: '#161b22',
                    border: '1px solid #30363d',
                    borderRadius: '12px',
                    padding: '25px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '20px'
                }}>
                    <div>
                        <h3 style={{ color: '#fff', fontSize: '1.2rem', margin: '0 0 10px 0', borderBottom: '1px solid #30363d', paddingBottom: '10px' }}>Algorithm Theory</h3>
                        <p style={{ color: '#8b949e', fontSize: '0.9rem', lineHeight: '1.6', margin: 0 }}>
                            {info.theory}
                        </p>
                    </div>

                    <div>
                        <h3 style={{ color: '#fff', fontSize: '1.1rem', margin: '0 0 10px 0', borderBottom: '1px solid #30363d', paddingBottom: '10px' }}>Time Complexity</h3>
                        <ul style={{ listStyleType: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <li style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                <span style={{ color: '#8b949e' }}>Best Case:</span>
                                <span style={{ color: '#00ff9d', fontFamily: 'monospace', fontWeight: 'bold' }}>{info.time.best}</span>
                            </li>
                            <li style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                <span style={{ color: '#8b949e' }}>Average Case:</span>
                                <span style={{ color: '#ffcc00', fontFamily: 'monospace', fontWeight: 'bold' }}>{info.time.avg}</span>
                            </li>
                            <li style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                <span style={{ color: '#8b949e' }}>Worst Case:</span>
                                <span style={{ color: '#ff4d4d', fontFamily: 'monospace', fontWeight: 'bold' }}>{info.time.worst}</span>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 style={{ color: '#fff', fontSize: '1.1rem', margin: '0 0 10px 0', borderBottom: '1px solid #30363d', paddingBottom: '10px' }}>Space Complexity</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                            <span style={{ color: '#8b949e' }}>Worst Case:</span>
                            <span style={{ color: '#58a6ff', fontFamily: 'monospace', fontWeight: 'bold' }}>{info.space}</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default SortingVisualizer;