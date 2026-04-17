import { useState } from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import SearchModal from './components/SearchModal';
import Home from './pages/Home';
import History from './pages/History';
import Matches from './pages/Matches';
import MatchDetails from './pages/MatchDetails';
import Admin from './pages/Admin';

const Shell = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const isAdminPage = location.pathname === '/admin';

  return (
    <div className="min-h-screen bg-[#0b1326]">
      <Header onSearchOpen={() => setSearchOpen(true)} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/matches" element={<Matches />} />
        <Route path="/matches/:matchId" element={<MatchDetails />} />
        <Route path="/historique" element={<History />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/premium" element={<Navigate to="/" replace />} />
      </Routes>
      {!isAdminPage ? <BottomNav /> : null}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Shell />
      </Router>
    </AuthProvider>
  );
}

export default App;
