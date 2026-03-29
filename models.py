from sqlmodel import SQLModel, Field, JSON
from typing import Optional, List
import uuid

class GridMap(SQLModel, table=True):
    id: Optional[uuid.UUID] = Field(default_factory=uuid.uuid4, primary_key=True)
    name: str
    grid_size: List[int] = Field(sa_type=JSON) 
    start_node: List[int] = Field(sa_type=JSON)
    end_node: List[int] = Field(sa_type=JSON)
    walls: List[List[int]] = Field(sa_type=JSON)
    weights: dict = Field(default={}, sa_type=JSON)