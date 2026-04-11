import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Algorithms from './pages/Algorithms';
import Visualizer from './pages/Visualizer';
import Maps from './pages/Maps';
import Sandbox from './pages/Sandbox';
import SortingHome from './pages/Sortinghome';
import SortingVisualizer from './pages/SortingVisualizer';


function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="app-container">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/solutions" element={<Algorithms />} />
          <Route path="/visualize/:algo" element={<Visualizer />} />
          <Route path="/maps" element={<Maps />} />
          <Route path="/sandbox" element={<Sandbox />} />
          <Route path="/sorting" element={<SortingHome />} />
          <Route path="/visualize-sorting/:algo" element={<SortingVisualizer />} />
        </Routes>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
