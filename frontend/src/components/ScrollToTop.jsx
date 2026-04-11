import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        // Instantly snaps the window back to the top-left corner
        window.scrollTo(0, 0);
    }, [pathname]);

    return null; // This component is invisible, it just runs logic!
};

export default ScrollToTop;