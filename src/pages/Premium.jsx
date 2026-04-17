import { FaCrown, FaCheck, FaXmark, FaBell, FaChartLine, FaBolt, FaShieldHalved } from 'react-icons/fa6';

const Premium = () => {
  const features = [
    { label: 'Matchs disponibles', free: '3 par jour', premium: 'Illimité', icon: FaBolt },
    { label: 'Score de confiance', free: 'Basique', premium: 'Détaillé + %', icon: FaChartLine },
    { label: 'Explications', free: false, premium: true, icon: FaShieldHalved },
    { label: 'Ticket du jour automatique', free: false, premium: true, icon: FaCrown },
    { label: 'Notifications push', free: false, premium: true, icon: FaBell },
    { label: 'Simulateur de gains avancé', free: false, premium: true, icon: FaChartLine },
    { label: 'Historique complet', free: 'Limité', premium: 'Complet', icon: FaChartLine },
    { label: 'Support prioritaire', free: false, premium: true, icon: FaShieldHalved },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 pt-20 pb-28 md:pb-8 space-y-8">
      {/* Hero */}
      <div className="text-center py-8 md:py-16">
        <div className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center animate-pulse-glow"
          style={{ background: 'linear-gradient(135deg, var(--gold), #ffaa00)', boxShadow: '0 8px 32px rgba(255, 215, 0, 0.2)' }}>
          <FaCrown size={28} color="#003824" />
        </div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold mb-3">
          Passez au <span style={{ color: 'var(--gold)' }}>Premium</span>
        </h1>
        <p className="text-sm md:text-base max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
          Accédez à toutes les prédictions, les analyses détaillées et les outils avancés pour maximiser vos gains.
        </p>
      </div>

      {/* Comparison cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Free plan */}
        <div className="rounded-2xl p-6 md:p-8"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="mb-6">
            <h3 className="font-headline font-bold text-lg mb-1">Gratuit</h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Pour découvrir la plateforme</p>
          </div>
          <div className="mb-6">
            <span className="font-headline text-4xl font-bold">0</span>
            <span className="text-sm ml-1" style={{ color: 'var(--text-muted)' }}>FCFA/mois</span>
          </div>
          <div className="space-y-3 mb-8">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                {f.free === false ? (
                  <FaXmark size={14} style={{ color: 'var(--red)', opacity: 0.5 }} />
                ) : (
                  <FaCheck size={14} style={{ color: 'var(--green)' }} />
                )}
                <span style={{ color: f.free === false ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: f.free === false ? 'line-through' : 'none' }}>
                  {f.label}
                </span>
                {typeof f.free === 'string' && (
                  <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{ background: 'var(--bg-primary)', color: 'var(--text-muted)' }}>
                    {f.free}
                  </span>
                )}
              </div>
            ))}
          </div>
          <button className="w-full py-3 rounded-xl text-sm font-bold transition-all"
            style={{ background: 'var(--bg-primary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
            Plan actuel
          </button>
        </div>

        {/* Premium plan */}
        <div className="rounded-2xl p-6 md:p-8 relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.05), var(--bg-card), rgba(255, 215, 0, 0.02))',
            border: '1px solid rgba(255, 215, 0, 0.3)',
            boxShadow: '0 8px 32px rgba(255, 215, 0, 0.08)'
          }}>
          {/* Badge */}
          <div className="absolute top-4 right-4">
            <span className="badge-premium px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
              Populaire
            </span>
          </div>

          <div className="mb-6">
            <h3 className="font-headline font-bold text-lg mb-1" style={{ color: 'var(--gold)' }}>Premium</h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Pour les parieurs sérieux</p>
          </div>
          <div className="mb-6">
            <span className="font-headline text-4xl font-bold" style={{ color: 'var(--gold)' }}>5 000</span>
            <span className="text-sm ml-1" style={{ color: 'var(--text-muted)' }}>FCFA/mois</span>
          </div>
          <div className="space-y-3 mb-8">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <FaCheck size={14} style={{ color: 'var(--gold)' }} />
                <span>{f.label}</span>
                {typeof f.premium === 'string' && (
                  <span className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{ background: 'var(--gold-bg)', color: 'var(--gold)' }}>
                    {f.premium}
                  </span>
                )}
              </div>
            ))}
          </div>
          <button className="w-full py-3 rounded-xl text-sm font-bold transition-all hover:opacity-90 active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, var(--gold), #ffaa00)', color: '#1a1a2e' }}>
            <FaCrown className="inline mr-2" size={14} />
            S'abonner Premium
          </button>

          {/* Decorative */}
          <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, var(--gold), transparent)' }} />
        </div>
      </div>

      {/* Benefits section */}
      <section className="glass-card rounded-2xl p-6 md:p-10 text-center">
        <h3 className="font-headline font-bold text-xl mb-3">Pourquoi choisir Premium ?</h3>
        <p className="text-sm max-w-lg mx-auto mb-8" style={{ color: 'var(--text-secondary)' }}>
          Notre algorithme atteint entre 70% et 100% de précision. Avec Premium, vous accédez à l'ensemble de notre expertise
          pour prendre les meilleures décisions de paris.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl" style={{ background: 'var(--bg-primary)' }}>
            <div className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center"
              style={{ background: 'var(--green-bg)', color: 'var(--green)' }}>
              <FaChartLine size={18} />
            </div>
            <h4 className="font-bold text-sm mb-1">Analyses détaillées</h4>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Forme récente, H2H, stats défensives</p>
          </div>
          <div className="p-5 rounded-xl" style={{ background: 'var(--bg-primary)' }}>
            <div className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center"
              style={{ background: 'var(--gold-bg)', color: 'var(--gold)' }}>
              <FaCrown size={18} />
            </div>
            <h4 className="font-bold text-sm mb-1">Tickets automatiques</h4>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Combinés optimisés chaque jour</p>
          </div>
          <div className="p-5 rounded-xl" style={{ background: 'var(--bg-primary)' }}>
            <div className="w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center"
              style={{ background: 'var(--orange-bg)', color: 'var(--orange)' }}>
              <FaBell size={18} />
            </div>
            <h4 className="font-bold text-sm mb-1">Notifications</h4>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Alertes en temps réel sur vos matchs</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Premium;
