import time
import uuid
from typing import List, Tuple, Dict, Optional
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select

# Internal Imports
from database import engine, create_db_and_tables, get_session
from models import GridMap, SimulationLog, User
from algorithms import (
    a_star_search, bfs_search, dijkstra_search, greedy_bfs_search, 
    dfs_search, iterative_deepening_search, bidirectional_search, 
    jump_point_search, rrt_search
)

app = FastAPI()

# --- CORS Configuration ---
origins = ["http://localhost:3000", "http://127.0.0.1:5500", "http://localhost:5500"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

# --- Map Management APIs ---

@app.post("/maps/save")
async def save_or_update_map(
    map_data: GridMap, 
    session: Session = Depends(get_session)
):
    # If the frontend sends an ID, check if it exists for editing
    if map_data.id:
        existing_map = session.get(GridMap, map_data.id)
        if existing_map:
            # Update the existing map's config and name
            existing_map.name = map_data.name
            existing_map.config = map_data.config
            existing_map.is_builtin = False # Edits are always custom
            session.add(existing_map)
            session.commit()
            return {"status": "Map Updated", "id": existing_map.id}

    # Otherwise, create a brand new custom map
    map_data.id = uuid.uuid4() 
    map_data.is_builtin = False
    session.add(map_data)
    session.commit()
    session.refresh(map_data)
    return {"status": "New Custom Map Created", "id": map_data.id}

@app.get("/maps")
async def list_maps(session: Session = Depends(get_session)):
    return session.exec(select(GridMap)).all()

# --- THE UNIFIED SIMULATION ENGINE ---

@app.post("/simulate/{algo_name}/{map_id}")
async def run_simulation(
    algo_name: str, 
    map_id: uuid.UUID, 
    session: Session = Depends(get_session)
):
    # 1. Fetch Map Data from Database
    db_map = session.get(GridMap, map_id)
    if not db_map:
        raise HTTPException(status_code=404, detail="Map configuration not found")

    # 2. Extract and Format Data for Algorithms
    # config stores grid_size, start_node, end_node, and walls as per our Excalidraw plan
    config = db_map.config
    grid_size = tuple(config.get("grid_size"))
    start = tuple(config.get("start_node"))
    end = tuple(config.get("end_node"))
    walls = {tuple(w) for w in config.get("walls", [])}
    weights = {tuple(map(int, k.split(','))): v for k, v in config.get("weights", {}).items()}

    # 3. Execution Logic
    start_perf = time.perf_counter()
    path, visited = [], []

    try:
        if algo_name == "astar":
            path, visited = a_star_search(grid_size, start, end, walls)
        elif algo_name == "bfs":
            path, visited = bfs_search(grid_size, start, end, walls)
        elif algo_name == "dijkstra":
            path, visited = dijkstra_search(grid_size, start, end, walls, weights)
        elif algo_name == "dfs":
            path, visited = dfs_search(grid_size, start, end, walls)
        elif algo_name == "greedy":
            path, visited = greedy_bfs_search(grid_size, start, end, walls)
        elif algo_name == "bidirectional":
            path, visited = bidirectional_search(grid_size, start, end, walls)
        elif algo_name == "iddfs":
            path, visited = iterative_deepening_search(grid_size, start, end, walls, max_depth=50)
        elif algo_name == "jps":
            path, visited = jump_point_search(grid_size, start, end, walls)
        elif algo_name == "rrt":
            path, visited = rrt_search(grid_size, start, end, walls)
        else:
            raise HTTPException(status_code=400, detail=f"Algorithm '{algo_name}' not recognized")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Algorithm error: {str(e)}")

    execution_time_ms = (time.perf_counter() - start_perf) * 1000

    # 4. Save to SimulationLog (The "Big Move")
    log_entry = SimulationLog(
        map_id=db_map.id,
        results_data={
            "algorithm": algo_name,
            "nodes_explored": len(visited),
            "path_length": len(path),
            "execution_time_ms": round(execution_time_ms, 3),
            "path_found": len(path) > 0
        }
    )
    session.add(log_entry)
    session.commit()
    session.refresh(log_entry)

    # 5. Return Results to Frontend
    return {
        "log_id": log_entry.id,
        "algorithm": algo_name,
        "path": path,
        "visited_order": visited,
        "metrics": log_entry.results_data
    }