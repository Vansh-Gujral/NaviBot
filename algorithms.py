import heapq
import random
import math
from collections import deque


def get_heuristic(pos1, pos2):
    return abs(pos1[0] - pos2[0]) + abs(pos1[1] - pos2[1])

# BFS Algorithm
def bfs_search(grid_size, start, end, walls):
    rows, cols = grid_size
    queue = deque([start])
    visited_order = []
    came_from = {start: None} # start points to None
    
    while queue:
        current = queue.popleft()
        # Add to visited_order BEFORE the end check so the end node is visible
        if current not in visited_order:
            visited_order.append(current)
            
        if current == end:
            return reconstruct_path(came_from, current), visited_order
        
        for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            neighbor = (current[0] + dx, current[1] + dy)
            if (0 <= neighbor[0] < rows and 0 <= neighbor[1] < cols 
                and neighbor not in walls and neighbor not in came_from):
                came_from[neighbor] = current
                queue.append(neighbor)
                
    return [], visited_order


# Dijkstra's Algorithm (A* with zero heuristic)
def dijkstra_search(grid_size, start, end, walls, weights=None):
    rows, cols = grid_size
    pq = [(0, start)]
    
    visited_order = []
    came_from = {start: None}
    cost_so_far = {start: 0}
    if weights is None:
        weights = {}

    while pq:
        current_cost, current = heapq.heappop(pq)

        if current == end:
            return reconstruct_path(came_from, current), visited_order

        if current in visited_order:
            continue
            
        visited_order.append(current)

        for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            neighbor = (current[0] + dx, current[1] + dy)
            
            if (0 <= neighbor[0] < rows and 0 <= neighbor[1] < cols 
                and neighbor not in walls):
                
                # Default weight is 1, otherwise use the specific terrain weight
                new_cost = cost_so_far[current] + weights.get(neighbor, 1)
                
                if neighbor not in cost_so_far or new_cost < cost_so_far[neighbor]:
                    cost_so_far[neighbor] = new_cost
                    came_from[neighbor] = current
                    heapq.heappush(pq, (new_cost, neighbor))
                    
    return [], visited_order

# A* Search Algorithm
def a_star_search(grid_size, start, end, walls):
    rows, cols = grid_size
    open_set = []
    heapq.heappush(open_set, (0, start))
    
    came_from = {start: None}
    g_score = {start: 0}
    f_score = {start: get_heuristic(start, end)}
    
    visited_order = []  
    
    while open_set:
        current = heapq.heappop(open_set)[1]
        
        if current == end:
            return reconstruct_path(came_from, current), visited_order

        visited_order.append(current)

        for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]: 
            neighbor = (current[0] + dx, current[1] + dy)
            
            if (0 <= neighbor[0] < rows and 0 <= neighbor[1] < cols 
                and neighbor not in walls):
                
                tentative_g_score = g_score[current] + 1
                
                if tentative_g_score < g_score.get(neighbor, float('inf')):
                    came_from[neighbor] = current
                    g_score[neighbor] = tentative_g_score
                    f_score[neighbor] = tentative_g_score + get_heuristic(neighbor, end)
                    if neighbor not in [i[1] for i in open_set]:
                        heapq.heappush(open_set, (f_score[neighbor], neighbor))
                        
    return [], visited_order 


#  DFS
def dfs_search(grid_size, start, end, walls):
    rows, cols = grid_size
    stack = [start]
    visited_order = []
    came_from = {start: None}
    visited_set = {start}

    while stack:
        current = stack.pop() 
        
        if current == end:
            return reconstruct_path(came_from, current), visited_order

        if current not in visited_order:
            visited_order.append(current)

        for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            neighbor = (current[0] + dx, current[1] + dy)
            
            if (0 <= neighbor[0] < rows and 0 <= neighbor[1] < cols 
                and neighbor not in walls and neighbor not in visited_set):
                
                visited_set.add(neighbor)
                came_from[neighbor] = current
                stack.append(neighbor)
                
    return [], visited_order

