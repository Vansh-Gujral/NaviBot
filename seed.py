from sqlmodel import Session, select
from models import GridMap
from database import engine
import math

def generate_circle_walls(center, radius, gap_angle=0):
    walls = []
    # Calculate points on a circle using trigonometry
    for degree in range(0, 360, 5):
        if gap_angle <= degree <= gap_angle + 30: continue # Leave a door
        rad = math.radians(degree)
        x = int(center[0] + radius * math.cos(rad))
        y = int(center[1] + radius * math.sin(rad))
        walls.append([x, y])
    return walls

def seed_maps():
    built_in_maps = [
        # 1. THE SPIRAL (Classic A* vs BFS)
        GridMap(name="The Spiral Abyss", is_builtin=True, config={
            "grid_size": [25, 25], "start_node": [0, 0], "end_node": [12, 12],
            "walls": [[i, 5] for i in range(20)] + [[19, i] for i in range(5, 20)] + 
                     [[i, 19] for i in range(5, 20)] + [[5, i] for i in range(10, 20)],
            "weights": {}
        }),

        # 2. THE MUDDY CROSSING (Dijkstra's time to shine)
        GridMap(name="The Muddy Crossing", is_builtin=True, config={
            "grid_size": [25, 25], "start_node": [2, 12], "end_node": [22, 12],
            "walls": [[12, i] for i in range(5, 20) if i != 12],
            "weights": {f"{12},{12}": 15, f"{11},{12}": 10, f"{13},{12}": 10}
        }),

        # 3. THE TREE STRUCTURE (Fractal/Branching Test)
        GridMap(name="The Binary Orchard", is_builtin=True, config={
            "grid_size": [25, 25], "start_node": [12, 24], "end_node": [2, 2],
            "walls": [[12, i] for i in range(10, 25)] + # Trunk
                     [[i, 10] for i in range(5, 20)] + # Main Branch
                     [[5, i] for i in range(5, 10)] + [[20, i] for i in range(5, 10)], # Sub-branches
            "weights": {}
        }),

        # 4. CONCENTRIC CIRCLES (Tests escape logic)
        GridMap(name="The Orbitals", is_builtin=True, config={
            "grid_size": [25, 25], "start_node": [12, 12], "end_node": [24, 24],
            "walls": generate_circle_walls([12, 12], 5, 45) + generate_circle_walls([12, 12], 10, 225),
            "weights": {}
        }),

        # 5. THE ZIG-ZAG (Forces path deviation)
        GridMap(name="Snake Run", is_builtin=True, config={
            "grid_size": [25, 25], "start_node": [2, 2], "end_node": [22, 22],
            "walls": [[i, 6] for i in range(0, 20)] + [[i, 12] for i in range(5, 25)] + [[i, 18] for i in range(0, 20)],
            "weights": {}
        }),

        # 6. THE CHECKERBOARD (Sparse obstacles for RRT/JPS)
        GridMap(name="Pixel Field", is_builtin=True, config={
            "grid_size": [25, 25], "start_node": [0, 0], "end_node": [24, 24],
            "walls": [[x, y] for x in range(5, 20, 3) for y in range(5, 20, 3)],
            "weights": {}
        }),

        # 7. THE BOTTLE NECK (Crowd simulation style)
        GridMap(name="The Hourglass", is_builtin=True, config={
            "grid_size": [25, 25], "start_node": [12, 2], "end_node": [12, 22],
            "walls": [[i, 12] for i in range(0, 25) if i not in [11, 12, 13]],
            "weights": {}
        }),

        # 8. THE RANDOM FOREST (High complexity for DFS)
        GridMap(name="Neural Thicket", is_builtin=True, config={
            "grid_size": [25, 25], "start_node": [2, 2], "end_node": [22, 22],
            "walls": [[5, 5], [6, 7], [8, 2], [10, 15], [12, 12], [15, 18], [18, 5], [20, 10], [4, 15], [15, 4]],
            "weights": {}
        }),

        # 9. DOUBLE PATH (One short+muddy, one long+clear)
        GridMap(name="The Trade-off", is_builtin=True, config={
            "grid_size": [25, 25], "start_node": [2, 12], "end_node": [22, 12],
            "walls": [[i, 10] for i in range(5, 20)] + [[i, 14] for i in range(5, 20)],
            "weights": {f"{i},12": 20 for i in range(10, 15)} # Heavy mud in middle path
        }),

        # 10. THE LABYRINTH (Traditional Maze)
        GridMap(name="Daedalus' Workshop", is_builtin=True, config={
            "grid_size": [25, 25], "start_node": [1, 1], "end_node": [23, 23],
            "walls": [[3, i] for i in range(0, 20)] + [[i, 21] for i in range(3, 25)] + 
                     [[21, i] for i in range(5, 21)] + [[7, i] for i in range(5, 21)],
            "weights": {}
        })
    ]

    with Session(engine) as session:
        for m in built_in_maps:
            existing = session.exec(select(GridMap).where(GridMap.name == m.name)).first()
            if not existing:
                session.add(m)
                print(f"✅ Seeded: {m.name}")
        session.commit()

if __name__ == "__main__":
    seed_maps()