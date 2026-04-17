import { useState, useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import api from '../api/axios';
import { FaPlus, FaCheck, FaXmark, FaBan, FaChartLine } from 'react-icons/fa6';
import { FaEdit, FaSignOutAlt, FaSave, FaTrash } from 'react-icons/fa';

const AdminMatchForm = ({ match, onSave, onCancel }) => {
  const [form, setForm] = useState(match || {
    homeTeam: { name: '', code: '' },
    awayTeam: { name: '', code: '' },
    competition: { name: '', type: 'Autre' },
    matchDate: new Date().toISOString().split('T')[0],
    matchTime: '20:00',
    predictions: { safe: { label: '', confidence: 70 }, risky: { label: '', confidence: 30 }, notBet: false },
    explanation: '',
    odds: 1.5,
    isDailyTicket: false
  });

  const handleChange = (path, value) => {
    const keys = path.split('.');
    setForm(prev => {
      const updated = { ...prev };
      let ref = updated;
      for (let i = 0; i < keys.length - 1; i++) {
        ref[keys[i]] = { ...ref[keys[i]] };
        ref = ref[keys[i]];
      }
      ref[keys[keys.length - 1]] = value;
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (match?._id) {
        await api.put(`/matches/${match._id}`, form);
      } else {
        await api.post('/matches', form);
      }
      onSave();
    } catch (err) {
      alert('Erreur: ' + (err.response?.data?.message || err.message));
    }
  };

  const inputStyle = { background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border)' };

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 md:p-8 space-y-5 animate-fade-in">
      <h3 className="font-headline font-bold text-lg">{match?._id ? 'Modifier le match' : 'Nouveau match'}</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider mb-1 block" style={{ color: 'var(--text-muted)' }}>Équipe domicile</label>
          <input value={form.homeTeam.name} onChange={e => handleChange('homeTeam.name', e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-sm" style={inputStyle} placeholder="Real Madrid" required />
          <input value={form.homeTeam.code} onChange={e => handleChange('homeTeam.code', e.target.value)}
            className="w-full rounded-xl px-4 py-2 text-xs mt-2" style={inputStyle} placeholder="Code pays (ex: es)" />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider mb-1 block" style={{ color: 'var(--text-muted)' }}>Équipe extérieur</label>
          <input value={form.awayTeam.name} onChange={e => handleChange('awayTeam.name', e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-sm" style={inputStyle} placeholder="Man City" required />
          <input value={form.awayTeam.code} onChange={e => handleChange('awayTeam.code', e.target.value)}
            className="w-full rounded-xl px-4 py-2 text-xs mt-2" style={inputStyle} placeholder="Code pays (ex: gb-eng)" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider mb-1 block" style={{ color: 'var(--text-muted)' }}>Compétition</label>
          <input value={form.competition.name} onChange={e => handleChange('competition.name', e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-sm" style={inputStyle} placeholder="Champions League" />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider mb-1 block" style={{ color: 'var(--text-muted)' }}>Type</label>
          <select value={form.competition.type} onChange={e => handleChange('competition.type', e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-sm" style={inputStyle}>
            {['Champions League', 'Premier League', 'Liga', 'Ligue 1', 'Bundesliga', 'Serie A', 'MLS', 'Autre'].map(t =>
              <option key={t} value={t}>{t}</option>
            )}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider mb-1 block" style={{ color: 'var(--text-muted)' }}>Cote</label>
          <input type="number" step="0.01" value={form.odds} onChange={e => handleChange('odds', parseFloat(e.target.value))}
            className="w-full rounded-xl px-4 py-3 text-sm" style={inputStyle} />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider mb-1 block" style={{ color: 'var(--text-muted)' }}>Date</label>
          <input type="date" value={form.matchDate?.split?.('T')?.[0] || form.matchDate}
            onChange={e => handleChange('matchDate', e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-sm" style={inputStyle} />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider mb-1 block" style={{ color: 'var(--text-muted)' }}>Heure</label>
          <input type="time" value={form.matchTime} onChange={e => handleChange('matchTime', e.target.value)}
            className="w-full rounded-xl px-4 py-3 text-sm" style={inputStyle} />
        </div>
        <div className="flex items-end gap-2 col-span-2 md:col-span-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isDailyTicket}
              onChange={e => handleChange('isDailyTicket', e.target.checked)}
              className="rounded" />
            <span className="text-xs font-bold" style={{ color: 'var(--gold)' }}>Ticket du jour</span>
          </label>
        </div>
      </div>

      {/* Predictions */}
      <div className="p-4 rounded-xl" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>
        <h4 className="text-[10px] font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--green)' }}>Prédictions</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] mb-1 block" style={{ color: 'var(--text-muted)' }}>Option sûre</label>
            <input value={form.predictions.safe.label} onChange={e => handleChange('predictions.safe.label', e.target.value)}
              className="w-full rounded-xl px-4 py-2 text-sm mb-2" style={inputStyle} placeholder="Plus de 2.5 buts" />
            <div className="flex items-center gap-2">
              <input type="range" min="0" max="100" value={form.predictions.safe.confidence}
                onChange={e => handleChange('predictions.safe.confidence', parseInt(e.target.value))}
                className="flex-1" />
              <span className="text-sm font-headline font-bold w-12 text-right" style={{ color: 'var(--green)' }}>
                {form.predictions.safe.confidence}%
              </span>
            </div>
          </div>
          <div>
            <label className="text-[10px] mb-1 block" style={{ color: 'var(--text-muted)' }}>Option risquée</label>
            <input value={form.predictions.risky.label} onChange={e => handleChange('predictions.risky.label', e.target.value)}
              className="w-full rounded-xl px-4 py-2 text-sm mb-2" style={inputStyle} placeholder="Victoire domicile" />
            <div className="flex items-center gap-2">
              <input type="range" min="0" max="100" value={form.predictions.risky.confidence}
                onChange={e => handleChange('predictions.risky.confidence', parseInt(e.target.value))}
                className="flex-1" />
              <span className="text-sm font-headline font-bold w-12 text-right" style={{ color: 'var(--orange)' }}>
                {form.predictions.risky.confidence}%
              </span>
            </div>
          </div>
        </div>
        <label className="flex items-center gap-2 mt-3 cursor-pointer">
          <input type="checkbox" checked={form.predictions.notBet}
            onChange={e => handleChange('predictions.notBet', e.target.checked)} className="rounded" />
          <span className="text-xs" style={{ color: 'var(--grey)' }}>Ne pas parier</span>
        </label>
      </div>

      <div>
        <label className="text-[10px] font-bold uppercase tracking-wider mb-1 block" style={{ color: 'var(--text-muted)' }}>Explication</label>
        <textarea value={form.explanation} onChange={e => handleChange('explanation', e.target.value)}
          rows={3} className="w-full rounded-xl px-4 py-3 text-sm resize-none" style={inputStyle}
          placeholder="Forme récente, historique des confrontations..." />
      </div>

      <div className="flex gap-3">
        <button type="submit" className="btn-primary flex items-center gap-2 flex-1 justify-center">
          <FaSave size={14} /> {match?._id ? 'Modifier' : 'Ajouter'}
        </button>
        <button type="button" onClick={onCancel} className="btn-ghost flex-1">Annuler</button>
      </div>
    </form>
  );
};

const Admin = () => {
  const { admin, login, logout } = useAuth();
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [matches, setMatches] = useState([]);
  const [stats, setStats] = useState(null);
  const [editingMatch, setEditingMatch] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [settings, setSettings] = useState({ socialLinks: { telegram: '', tiktok: '' }, shareMessage: '' });

  async function fetchMatches() {
    try {
      const res = await api.get('/matches?limit=100');
      setMatches(res.data.matches);
    } catch (error) {
      console.error(error);
    }
  }

  async function fetchStats() {
    try {
      const res = await api.get('/stats/global');
      setStats(res.data);
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    if (!admin) return;

    const syncDashboard = async () => {
      await Promise.all([fetchMatches(), fetchStats()]);
      setSettings({
        socialLinks: admin.socialLinks || { telegram: '', tiktok: '' },
        shareMessage: admin.shareMessage || ''
      });
    };

    syncDashboard();
  }, [admin]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await login(loginForm.username, loginForm.password);
      setLoginError('');
    } catch {
      setLoginError('Identifiants invalides');
    }
  };

  const handleResult = async (matchId, status) => {
    const score = prompt('Score (ex: 2-1) :');
    try {
      await api.put(`/matches/${matchId}/result`, { status, score: score || '' });
      fetchMatches();
      fetchStats();
    } catch (err) { alert('Erreur: ' + err.message); }
  };

  const handleDelete = async (matchId) => {
    if (!confirm('Supprimer ce match ?')) return;
    try {
      await api.delete(`/matches/${matchId}`);
      fetchMatches();
    } catch (err) { alert('Erreur: ' + err.message); }
  };

  const handleSaveSettings = async () => {
    try {
      await api.put('/matches/admin/settings', settings);
      alert('Paramètres sauvegardés !');
    } catch (err) { alert('Erreur: ' + err.message); }
  };

  // Login screen
  if (!admin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm glass-card rounded-2xl p-8 animate-slide-up">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, var(--green), var(--green-dim))', color: '#003824' }}>
              <span className="font-headline font-bold text-xl">A</span>
            </div>
            <h2 className="font-headline font-bold text-xl">Administration</h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Connexion requise</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="text" placeholder="Nom d'utilisateur"
              value={loginForm.username} onChange={e => setLoginForm(prev => ({ ...prev, username: e.target.value }))}
              className="w-full rounded-xl px-4 py-3 text-sm"
              style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} />
            <input type="password" placeholder="Mot de passe"
              value={loginForm.password} onChange={e => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
              className="w-full rounded-xl px-4 py-3 text-sm"
              style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} />
            {loginError && <p className="text-xs font-bold" style={{ color: 'var(--red)' }}>{loginError}</p>}
            <button type="submit" className="btn-primary w-full">Se connecter</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 pt-20 pb-28 md:pb-8 space-y-6">
      {/* Admin header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline text-2xl md:text-3xl font-bold">Dashboard Admin</h1>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Bienvenue, {admin.username}</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => { setEditingMatch(null); setShowForm(true); }}
            className="btn-primary flex items-center gap-2 text-xs">
            <FaPlus size={12} /> Nouveau match
          </button>
          <button onClick={logout} className="btn-ghost flex items-center gap-2 text-xs">
            <FaSignOutAlt size={12} /> Déconnexion
          </button>
        </div>
      </div>

      {/* Stats overview */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="glass-card rounded-xl p-4 text-center">
            <span className="font-headline text-2xl font-bold" style={{ color: 'var(--green)' }}>{stats.successRate}%</span>
            <p className="text-[10px] font-bold uppercase mt-1" style={{ color: 'var(--text-muted)' }}>Réussite</p>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <span className="font-headline text-2xl font-bold">{stats.total}</span>
            <p className="text-[10px] font-bold uppercase mt-1" style={{ color: 'var(--text-muted)' }}>Total</p>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <span className="font-headline text-2xl font-bold" style={{ color: 'var(--green)' }}>{stats.won}</span>
            <p className="text-[10px] font-bold uppercase mt-1" style={{ color: 'var(--text-muted)' }}>Gagnés</p>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <span className="font-headline text-2xl font-bold" style={{ color: 'var(--red)' }}>{stats.lost}</span>
            <p className="text-[10px] font-bold uppercase mt-1" style={{ color: 'var(--text-muted)' }}>Perdus</p>
          </div>
          <div className="glass-card rounded-xl p-4 text-center">
            <span className="font-headline text-2xl font-bold" style={{ color: '#2196f3' }}>{stats.pending}</span>
            <p className="text-[10px] font-bold uppercase mt-1" style={{ color: 'var(--text-muted)' }}>En cours</p>
          </div>
        </div>
      )}

      {/* Match Form */}
      {showForm && (
        <AdminMatchForm
          match={editingMatch}
          onSave={() => { setShowForm(false); setEditingMatch(null); fetchMatches(); fetchStats(); }}
          onCancel={() => { setShowForm(false); setEditingMatch(null); }}
        />
      )}

      {/* Settings */}
      <section className="glass-card rounded-2xl p-5 md:p-8">
        <h3 className="font-headline font-bold text-sm uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
          Paramètres de partage
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-muted)' }}>Lien Telegram</label>
            <input value={settings.socialLinks.telegram}
              onChange={e => setSettings(prev => ({ ...prev, socialLinks: { ...prev.socialLinks, telegram: e.target.value } }))}
              className="w-full rounded-xl px-4 py-2.5 text-sm"
              style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              placeholder="https://t.me/..." />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-muted)' }}>Lien TikTok</label>
            <input value={settings.socialLinks.tiktok}
              onChange={e => setSettings(prev => ({ ...prev, socialLinks: { ...prev.socialLinks, tiktok: e.target.value } }))}
              className="w-full rounded-xl px-4 py-2.5 text-sm"
              style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              placeholder="https://tiktok.com/@..." />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-muted)' }}>Message de partage</label>
            <input value={settings.shareMessage}
              onChange={e => setSettings(prev => ({ ...prev, shareMessage: e.target.value }))}
              className="w-full rounded-xl px-4 py-2.5 text-sm"
              style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} />
          </div>
        </div>
        <button onClick={handleSaveSettings} className="btn-primary mt-4 text-xs flex items-center gap-2">
          <FaSave size={12} /> Sauvegarder
        </button>
      </section>

      {/* Matches Table */}
      <section className="glass-card rounded-2xl overflow-hidden">
        <div className="p-5 flex items-center justify-between">
          <h3 className="font-headline font-bold text-sm uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Gestion des matchs ({matches.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border)' }}>
                <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Match</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider hidden md:table-cell" style={{ color: 'var(--text-muted)' }}>Compétition</th>
                <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Prédiction</th>
                <th className="px-4 py-3 text-center text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Statut</th>
                <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {matches.map(match => (
                <tr key={match._id} className="transition-colors hover:bg-white/[0.02]"
                  style={{ borderBottom: '1px solid var(--border)' }}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{match.homeTeam.name}</div>
                    <div style={{ color: 'var(--text-muted)' }}>{match.awayTeam.name}</div>
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {new Date(match.matchDate).toLocaleDateString('fr-FR')} • {match.matchTime}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{match.competition?.name}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs" style={{ color: 'var(--green)' }}>{match.predictions?.safe?.label}</span>
                    <span className="text-[10px] ml-1" style={{ color: 'var(--text-muted)' }}>({match.predictions?.safe?.confidence}%)</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {match.result?.status === 'pending' ? (
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => handleResult(match._id, 'won')}
                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                          style={{ background: 'var(--green-bg)', color: 'var(--green)' }} title="Gagné">
                          <FaCheck size={12} />
                        </button>
                        <button onClick={() => handleResult(match._id, 'lost')}
                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                          style={{ background: 'var(--red-bg)', color: 'var(--red)' }} title="Perdu">
                          <FaXmark size={12} />
                        </button>
                        <button onClick={() => handleResult(match._id, 'notbet')}
                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                          style={{ background: 'var(--grey-bg)', color: 'var(--grey)' }} title="Not Bet">
                          <FaBan size={10} />
                        </button>
                      </div>
                    ) : (
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                        match.result.status === 'won' ? 'badge-safe' :
                        match.result.status === 'lost' ? 'badge-risky' : 'badge-notbet'
                      }`}>
                        {match.result.status === 'won' ? '✅ Gagné' :
                         match.result.status === 'lost' ? '❌ Perdu' : '⚫ Not Bet'}
                        {match.result.score && ` (${match.result.score})`}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => { setEditingMatch(match); setShowForm(true); }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                        style={{ background: 'rgba(33, 150, 243, 0.1)', color: '#2196f3' }}>
                        <FaEdit size={12} />
                      </button>
                      <button onClick={() => handleDelete(match._id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                        style={{ background: 'var(--red-bg)', color: 'var(--red)' }}>
                        <FaTrash size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default Admin;
