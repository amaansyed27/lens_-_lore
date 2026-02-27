import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import TripWorkspace from './pages/TripWorkspace';

export default function App() {
  return (
    <Router>
      <div className="h-screen flex flex-col overflow-hidden bg-paper">
        <Header />
        <div className="flex-1 min-h-0 overflow-hidden">
          <Routes>
            <Route path="/" element={<div className="h-full overflow-y-auto"><Home /></div>} />
            <Route path="/trip/:id" element={<TripWorkspace />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}
