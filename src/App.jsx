import { Suspense, lazy, useState } from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import SearchModal from './components/SearchModal';
const Home = lazy(() => import('./pages/Home'));
const History = lazy(() => import('./pages/History'));
const Matches = lazy(() => import('./pages/Matches'));
const MatchDetails = lazy(() => import('./pages/MatchDetails'));
const Admin = lazy(() => import('./pages/Admin'));
const Cart = lazy(() => import('./pages/Cart'));

const Shell = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const isAdminPage = location.pathname === '/admin';

  return (
    <div className="min-h-screen bg-[#0b1326]">
      <Header onSearchOpen={() => setSearchOpen(true)} />
      <Suspense fallback={<div className="mx-auto max-w-5xl px-4 pt-28 text-sm text-[#cbd5e1]">Chargement...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/matches/:matchId" element={<MatchDetails />} />
          <Route path="/historique" element={<History />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/premium" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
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
