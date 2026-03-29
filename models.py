from sqlmodel import SQLModel, Field, JSON
from typing import Optional, List, Dict
from datetime import datetime
import uuid

# 1. USER TABLE
class User(SQLModel, table=True):
    id: Optional[uuid.UUID] = Field(default_factory=uuid.uuid4, primary_key=True)
    username: str = Field(unique=True, index=True)
    email: str = Field(unique=True)
    password_hash: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# 2. GRID_MAPS TABLE (Combined Built-in & Custom)
class GridMap(SQLModel, table=True):
    id: Optional[uuid.UUID] = Field(default_factory=uuid.uuid4, primary_key=True)
    user_id: Optional[uuid.UUID] = Field(default_factory=None, foreign_key="user.id")
    name: str
    config: Dict = Field(default={}, sa_type=JSON) # Stores grid_size, start, end, walls
    is_builtin: bool = Field(default=False)
    thumbnail: Optional[str] = None # Base64 string or URL for the preview image
    created_at: datetime = Field(default_factory=datetime.utcnow)

# 3. SIMULATION_LOGS TABLE
class SimulationLog(SQLModel, table=True):
    id: Optional[uuid.UUID] = Field(default_factory=uuid.uuid4, primary_key=True)
    map_id: uuid.UUID = Field(foreign_key="gridmap.id")
    
    # We store the stats for ALL algorithms run in this session here
    # Example: {"astar": {"explored": 250, "time": 12ms}, "bfs": {...}}
    results_data: Dict = Field(default={}, sa_type=JSON) 
    
    # This will be populated by the Groq API later
    verdict: Optional[str] = None 
    timestamp: datetime = Field(default_factory=datetime.utcnow)