import React from 'react';
import { Link } from 'react-router-dom';
import './Algorithms.css';

const sortingAlgorithms = [
    { slug: "bubble", title: "Bubble Sort", desc: "Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order." },
    { slug: "selection", title: "Selection Sort", desc: "Divides the input list into a sorted and an unsorted sublist, repeatedly selecting the minimum element to move over." },
    { slug: "insertion", title: "Insertion Sort", desc: "Builds the final sorted array one item at a time. Efficient for small data sets or nearly sorted arrays." },
    { slug: "merge", title: "Merge Sort", desc: "An extremely efficient, stable, divide-and-conquer algorithm that divides a list into halves, sorts them, and merges them back." },
    { slug: "quick", title: "Quick Sort", desc: "A highly efficient divide-and-conquer algorithm that selects a 'pivot' element and partitions the other elements around it." },
    { slug: "heap", title: "Heap Sort", desc: "An in-place comparison sort using a binary heap data structure. Excellent worst-case time complexity." },
    { slug: "counting", title: "Counting Sort", desc: "An integer sorting algorithm that operates by counting the number of objects that possess distinct key values." },
    { slug: "radix", title: "Radix Sort", desc: "A fast, non-comparative integer sorting algorithm that sorts data with integer keys by grouping keys by individual digits." },
    { slug: "bucket", title: "Bucket Sort", desc: "A distribution sort that partitions elements into discrete buckets, then sorts those buckets individually." }
];

const Sortinghome = () => {
    return (
        <div className="algorithms-page">
            <div className="hero-grid-bg"></div>

            <div className="algorithms-header">
                <h1>Sorting Algorithms</h1>
                <p>
                    Explore our interactive library of sorting algorithms. Watch how different
                    strategies handle data structuring in real-time.
                </p>
            </div>

            <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
                <div className="algorithms-grid">
                    {sortingAlgorithms.map((algo, index) => (
                        <Link to={`/visualize-sorting/${algo.slug}`} className="algo-card" key={index}>
                            <div className="algo-icon">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="12" y1="20" x2="12" y2="10"></line>
                                    <line x1="18" y1="20" x2="18" y2="4"></line>
                                    <line x1="6" y1="20" x2="6" y2="16"></line>
                                </svg>
                            </div>
                            <h3>{algo.title}</h3>
                            <p>{algo.desc}</p>
                            <div className="algo-arrow">Explore visually →</div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Sortinghome;