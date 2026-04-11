import React from 'react';

const Features = () => {
    return (
        <section className="adventure-section">
            <div className="cards-grid">
                <div className="dev-card">
                    <h3>For algorithms</h3>
                    <p>We help you map the data structures you need, track the efficiency you have, and close your conceptual gaps to thrive in GenAI interviews.</p>
                    <a href="#" className="btn-link">
                        Explore Documentation
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </a>
                </div>

                <div className="dev-card">
                    <h3>For platforms</h3>
                    <p>Integrate our powerful visualization engine directly into your enterprise education platform to train your engineering teams rapidly.</p>
                    <a href="#" className="btn-link">
                        Explore Enterprise Options
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </a>
                </div>
            </div>
        </section>
    );
};

export default Features;
