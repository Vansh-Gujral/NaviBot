import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. CRITICAL IMPORT
import './Maps.css';

const Maps = ({ hideHeader }) => {
    const [maps, setMaps] = useState([]);
    const [loading, setLoading] = useState(true);

    // 2. INITIALIZE NAVIGATE
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMaps = async () => {
            try {
                const response = await fetch("https://navibot-hh3v.onrender.com/maps");
                if (!response.ok) throw new Error("Failed to fetch maps");
                const data = await response.json();

                // Only keep built-in maps
                const builtInOnly = data.filter(map => map.is_builtin);

                setMaps(builtInOnly);
                setLoading(false);
            } catch (error) {
                console.error("Error loading maps:", error);
                setLoading(false);
            }
        };
        fetchMaps();
    }, []);

    // 3. THE CLICK HANDLER
    const handleUseMap = (mapId) => {
        // Navigates to the Sandbox and passes the selected map ID in the background
        navigate('/sandbox', { state: { selectedMapId: mapId } });
    };

    return (
        <div className="maps-page">
            {!hideHeader && (
                <>
                    <div className="hero-grid-bg"></div>
                    <div className="maps-header">
                        <span className="text-muted-dark" style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Directory</span>
                        <h1>Map Library</h1>
                        <p>Browse our collection of specialized pathfinding terrains.</p>
                    </div>
                </>
            )}

            {loading ? (
                <div className="loading-spinner-container">
                    <div className="loading-spinner"></div>
                    <p>Loading maps...</p>
                </div>
            ) : (
                <div className="maps-grid">
                    {maps.map((mapInfo) => (
                        <div className="map-card" key={mapInfo.id}>
                            <div className="map-card-header">
                                <div className="map-icon">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                        <line x1="3" y1="9" x2="21" y2="9"></line>
                                        <line x1="9" y1="21" x2="9" y2="9"></line>
                                    </svg>
                                </div>
                            </div>

                            <div className="map-card-content">
                                <h3>{mapInfo.name}</h3>
                                <div className="map-details">
                                    <div className="map-stat">
                                        <span className="label">Grid Size</span>
                                        <span className="value">{mapInfo.config?.grid_size?.[0] || 20} × {mapInfo.config?.grid_size?.[1] || 50}</span>
                                    </div>
                                    <div className="map-stat">
                                        <span className="label">Start Node</span>
                                        <span className="value">[{mapInfo.config?.start_node?.join(', ')}]</span>
                                    </div>
                                </div>
                            </div>

                            <div className="map-card-footer">
                                {/* 4. ATTACH THE HANDLER TO THE BUTTON */}
                                <button
                                    className="btn-use-map"
                                    style={{ position: 'relative', zIndex: 9999, pointerEvents: 'auto' }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation(); // Stops the click from getting trapped by the flip card
                                        console.log("USE MAP CLICKED! Map ID:", mapInfo.id);
                                        handleUseMap(mapInfo.id);
                                    }}
                                >
                                    Use this Map
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Maps;