import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'HOME', icon: 'home' },
  { path: '/matches', label: 'MATCHES', icon: 'sports_soccer' },
  { path: '/cart', label: 'CART', icon: 'shopping_cart' },
  { path: '/historique', label: 'HISTORY', icon: 'history' },
];

const BottomNav = () => {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 z-50 w-full rounded-t-[24px] border-t border-white/8 bg-[#08111f]/88 backdrop-blur-xl shadow-[0px_-24px_48px_rgba(0,0,0,0.4)] md:hidden">
      <div className="mx-auto flex h-20 w-full max-w-md items-center justify-around px-4">
        {navItems.map((item) => {
          const active = location.pathname === item.path || (item.path === '/matches' && location.pathname.startsWith('/matches/'));

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center pt-2 text-[10px] font-bold tracking-[0.08em] duration-200 ${
                active
                  ? 'border-t-2 border-[#10B981] text-[#10B981]'
                  : 'text-[#64748B] transition-colors hover:text-[#10B981]'
              }`}
            >
              <span
                className="material-symbols-outlined mb-1"
                style={active ? { fontVariationSettings: "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24" } : undefined}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
