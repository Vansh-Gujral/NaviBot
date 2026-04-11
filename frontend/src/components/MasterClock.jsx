import React, { useState, useEffect, useRef } from 'react';

const MasterClock = ({ isRunning, maxVisualTimeMs, totalAlgos, completedCount }) => {
    const [elapsedTime, setElapsedTime] = useState(0);
    const requestRef = useRef();
    const startTimeRef = useRef();

    // Smooth animation ticker for the clock
    const animateClock = (time) => {
        if (!startTimeRef.current) startTimeRef.current = time;

        const elapsedMs = time - startTimeRef.current;

        if (elapsedMs >= maxVisualTimeMs && maxVisualTimeMs > 0) {
            setElapsedTime(maxVisualTimeMs); // Cap it at max time
            cancelAnimationFrame(requestRef.current);
            return;
        }

        setElapsedTime(elapsedMs);
        requestRef.current = requestAnimationFrame(animateClock);
    };

    useEffect(() => {
        if (isRunning && maxVisualTimeMs > 0) {
            startTimeRef.current = null;
            requestRef.current = requestAnimationFrame(animateClock);
        } else if (!isRunning && completedCount === 0) {
            // Reset clock if not running and nothing is completed
            setElapsedTime(0);
            cancelAnimationFrame(requestRef.current);
        } else if (!isRunning && completedCount === totalAlgos) {
            // Snap to full when all finish
            setElapsedTime(maxVisualTimeMs);
        }

        return () => cancelAnimationFrame(requestRef.current);
    }, [isRunning, maxVisualTimeMs, completedCount, totalAlgos]);

    // --- SVG Circle Math ---
    const size = 180;
    const strokeWidth = 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    // Calculate percentage filled
    const percentage = maxVisualTimeMs > 0 ? Math.min(elapsedTime / maxVisualTimeMs, 1) : 0;
    // Offset pushes the stroke back. 0 means full circle, circumference means empty.
    const strokeDashoffset = circumference - (percentage * circumference);

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            margin: '20px auto',
            position: 'relative',
            width: `${size}px`,
            height: `${size}px`,
            fontFamily: '"Fira Code", monospace'
        }}>
            {/* Background Track Circle */}
            <svg width={size} height={size} style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="#161b22"
                    strokeWidth={strokeWidth}
                    fill="none"
                />
                {/* Foreground Neon Progress Circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="#00ff9d"
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    style={{
                        transition: 'stroke-dashoffset 0.1s linear',
                        filter: 'drop-shadow(0 0 8px rgba(0, 255, 157, 0.6))' // Neon Glow
                    }}
                />
            </svg>

            {/* Center Content HUD */}
            <div style={{
                position: 'absolute',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center'
            }}>
                <span style={{ fontSize: '0.75rem', color: '#8b949e', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    Master Time
                </span>

                {/* Live Seconds Counter */}
                <span style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#fff', margin: '4px 0' }}>
                    {(elapsedTime / 1000).toFixed(2)}<span style={{ fontSize: '1rem', color: '#8b949e' }}>s</span>
                </span>

                {/* Completed Algos Counter */}
                <span style={{
                    fontSize: '0.8rem',
                    color: completedCount === totalAlgos ? '#00ff9d' : '#ffcc00',
                    fontWeight: 'bold',
                    background: 'rgba(255, 255, 255, 0.05)',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    border: `1px solid ${completedCount === totalAlgos ? '#00ff9d' : 'transparent'}`
                }}>
                    {completedCount} / {totalAlgos} Done
                </span>
            </div>
        </div>
    );
};

export default MasterClock;