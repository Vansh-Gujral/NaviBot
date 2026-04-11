import time
import uuid
from typing import List, Tuple, Dict, Optional
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
import traceback 
from pydantic import BaseModel
from analytics import get_ai_verdict
from seed import seed_data

# Internal Imports
from database import engine, create_db_and_tables, get_session
from models import GridMap, SimulationLog, User
from algorithms import (
    a_star_search, bfs_search, dijkstra_search, greedy_bfs_search, 
    dfs_search, iterative_deepening_search, bidirectional_search, 
    jump_point_search, rrt_search
)

# Import your new sorting logic
from sorting_algos import (
    bubble_sort, selection_sort, insertion_sort_visual,
    merge_sort_visual, quick_sort_visual, heap_sort_visual,
    counting_sort_visual, radix_sort_visual, bucket_sort_visual
)


app = FastAPI()

# --- CORS Configuration ---
origins = ["http://localhost:5173","http://localhost:3000", "http://127.0.0.1:5500", "http://localhost:5500","https://navibot-1.onrender.com"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

# Define the constant at the top of main.py
SORTING_ID = uuid.UUID("00000000-0000-0000-0000-000000000000")

@app.on_event("startup")
def on_startup():
    create_db_and_tables()
    if data_already_exists():
        print("Already seeded")
    else:
        seed_data()
    
    # NEW: Ensure the Sorting ID exists to prevent ForeignKeyViolation
    with Session(engine) as session:
        existing = session.exec(select(GridMap).where(GridMap.id == SORTING_ID)).first()
        if not existing:
            sorting_placeholder = GridMap(
                id=SORTING_ID,
                name="Global Sorting Bench",
                is_builtin=True,
                config={
                    "grid_size": [0, 0], 
                    "start_node": [0, 0], 
                    "end_node": [0, 0], 
                    "walls": []
                }
            )
            session.add(sorting_placeholder)
            session.commit()
            print("✅ Database Synchronized: Sorting Placeholder Created.")

# --- Map Management APIs ---
@app.get("/")
def home():
    return {"message": "NaviBot API is running 🚀"}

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


# --- SORTING ALGORITHMS API ---

class SortRequest(BaseModel):
    array: List[int]

@app.post("/simulate/sort/{algo_name}")
async def run_sorting(
    algo_name: str, 
    data: SortRequest, 
    session: Session = Depends(get_session)
):
    start_perf = time.perf_counter()
    arr = data.array
    steps = []

    # --- Sorting Orchestrator ---
    try:
        if algo_name == "bubble":
            steps = bubble_sort(arr)
        elif algo_name == "selection":
            steps = selection_sort(arr)
        elif algo_name == "insertion":
            steps = insertion_sort_visual(arr)
        elif algo_name == "merge":
            steps = merge_sort_visual(arr)
        elif algo_name == "quick":
            steps = quick_sort_visual(arr)
        elif algo_name == "heap":
            steps = heap_sort_visual(arr)
        elif algo_name == "counting":
            steps = counting_sort_visual(arr)
        elif algo_name == "radix":
            steps = radix_sort_visual(arr)
        elif algo_name == "bucket":
            steps = bucket_sort_visual(arr)
        else:
            raise HTTPException(status_code=400, detail=f"Sorting algorithm '{algo_name}' not supported.")
    
    except Exception as e:
        print(f"Sorting Error: {e}")
        raise HTTPException(status_code=500, detail="Internal Algorithm Failure")

    execution_time_ms = (time.perf_counter() - start_perf) * 1000

    # --- Telemetry Logging for Groq ---
    log_entry = SimulationLog(
        map_id=SORTING_ID, 
        results_data={
            "type": "sorting",
            "algorithm": algo_name,
            "data_size": len(arr),
            "steps_count": len(steps),
            "execution_time_ms": round(execution_time_ms, 3),
            "complexity_estimate": get_complexity_label(algo_name)
        }
    )
    session.add(log_entry)
    session.commit()
    session.refresh(log_entry)

    return {
        "log_id": log_entry.id,
        "algorithm": algo_name,
        "steps": steps, 
        "metrics": log_entry.results_data
    }

def get_complexity_label(algo):
    """Helper for the AI Judge to understand the theoretical limits."""
    complexities = {
        "bubble": "O(n²)", "selection": "O(n²)", "insertion": "O(n²)",
        "merge": "O(n log n)", "quick": "O(n log n)", "heap": "O(n log n)",
        "counting": "O(n+k)", "radix": "O(nk)", "bucket": "O(n+k)"
    }
    return complexities.get(algo, "Unknown")



# --- THE UNIFIED SIMULATION ENGINE ---


@app.post("/simulate/{algo_name}/{map_id}")
async def run_simulation(
    algo_name: str, 
    map_id: uuid.UUID, 
    session: Session = Depends(get_session)
):
    # 1. Fetch Map Data
    db_map = session.get(GridMap, map_id)
    if not db_map:
        raise HTTPException(status_code=404, detail="Map configuration not found")

    # 2. Extract Data
    config = db_map.config
    grid_size = tuple(config.get("grid_size", (25, 25)))
    start = tuple(config.get("start_node"))
    end = tuple(config.get("end_node"))
    walls = {tuple(w) for w in config.get("walls", [])}
    
    # Pre-format weights for Dijkstra
    raw_weights = config.get("weights", {})
    weights = {tuple(map(int, k.split(','))): v for k, v in raw_weights.items()}

    # 3. Initialize return variables to ensure they always exist
    res_path, res_visited = [], []
    start_perf = time.perf_counter()

    # 4. Execution Logic with explicit error catching per algorithm
    try:
        if algo_name == "astar":
            res_path, res_visited = a_star_search(grid_size, start, end, walls)
        elif algo_name == "bfs":
            res_path, res_visited = bfs_search(grid_size, start, end, walls)
        elif algo_name == "dfs":
            res_path, res_visited = dfs_search(grid_size, start, end, walls)
        elif algo_name == "dijkstra":
            res_path, res_visited = dijkstra_search(grid_size, start, end, walls, weights)
        elif algo_name == "greedy":
            res_path, res_visited = greedy_bfs_search(grid_size, start, end, walls)
        elif algo_name == "bidirectional":
            res_path, res_visited = bidirectional_search(grid_size, start, end, walls)
        elif algo_name == "jps":
            res_path, res_visited = jump_point_search(grid_size, start, end, walls)
        elif algo_name == "rrt":
            res_path, res_visited = rrt_search(grid_size, start, end, walls)
        elif algo_name == "iddfs":
            # IDDFS needs a depth limit; 50 might be too low for a 25x25 grid
            res_path, res_visited = iterative_deepening_search(grid_size, start, end, walls, max_depth=100)
        else:
            raise HTTPException(status_code=400, detail=f"Algo {algo_name} not implemented")

        # --- SAFE CONVERSION LAYER ---
        # We use a helper list comprehension that handles None types safely
        final_path = [list(p) for p in res_path] if res_path else []
        final_visited = [list(v) for v in res_visited] if res_visited else []

    except Exception as e:
        # This will print the EXACT line and file where it broke in your terminal
        print(f"CRITICAL ERROR in {algo_name}:")
        traceback.print_exc() 
        final_path, final_visited = [], []

    execution_time_ms = (time.perf_counter() - start_perf) * 1000

    # 5. Telemetry Logging
    log_entry = SimulationLog(
        map_id=db_map.id,
        results_data={
            "algorithm": algo_name,
            "nodes_explored": len(final_visited),
            "path_length": len(final_path),
            "execution_time_ms": round(execution_time_ms, 3),
            "path_found": len(final_path) > 0
        }
    )
    session.add(log_entry)
    session.commit()
    session.refresh(log_entry)

    return {
        "log_id": log_entry.id,
        "algorithm": algo_name,
        "path": final_path,
        "visited_order": final_visited,
        "metrics": log_entry.results_data
    }


class VerdictRequest(BaseModel):
    map_id: uuid.UUID
    log_ids: List[uuid.UUID]


@app.post("/analytics/verdict")
async def generate_verdict(request: VerdictRequest, session: Session = Depends(get_session)):
    # 1. Fetch the Map
    db_map = session.get(GridMap, request.map_id)
    
    # 2. Fetch ONLY the specific logs requested
    statement = select(SimulationLog).where(
        SimulationLog.id.in_(request.log_ids)
    )
    logs = session.exec(statement).all()
    
    if not logs:
        raise HTTPException(status_code=400, detail="No specific simulation logs found for these IDs.")

    # 3. Format only these specific results for Groq
    results_for_ai = [log.results_data for log in logs]

    # 4. Call Groq
    try:
        verdict_text = get_ai_verdict(db_map.name, results_for_ai)
        return {"verdict": verdict_text}
    except Exception as e:
        return {"error": str(e)}
    
