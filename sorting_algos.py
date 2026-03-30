import math

def bubble_sort(arr):
    n = len(arr)
    steps = []
    temp_arr = list(arr)
    for i in range(n):
        for j in range(0, n - i - 1):
            if temp_arr[j] > temp_arr[j + 1]:
                temp_arr[j], temp_arr[j + 1] = temp_arr[j + 1], temp_arr[j]
                # We save: current state, which indices are being compared
                steps.append({
                    "array": list(temp_arr), 
                    "highlights": [j, j + 1],
                    "status": "comparing"
                })
    return steps

def selection_sort(arr):
    n = len(arr)
    steps = []
    temp_arr = list(arr)
    for i in range(n):
        min_idx = i
        for j in range(i + 1, n):
            steps.append({"array": list(temp_arr), "highlights": [min_idx, j], "status": "searching"})
            if temp_arr[j] < temp_arr[min_idx]:
                min_idx = j
        temp_arr[i], temp_arr[min_idx] = temp_arr[min_idx], temp_arr[i]
        steps.append({"array": list(temp_arr), "highlights": [i, min_idx], "status": "swapping"})
    return steps

def insertion_sort_visual(arr):
    """
    O(n^2) - Incremental sorting by shifting elements into a sorted prefix.
    """
    steps = []
    temp_arr = list(arr)
    for i in range(1, len(temp_arr)):
        key = temp_arr[i]
        j = i - 1
        steps.append({"array": list(temp_arr), "highlights": [i], "status": "Picking key"})
        
        while j >= 0 and temp_arr[j] > key:
            temp_arr[j + 1] = temp_arr[j]
            steps.append({"array": list(temp_arr), "highlights": [j, j + 1], "status": "Shifting"})
            j -= 1
            
        temp_arr[j + 1] = key
        steps.append({"array": list(temp_arr), "highlights": [j + 1], "status": f"Inserted {key}"})
    return steps

def quick_sort_visual(arr):
    steps = []
    temp_arr = list(arr)

    def partition(low, high):
        pivot = temp_arr[high]
        i = low - 1
        for j in range(low, high):
            steps.append({"array": list(temp_arr), "highlights": [j, high], "status": "comparing_to_pivot"})
            if temp_arr[j] < pivot:
                i += 1
                temp_arr[i], temp_arr[j] = temp_arr[j], temp_arr[i]
                steps.append({"array": list(temp_arr), "highlights": [i, j], "status": "swapping"})
        temp_arr[i + 1], temp_arr[high] = temp_arr[high], temp_arr[i + 1]
        steps.append({"array": list(temp_arr), "highlights": [i + 1, high], "status": "pivot_placed"})
        return i + 1

    def quick_sort(low, high):
        if low < high:
            pi = partition(low, high)
            quick_sort(low, pi - 1)
            quick_sort(pi + 1, high)

    quick_sort(0, len(temp_arr) - 1)
    return steps


def heap_sort_visual(arr):
    """
    O(n log n) - In-place comparison sort using a binary heap data structure.
    """
    steps = []
    temp_arr = list(arr)
    n = len(temp_arr)

    def heapify(n, i):
        largest = i
        l, r = 2 * i + 1, 2 * i + 2

        if l < n:
            steps.append({"array": list(temp_arr), "highlights": [largest, l], "status": "Heap Comparison"})
            if temp_arr[l] > temp_arr[largest]: largest = l

        if r < n:
            steps.append({"array": list(temp_arr), "highlights": [largest, r], "status": "Heap Comparison"})
            if temp_arr[r] > temp_arr[largest]: largest = r

        if largest != i:
            temp_arr[i], temp_arr[largest] = temp_arr[largest], temp_arr[i]
            steps.append({"array": list(temp_arr), "highlights": [i, largest], "status": "Heap Swap"})
            heapify(n, largest)

    for i in range(n // 2 - 1, -1, -1):
        heapify(n, i)

    for i in range(n - 1, 0, -1):
        temp_arr[i], temp_arr[0] = temp_arr[0], temp_arr[i]
        steps.append({"array": list(temp_arr), "highlights": [0, i], "status": "Extracting Max"})
        heapify(i, 0)
    return steps


def merge_sort_visual(arr):
    """
    O(n log n) - Divide and conquer. Stable but uses O(n) extra space.
    """
    steps = []
    temp_arr = list(arr)

    def merge(start, mid, end):
        left = temp_arr[start:mid + 1]
        right = temp_arr[mid + 1:end + 1]
        i = j = 0
        k = start

        while i < len(left) and j < len(right):
            steps.append({"array": list(temp_arr), "highlights": [start + i, mid + 1 + j], "status": "Comparing sub-arrays"})
            if left[i] <= right[j]:
                temp_arr[k] = left[i]
                i += 1
            else:
                temp_arr[k] = right[j]
                j += 1
            k += 1
            steps.append({"array": list(temp_arr), "highlights": [k - 1], "status": "Merging"})

        while i < len(left):
            temp_arr[k] = left[i]
            steps.append({"array": list(temp_arr), "highlights": [k], "status": "Cleaning up left"})
            i += 1
            k += 1

        while j < len(right):
            temp_arr[k] = right[j]
            steps.append({"array": list(temp_arr), "highlights": [k], "status": "Cleaning up right"})
            j += 1
            k += 1

    def sort_recursive(l, r):
        if l < r:
            m = (l + r) // 2
            sort_recursive(l, m)
            sort_recursive(m + 1, r)
            merge(l, m, r)

    sort_recursive(0, len(temp_arr) - 1)
    return steps

def counting_sort_visual(arr):
    steps = []
    if not arr: return []
    max_val = max(arr)
    count = [0] * (max_val + 1)
    output = [0] * len(arr)
    temp_arr = list(arr)

    for x in temp_arr:
        count[x] += 1
        # In a real visualizer, we'd show the 'count' array growing here
        
    idx = 0
    for val, freq in enumerate(count):
        for _ in range(freq):
            temp_arr[idx] = val
            steps.append({"array": list(temp_arr), "highlights": [idx], "status": "reconstructing"})
            idx += 1
    return steps

def radix_sort_visual(arr):
    """
    O(nk) - Non-comparison sort that processes digits from LSD to MSD.
    """
    steps = []
    if not arr: return []
    temp_arr = list(arr)
    max_val = max(temp_arr)
    exp = 1

    while max_val // exp > 0:
        buckets = [[] for _ in range(10)]
        for val in temp_arr:
            digit = (val // exp) % 10
            buckets[digit].append(val)
        
        idx = 0
        for b in range(10):
            for val in buckets[b]:
                temp_arr[idx] = val
                steps.append({"array": list(temp_arr), "highlights": [idx], "status": f"Digit Sort (Exp {exp})"})
                idx += 1
        exp *= 10
    return steps

def bucket_sort_visual(arr):
    """
    O(n + k) - Distribution sort that partitions elements into discrete buckets.
    """
    steps = []
    if not arr: return []
    temp_arr = list(arr)
    n = len(temp_arr)
    max_val = max(temp_arr)
    
    buckets = [[] for _ in range(n)]
    for x in temp_arr:
        # Normalize values to bucket indices
        index = int((x / (max_val + 1)) * n)
        buckets[index].append(x)
    
    idx = 0
    for i in range(n):
        buckets[i].sort() # Using Timsort for individual bucket sorting
        for val in buckets[i]:
            temp_arr[idx] = val
            steps.append({"array": list(temp_arr), "highlights": [idx], "status": f"Merging Bucket {i}"})
            idx += 1
    return steps