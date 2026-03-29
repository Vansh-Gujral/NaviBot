from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Tuple, Dict
from algorithms import a_star_search, bfs_search, dijkstra_search, greedy_bfs_search, dfs_search, iterative_deepening_search, bidirectional_search, jump_point_search, rrt_search
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:5500",
    "http://localhost:5500",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

class SimulationRequest(BaseModel):
    grid_size: Tuple[int, int]
    start_node: Tuple[int, int]
    end_node: Tuple[int, int]
    walls: List[Tuple[int, int]]

@app.post("/simulate/astar")
async def simulate_astar(data: SimulationRequest):
    path, visited = a_star_search(
        data.grid_size, 
        data.start_node, 
        data.end_node, 
        set(data.walls) 
    )
    
    return {
        "algorithm": "A*",
        "path": path,
        "visited_order": visited,
        "nodes_explored": len(visited),
        "path_found": len(path) > 0
    }

@app.post("/simulate/bfs")
async def simulate_bfs(data: SimulationRequest):
    path, visited = bfs_search(
        data.grid_size, 
        data.start_node, 
        data.end_node, 
        set(data.walls) 
    )
    
    return {
        "algorithm": "BFS",
        "path": path,
        "visited_order": visited,
        "nodes_explored": len(visited),
        "path_found": len(path) > 0
    }

class SimulationRequest(BaseModel):
    grid_size: Tuple[int, int]
    start_node: Tuple[int, int]
    end_node: Tuple[int, int]
    walls: List[Tuple[int, int]]
    weights: Dict[str, int] = {} 

@app.post("/simulate/dijkstra")
async def simulate_dijkstra(data: SimulationRequest):
    formatted_weights = {tuple(map(int, k.split(','))): v for k, v in data.weights.items()}
    
    path, visited = dijkstra_search(
        data.grid_size, 
        data.start_node, 
        data.end_node, 
        set(data.walls),
        formatted_weights
    )
    
    return {
        "algorithm": "Dijkstra",
        "path": path,
        "visited_order": visited,
        "nodes_explored": len(visited),
        "path_found": len(path) > 0
    }


@app.post("/simulate/dfs")
async def simulate_dfs(data: SimulationRequest):
    path, visited = dfs_search(data.grid_size, data.start_node, data.end_node, set(data.walls))
    return {
        "algorithm": "DFS",
        "path": path,
        "visited_order": visited,
        "nodes_explored": len(visited),
        "path_found": len(path) > 0
    }

@app.post("/simulate/greedy")
async def simulate_greedy(data: SimulationRequest):
    path, visited = greedy_bfs_search(data.grid_size, data.start_node, data.end_node, set(data.walls))
    return {
        "algorithm": "Greedy Best-First Search",
        "path": path,
        "visited_order": visited,
        "nodes_explored": len(visited),
        "path_found": len(path) > 0
    }


@app.post("/simulate/bidirectional")
async def simulate_bidirectional(data: SimulationRequest):
    path, visited = bidirectional_search(data.grid_size, data.start_node, data.end_node, set(data.walls))
    return {
        "algorithm": "Bidirectional Search",
        "path": path,
        "visited_order": visited,
        "nodes_explored": len(visited),
        "path_found": len(path) > 0
    }

@app.post("/simulate/iddfs")
async def simulate_iddfs(data: SimulationRequest):
    # IDDFS can be slow, so we limit max_depth for safety
    path, visited = iterative_deepening_search(data.grid_size, data.start_node, data.end_node, set(data.walls), max_depth=50)
    return {
        "algorithm": "Iterative Deepening DFS",
        "path": path,
        "visited_order": visited,
        "nodes_explored": len(visited),
        "path_found": len(path) > 0
    }

@app.post("/simulate/jps")
async def simulate_jps(data: SimulationRequest):
    path, visited = jump_point_search(data.grid_size, data.start_node, data.end_node, set(data.walls))
    return {
        "algorithm": "Jump Point Search",
        "path": path,
        "visited_order": visited,
        "nodes_explored": len(visited),
        "path_found": len(path) > 0
    }

@app.post("/simulate/rrt")
async def simulate_rrt(data: SimulationRequest):
    path, visited = rrt_search(data.grid_size, data.start_node, data.end_node, set(data.walls))
    return {
        "algorithm": "RRT (Motion Planning)",
        "path": path,
        "visited_order": visited,
        "nodes_explored": len(visited),
        "path_found": len(path) > 0
    }