# Greedy Best-First Search 
def greedy_bfs_search(grid_size, start, end, walls):
    rows, cols = grid_size
    pq = [(get_heuristic(start, end), start)]
    
    visited_order = []
    came_from = {start: None}
    visited_set = {start}

    while pq:
        _, current = heapq.heappop(pq)
        
        if current == end:
            return reconstruct_path(came_from, current), visited_order
            
        visited_order.append(current)

        for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            neighbor = (current[0] + dx, current[1] + dy)
            
            if (0 <= neighbor[0] < rows and 0 <= neighbor[1] < cols 
                and neighbor not in walls and neighbor not in visited_set):
                
                visited_set.add(neighbor)
                came_from[neighbor] = current
                h_score = get_heuristic(neighbor, end)
                heapq.heappush(pq, (h_score, neighbor))
                
    return [], visited_order


from collections import deque

# Bidirectional Search
def bidirectional_search(grid_size, start, end, walls):
    rows, cols = grid_size
    # Two frontiers
    f_queue = deque([start])
    b_queue = deque([end])
    
    # Two visited sets/parent trackers
    f_came_from = {start: None}
    b_came_from = {end: None}
    
    visited_order = []

    while f_queue and b_queue:
        # Step from Forward
        f_current = f_queue.popleft()
        visited_order.append(f_current)
        
        for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            neighbor = (f_current[0] + dx, f_current[1] + dy)
            if (0 <= neighbor[0] < rows and 0 <= neighbor[1] < cols 
                and neighbor not in walls and neighbor not in f_came_from):
                
                f_came_from[neighbor] = f_current
                f_queue.append(neighbor)
                
                # Check for intersection
                if neighbor in b_came_from:
                    return reconstruct_bidirectional_path(f_came_from, b_came_from, neighbor), visited_order

        # Step from Backward
        b_current = b_queue.popleft()
        visited_order.append(b_current)
        
        for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            neighbor = (b_current[0] + dx, b_current[1] + dy)
            if (0 <= neighbor[0] < rows and 0 <= neighbor[1] < cols 
                and neighbor not in walls and neighbor not in b_came_from):
                
                b_came_from[neighbor] = b_current
                b_queue.append(neighbor)
                
                # Check for intersection
                if neighbor in f_came_from:
                    return reconstruct_bidirectional_path(f_came_from, b_came_from, neighbor), visited_order

    return [], visited_order

def reconstruct_bidirectional_path(f_parents, b_parents, meeting_node):
    
    path_f = []
    curr = meeting_node
    while curr is not None:
        path_f.append(curr)
        curr = f_parents[curr]
    path_f = path_f[::-1]
    
    path_b = []
    curr = b_parents[meeting_node] 
    while curr is not None:
        path_b.append(curr)
        curr = b_parents[curr]
        
    return path_f + path_b

#  Iterative Deepening DFS (IDDFS) 
def iterative_deepening_search(grid_size, start, end, walls, max_depth=100):
    visited_order = []
    
    for depth in range(max_depth):
        path, explored = depth_limited_search(start, end, walls, depth, grid_size)
        visited_order.extend(explored)
        if path:
            return path, visited_order
            
    return [], visited_order

def depth_limited_search(start, end, walls, limit, grid_size):
    rows, cols = grid_size
    stack = [(start, 0, [start])]
    visited_in_this_pass = []
    
    while stack:
        current, depth, path = stack.pop()
        visited_in_this_pass.append(current)
        
        if current == end:
            return path, visited_in_this_pass
            
        if depth < limit:
            for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
                neighbor = (current[0] + dx, current[1] + dy)
                if (0 <= neighbor[0] < rows and 0 <= neighbor[1] < cols 
                    and neighbor not in walls and neighbor not in path):
                    stack.append((neighbor, depth + 1, path + [neighbor]))
                    
    return None, visited_in_this_pass

