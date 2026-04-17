import { Link, useLocation } from 'react-router-dom';

const Header = ({ onSearchOpen }) => {
  const location = useLocation();
  const isAdminPage = location.pathname === '/admin';

  return (
    <header className="fixed top-0 z-50 w-full bg-[#0b1326]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-4 md:px-6">
        <Link
          to={isAdminPage ? '/' : '/admin'}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/8 bg-white/5 text-[#10B981] transition hover:bg-white/10"
          aria-label={isAdminPage ? 'Retour à l’accueil' : 'Accès administrateur'}
        >
          <span className="material-symbols-outlined">{isAdminPage ? 'arrow_back' : 'shield'}</span>
        </Link>

        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#7dd3a7]">Football Analytics</p>
          <h1 className="font-headline text-sm font-bold uppercase tracking-[0.22em] text-white">ARCHITECT</h1>
        </div>

        <button
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/8 bg-white/5 text-[#10B981] transition hover:bg-white/10"
          aria-label="Recherche"
          onClick={onSearchOpen}
        >
          <span className="material-symbols-outlined">search</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
