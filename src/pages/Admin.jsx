import { useState, useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import api from '../api/axios';
import Modal from '../components/Modal';
import { FaPlus, FaCheck, FaXmark, FaBan, FaChartLine } from 'react-icons/fa6';
import { FaEdit, FaSignOutAlt, FaSave, FaTrash } from 'react-icons/fa';

const AdminMatchForm = ({ match, onSave, onCancel }) => {
  const [form, setForm] = useState(match || {
    homeTeam: { name: '', code: '' },
    awayTeam: { name: '', code: '' },
    competition: { name: '', type: 'Autre' },
    matchDate: new Date().toISOString().split('T')[0],
    matchTime: '20:00',
    predictions: {
      safe: { label: '', confidence: 70 },
      risky: { label: '', confidence: 30 },
      exactScore: { home: 1, away: 0, label: '1-0', confidence: 55 },
      tacticalProfile: {
        home: { type: 'equilibree', explanation: '' },
        away: { type: 'equilibree', explanation: '' }
      },
      goalEstimate: { minimumGoals: 1, label: 'Minimum 1 but estimé', confidence: 60, cleanSheetProbability: 35 },
      probabilities: { homeWin: 45, draw: 28, awayWin: 27, over25: 50, bothTeamsScore: 48 },
      analysis: { summary: '', logic: '', statistics: '', recentForm: '', offensivePower: '', defensiveStability: '', trends: '', risks: '' },
      notBet: false
    },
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
        <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="text-[10px] mb-1 block" style={{ color: 'var(--text-muted)' }}>Score domicile</label>
            <input type="number" min="0" value={form.predictions.exactScore?.home ?? 0}
              onChange={e => { handleChange('predictions.exactScore.home', parseInt(e.target.value) || 0); handleChange('predictions.exactScore.label', `${parseInt(e.target.value) || 0}-${form.predictions.exactScore?.away ?? 0}`); }}
              className="w-full rounded-xl px-4 py-2 text-sm" style={inputStyle} />
          </div>
          <div>
            <label className="text-[10px] mb-1 block" style={{ color: 'var(--text-muted)' }}>Score extérieur</label>
            <input type="number" min="0" value={form.predictions.exactScore?.away ?? 0}
              onChange={e => { handleChange('predictions.exactScore.away', parseInt(e.target.value) || 0); handleChange('predictions.exactScore.label', `${form.predictions.exactScore?.home ?? 0}-${parseInt(e.target.value) || 0}`); }}
              className="w-full rounded-xl px-4 py-2 text-sm" style={inputStyle} />
          </div>
          <div>
            <label className="text-[10px] mb-1 block" style={{ color: 'var(--text-muted)' }}>Confiance score</label>
            <input type="number" min="0" max="100" value={form.predictions.exactScore?.confidence ?? 0}
              onChange={e => handleChange('predictions.exactScore.confidence', parseInt(e.target.value) || 0)}
              className="w-full rounded-xl px-4 py-2 text-sm" style={inputStyle} />
          </div>
          <div>
            <label className="text-[10px] mb-1 block" style={{ color: 'var(--text-muted)' }}>Minimum buts</label>
            <input type="number" min="0" value={form.predictions.goalEstimate?.minimumGoals ?? 1}
              onChange={e => handleChange('predictions.goalEstimate.minimumGoals', parseInt(e.target.value) || 0)}
              className="w-full rounded-xl px-4 py-2 text-sm" style={inputStyle} />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[['home', 'Profil domicile'], ['away', 'Profil extérieur']].map(([side, label]) => (
            <div key={side}>
              <label className="text-[10px] mb-1 block" style={{ color: 'var(--text-muted)' }}>{label}</label>
              <select value={form.predictions.tacticalProfile?.[side]?.type || 'equilibree'}
                onChange={e => handleChange(`predictions.tacticalProfile.${side}.type`, e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm mb-2" style={inputStyle}>
                {['offensive', 'defensive', 'hybride', 'agressive offensivement', 'prudente defensivement', 'equilibree'].map(profile => (
                  <option key={profile} value={profile}>{profile}</option>
                ))}
              </select>
              <textarea value={form.predictions.tacticalProfile?.[side]?.explanation || ''}
                onChange={e => handleChange(`predictions.tacticalProfile.${side}.explanation`, e.target.value)}
                rows={2} className="w-full rounded-xl px-4 py-2 text-sm resize-none" style={inputStyle}
                placeholder="Pourquoi ce profil tactique ?" />
            </div>
          ))}
        </div>
        <label className="flex items-center gap-2 mt-3 cursor-pointer">
          <input type="checkbox" checked={form.predictions.notBet}
            onChange={e => handleChange('predictions.notBet', e.target.checked)} className="rounded" />
          <span className="text-xs" style={{ color: 'var(--grey)' }}>Ne pas parier</span>
        </label>
      </div>

      <div>
        <label className="text-[10px] font-bold uppercase tracking-wider mb-1 block" style={{ color: 'var(--text-muted)' }}>Explication générale</label>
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
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusModalMatch, setStatusModalMatch] = useState(null);
  const [statusModalNew, setStatusModalNew] = useState('won');
  const [statusModalScore, setStatusModalScore] = useState('');
  const [statusHistory, setStatusHistory] = useState(() => {
    try {
      const raw = localStorage.getItem('matchStatusHistory');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Bulk import states
  const [bulkJsonText, setBulkJsonText] = useState('');
  const [bulkFileName, setBulkFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [bulkReport, setBulkReport] = useState(null);
  const [showBulkModal, setShowBulkModal] = useState(false);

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

  const handleBulkFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBulkFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setBulkJsonText(String(ev.target.result || ''));
    };
    reader.readAsText(file);
  };

  const handleBulkImport = async () => {
    if (!bulkJsonText) return alert('Aucun JSON fourni');
    let parsed;
    try {
      parsed = JSON.parse(bulkJsonText);
      if (!Array.isArray(parsed)) {
        // allow single object by wrapping
        parsed = [parsed];
      }
    } catch (err) {
      return alert('JSON invalide: ' + err.message);
    }

    setImporting(true);
    try {
      const res = await api.post('/matches/bulk', parsed);
      setBulkReport(res.data);
      setShowBulkModal(true);
      // refresh dashboard lists
      fetchMatches();
      fetchStats();
    } catch (err) {
      alert('Erreur import: ' + (err.response?.data?.message || err.message));
    } finally {
      setImporting(false);
    }
  };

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
    // Legacy quick action: ask for score via prompt and apply
    const score = prompt('Score (ex: 2-1) :');
    await applyStatusChange(matchId, status, score || '');
  };

  const handleDelete = async (matchId) => {
    if (!confirm('Supprimer ce match ?')) return;
    try {
      await api.delete(`/matches/${matchId}`);
      fetchMatches();
    } catch (err) { alert('Erreur: ' + err.message); }
  };

  const applyStatusChange = async (matchId, newStatus, score = '') => {
    // confirmation already handled by modal or prompt in caller
    try {
      await api.put(`/matches/${matchId}/result`, { status: newStatus, score: score || '' });

      // Update local matches immediately for responsiveness
      setMatches((prev) => prev.map(m => {
        if (m._id !== matchId) return m;
        return { ...m, result: { status: newStatus, score: score || '' } };
      }));

      // Update stats from server
      fetchStats();

      // Append to local history (stored in localStorage) - bonus feature
      setStatusHistory((prev) => {
        const cur = { ...(prev || {}) };
        const hist = cur[matchId] ? [...cur[matchId]] : [];
        const now = new Date().toISOString();
        const adminUser = admin?.username || 'admin';
        hist.push({ to: newStatus, score: score || '', at: now, by: adminUser });
        cur[matchId] = hist;
        try { localStorage.setItem('matchStatusHistory', JSON.stringify(cur)); } catch { /* ignore */ }
        return cur;
      });

    } catch (err) {
      alert('Erreur: ' + (err.response?.data?.message || err.message));
      // re-fetch to ensure consistency
      fetchMatches();
      fetchStats();
    }
  };

  const openStatusModal = (match) => {
    setStatusModalMatch(match);
    setStatusModalNew(match.result?.status === 'won' ? 'lost' : 'won');
    setStatusModalScore(match.result?.score || '');
    setStatusModalOpen(true);
  };

  const confirmStatusModal = async () => {
    if (!statusModalMatch) return;
    await applyStatusChange(statusModalMatch._id, statusModalNew, statusModalScore);
    setStatusModalOpen(false);
    setStatusModalMatch(null);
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
      {/* Bulk JSON Import */}
      <section className="glass-card rounded-2xl p-5 md:p-8">
        <h3 className="font-headline font-bold text-sm uppercase tracking-wider mb-4" style={{ color: 'var(--text-muted)' }}>
          Import JSON — Import en masse
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-muted)' }}>Fichier JSON (optionnel)</label>
            <input type="file" accept="application/json" onChange={handleBulkFile}
              className="w-full rounded-xl px-4 py-2.5 text-sm" />
            {bulkFileName && <div className="text-[12px] mt-2" style={{ color: 'var(--text-muted)' }}>Fichier: {bulkFileName}</div>}
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-muted)' }}>Actions</label>
            <div className="flex flex-col gap-2">
              <button onClick={handleBulkImport} disabled={importing} className="btn-primary">
                {importing ? 'Importation...' : 'Importer'}
              </button>
              <button onClick={() => { setBulkJsonText(''); setBulkFileName(''); setBulkReport(null); }} className="btn-ghost">
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <label className="text-[10px] font-bold uppercase mb-1 block" style={{ color: 'var(--text-muted)' }}>Ou coller le JSON</label>
          <textarea value={bulkJsonText} onChange={e => setBulkJsonText(e.target.value)} rows={8}
            className="w-full rounded-xl px-4 py-3 text-sm resize-none" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)' }}
            placeholder='Collez un tableau JSON: [ { ... }, { ... } ] ou un objet unique' />
        </div>
      </section>
      {/* Status change modal */}
      <Modal open={statusModalOpen} title={statusModalMatch ? `Modifier statut — ${statusModalMatch.homeTeam.name} vs ${statusModalMatch.awayTeam.name}` : 'Modifier statut'} onClose={() => setStatusModalOpen(false)}>
        <div className="p-5">
          <div className="mb-4">
            <label className="text-xs font-bold block mb-2">Nouveau statut</label>
            <select value={statusModalNew} onChange={e => setStatusModalNew(e.target.value)} className="w-full rounded-xl px-4 py-3">
              <option value="won">Gagné</option>
              <option value="lost">Perdu</option>
              <option value="notbet">Not Bet</option>
            </select>
          </div>
          <div className="mb-4">
            <label className="text-xs font-bold block mb-2">Score (optionnel)</label>
            <input value={statusModalScore} onChange={e => setStatusModalScore(e.target.value)} placeholder="ex: 2-1" className="w-full rounded-xl px-4 py-3" />
          </div>
          {statusHistory[statusModalMatch?._id] && (
            <div className="mb-4">
              <label className="text-xs font-bold block mb-2">Historique local des statuts</label>
              <div className="text-[13px] max-h-40 overflow-auto rounded p-2" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>
                {(statusHistory[statusModalMatch._id] || []).slice().reverse().map((h, idx) => (
                  <div key={idx} className="mb-2">
                    <div><strong>{h.to}</strong> — {h.score || '--'}</div>
                    <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>{new Date(h.at).toLocaleString()} • par {h.by}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button onClick={() => setStatusModalOpen(false)} className="btn-ghost">Annuler</button>
            <button onClick={confirmStatusModal} className="btn-primary">Confirmer</button>
          </div>
        </div>
      </Modal>

      {/* Bulk import result modal */}
      <Modal open={showBulkModal} title={bulkReport ? `Import — ${bulkReport.saved} réussis / ${bulkReport.failed} échoués` : 'Import'} onClose={() => setShowBulkModal(false)}>
        <div className="p-4">
          {bulkReport ? (
            <div className="space-y-3">
              <div className="text-sm">Total reçus: <strong>{bulkReport.total}</strong></div>
              <div className="text-sm">Enregistrés: <strong>{bulkReport.saved}</strong></div>
              <div className="text-sm">Dupliqués ignorés: <strong>{bulkReport.skippedDuplicates}</strong></div>
              <div className="text-sm">Échecs: <strong>{bulkReport.failed}</strong></div>
              {bulkReport.failedItems && bulkReport.failedItems.length > 0 && (
                <div>
                  <h4 className="font-bold text-sm mb-2">Détails des échecs</h4>
                  <div className="max-h-64 overflow-auto rounded p-2" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>
                    {bulkReport.failedItems.map((f, idx) => (
                      <div key={idx} className="mb-3">
                        <div className="text-[12px] font-bold">Index: {f.index} — Raison: {f.reason}</div>
                        <pre className="text-[11px] p-2 mt-1 rounded" style={{ background: 'rgba(0,0,0,0.25)', overflowX: 'auto' }}>{JSON.stringify(f.item, null, 2)}</pre>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div>Pas encore de rapport</div>
          )}
          <div className="mt-4 flex justify-end">
            <button onClick={() => { setShowBulkModal(false); setBulkReport(null); }} className="btn-primary">Fermer</button>
          </div>
        </div>
      </Modal>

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
                        <button onClick={() => openStatusModal(match)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                          title="Modifier le statut">
                          <FaEdit size={12} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                          match.result.status === 'won' ? 'badge-safe' :
                          match.result.status === 'lost' ? 'badge-risky' : 'badge-notbet'
                        }`}
                          title={`Statut: ${match.result.status}`}>
                          {match.result.status === 'won' ? '✅ Gagné' :
                           match.result.status === 'lost' ? '❌ Perdu' : '⚫ Not Bet'}
                          {match.result.score && ` (${match.result.score})`}
                        </span>
                        <button onClick={() => openStatusModal(match)}
                          className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-110" title="Modifier le statut">
                          <FaEdit size={12} />
                        </button>
                      </div>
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