#  Jump Point Search (JPS) 
def jump_point_search(grid_size, start, end, walls):
    rows, cols = grid_size
    open_set = [(0, start)]
    came_from = {start: None}
    g_score = {start: 0}
    visited_order = []

    while open_set:
        _, current = heapq.heappop(open_set)
        if current == end:
            return reconstruct_path(came_from, current), visited_order
        
        visited_order.append(current)

        for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)]:
            jump_point = _jump(current, dx, dy, start, end, walls, grid_size)
            
            if jump_point and jump_point not in g_score:
                dist = math.sqrt((current[0]-jump_point[0])**2 + (current[1]-jump_point[1])**2)
                tentative_g = g_score[current] + dist
                
                if tentative_g < g_score.get(jump_point, float('inf')):
                    came_from[jump_point] = current
                    g_score[jump_point] = tentative_g
                    f = tentative_g + get_heuristic(jump_point, end)
                    heapq.heappush(open_set, (f, jump_point))
                    
    return [], visited_order

def _jump(current, dx, dy, start, end, walls, grid_size):
    nx, ny = current[0] + dx, current[1] + dy
    if not (0 <= nx < grid_size[0] and 0 <= ny < grid_size[1]) or (nx, ny) in walls:
        return None
    
    if (nx, ny) == end:
        return (nx, ny)
    
    if dx != 0 and dy != 0: # Diagonal
        if (_jump((nx, ny), dx, 0, start, end, walls, grid_size) or 
            _jump((nx, ny), 0, dy, start, end, walls, grid_size)):
            return (nx, ny)
    else: 
        if dx != 0:
            if ((0 <= ny+1 < grid_size[1] and (nx, ny+1) not in walls and (nx-dx, ny+1) in walls) or
                (0 <= ny-1 < grid_size[1] and (nx, ny-1) not in walls and (nx-dx, ny-1) in walls)):
                return (nx, ny)
        else:
            if ((0 <= nx+1 < grid_size[0] and (nx+1, ny) not in walls and (nx+1, ny-dy) in walls) or
                (0 <= nx-1 < grid_size[0] and (nx-1, ny) not in walls and (nx-1, ny-dy) in walls)):
                return (nx, ny)

    return _jump((nx, ny), dx, dy, start, end, walls, grid_size)

# Rapidly-exploring Random Tree (RRT) 
def rrt_search(grid_size, start, end, walls, max_iter=500, step_size=2):

    nodes = {start: None}
    visited_order = [start]
    
    for _ in range(max_iter):
        if random.random() < 0.1: # 10% bias toward goal
            q_rand = end
        else:
            q_rand = (random.randint(0, grid_size[0]-1), random.randint(0, grid_size[1]-1))
        
        q_near = min(nodes.keys(), key=lambda n: math.sqrt((n[0]-q_rand[0])**2 + (n[1]-q_rand[1])**2))
        
        dist = math.sqrt((q_rand[0]-q_near[0])**2 + (q_rand[1]-q_near[1])**2)
        if dist == 0: continue
        
        move_x = int(q_near[0] + (q_rand[0]-q_near[0]) / dist * step_size)
        move_y = int(q_near[1] + (q_rand[1]-q_near[1]) / dist * step_size)
        q_new = (move_x, move_y)
        
        if (0 <= q_new[0] < grid_size[0] and 0 <= q_new[1] < grid_size[1] 
            and q_new not in walls and q_new not in nodes):
            nodes[q_new] = q_near
            visited_order.append(q_new)
            
            if math.sqrt((q_new[0]-end[0])**2 + (q_new[1]-end[1])**2) < step_size:
                nodes[end] = q_new
                visited_order.append(end)
                return reconstruct_path(nodes, end), visited_order
                
    return [], visited_order


def reconstruct_path(came_from, current):
    total_path = []
    while current is not None:
        total_path.append(current)
        current = came_from.get(current) 
    return total_path[::-1]