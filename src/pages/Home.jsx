import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AsyncState from '../components/AsyncState';
import Modal from '../components/Modal';
import { useAsyncData } from '../hooks/useAsyncData';
import { getHomeData } from '../services/matches';
import { formatMatchDate, getRecommendationTheme, getResultTheme } from '../utils/match';

const FILTERS = [
  { key: 'top', label: 'Top Match' },
  { key: 'all', label: 'Tous' },
  { key: 'V', label: 'V' },
  { key: 'N', label: 'N' },
  { key: 'VN', label: 'VN' },
];

const todayDate = new Date();
const todayVal = new Date(todayDate.getTime() - todayDate.getTimezoneOffset() * 60000).toISOString().split('T')[0];
const yesterdayDate = new Date(todayDate.getTime() - 86400000);
const yesterdayVal = new Date(yesterdayDate.getTime() - yesterdayDate.getTimezoneOffset() * 60000).toISOString().split('T')[0];
const dayBeforeDate = new Date(todayDate.getTime() - 2 * 86400000);
const dayBeforeVal = new Date(dayBeforeDate.getTime() - dayBeforeDate.getTimezoneOffset() * 60000).toISOString().split('T')[0];

const formatDateShort = (isoString) => {
  const parts = isoString.split('-');
  return `${parts[2]}/${parts[1]}`;
};

const Home = () => {
  const [topMatchModalOpen, setTopMatchModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('top');
  const [selectedDate, setSelectedDate] = useState(todayVal);
  const [page, setPage] = useState(1);
  const [allUpcomingMatches, setAllUpcomingMatches] = useState([]);

  const { data, loading, error } = useAsyncData(() => getHomeData({ date: selectedDate, page }), [selectedDate, page]);

  useEffect(() => {
    if (page === 1) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAllUpcomingMatches(data?.upcomingMatches || []);
    } else if (data?.upcomingMatches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAllUpcomingMatches((prev) => {
        const existingIds = new Set(prev.map(m => m._id));
        const newMatches = data.upcomingMatches.filter(m => !existingIds.has(m._id));
        return [...prev, ...newMatches];
      });
    }
  }, [data?.upcomingMatches, page]);

  const filteredMatches = useMemo(() => {
    if (activeFilter === 'top') return data?.topMatches || [];
    if (activeFilter === 'all') return allUpcomingMatches;
    return allUpcomingMatches.filter((match) => match.recommendationType === activeFilter);
  }, [activeFilter, data, allUpcomingMatches]);

  return (
    <main className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-8 overflow-x-hidden px-4 pb-28 pt-24 md:px-6 md:pb-10">
      <AsyncState
        loading={loading}
        error={error}
        isEmpty={!loading && !error && !(data?.topMatches?.length || data?.recentResults?.length)}
        emptyTitle="Aucun match disponible"
        emptyMessage="Le backend ne retourne encore aucun contenu exploitable."
      >
        {data ? (
          <>
            <section className="grid min-w-0 gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)]">
              <div className="relative min-w-0 overflow-hidden rounded-[32px] border border-white/8 bg-[radial-gradient(circle_at_top_left,#15375b,transparent_45%),linear-gradient(135deg,#07101d_0%,#0f1c31_48%,#08111f_100%)] p-6 md:p-8">
                <div className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_center,rgba(78,222,163,0.18),transparent_60%)]" />
                <div className="relative z-10 min-w-0 max-w-xl">
                  <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-[#7dd3a7]">Accès complet sans compte</p>
                  <h2 className="mt-3 font-headline text-3xl font-bold leading-tight text-white md:text-5xl">
                    Pronostics, historique et détails disponibles dès l’accueil.
                  </h2>
                  <p className="mt-4 max-w-lg text-sm leading-6 text-[#c3cfdf]">
                    Toutes les cartes affichées ici sont servies dynamiquement par le backend avec gestion native du chargement, des erreurs et des états vides.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setTopMatchModalOpen(true)}
                      className="rounded-full bg-[#10b981] px-5 py-3 text-sm font-bold text-[#032919] transition hover:opacity-90"
                    >
                      Voir les Top Match
                    </button>
                    <Link
                      to="/matches"
                      className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
                    >
                      Explorer tous les matchs
                    </Link>
                  </div>
                </div>
              </div>

              <div className="grid min-w-0 gap-4">
                <div className="min-w-0 rounded-[28px] border border-white/8 bg-[#0d1728] p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Jours disponibles</p>
                  <div className="home-dates-scroll mt-4 flex min-w-0 gap-3 overflow-x-auto pb-2">
                    {[
                      { id: todayVal, label: "Aujourd'hui" },
                      { id: yesterdayVal, label: "Hier" },
                      { id: dayBeforeVal, label: "Avant-hier" }
                    ].map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => { setSelectedDate(item.id); setPage(1); }}
                        className={`min-w-[88px] flex-shrink-0 snap-start rounded-2xl border px-4 py-3 text-center transition ${
                          selectedDate === item.id
                            ? 'border-[#4edea3] bg-[#10b981]/10'
                            : 'border-white/8 bg-[#101b2f] hover:bg-[#122039]'
                        }`}
                      >
                        <p className={`text-[10px] font-bold uppercase tracking-[0.18em] ${selectedDate === item.id ? 'text-[#7dd3a7]' : 'text-[#7b8aa5]'}`}>
                          {item.label}
                        </p>
                        <p className={`mt-1 font-headline text-lg font-bold ${selectedDate === item.id ? 'text-white' : 'text-[#9fb0c7]'}`}>
                          {formatDateShort(item.id)}
                        </p>
                      </button>
                    ))}
                    
                    {/* Selecteur de Date */}
                    <div className="relative flex flex-shrink-0 snap-start">
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => {
                          if (e.target.value) {
                            setSelectedDate(e.target.value);
                            setPage(1);
                          }
                        }}
                        className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                      />
                      <div className={`flex min-w-[88px] h-full flex-col items-center justify-center rounded-2xl border px-4 py-3 transition pointer-events-none ${
                        ![todayVal, yesterdayVal, dayBeforeVal].includes(selectedDate)
                            ? 'border-[#4edea3] bg-[#10b981]/10'
                            : 'border-white/8 bg-[#101b2f] hover:bg-[#122039]'
                      }`}>
                        <span className={`material-symbols-outlined ${![todayVal, yesterdayVal, dayBeforeVal].includes(selectedDate) ? 'text-[#7dd3a7]' : 'text-[#7b8aa5]'}`}>calendar_month</span>
                        <p className={`mt-1 text-[10px] font-bold uppercase tracking-[0.18em] ${![todayVal, yesterdayVal, dayBeforeVal].includes(selectedDate) ? 'text-[#7dd3a7]' : 'text-[#7b8aa5]'}`}>
                          {!([todayVal, yesterdayVal, dayBeforeVal].includes(selectedDate)) ? formatDateShort(selectedDate) : "Autre"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="min-w-0 rounded-[28px] border border-white/8 bg-[#0d1728] p-5">
                  <div className="flex min-w-0 flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Ticket du jour</p>
                      <h3 className="mt-1 font-headline text-2xl font-bold text-white">
                        Confiance agrégée {data.dailyTicket.totalConfidence}%
                      </h3>
                    </div>
                    <div className="rounded-2xl bg-[#10b981]/18 px-3 py-2 text-sm font-bold text-[#7dd3a7]">
                      {data.dailyTicket.tickets.length} matchs
                    </div>
                  </div>
                  <div className="mt-5 space-y-3">
                    {data.dailyTicket.tickets.map((match) => (
                      <Link
                        key={match._id}
                        to={`/matches/${match._id}`}
                        className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#101b2f] px-4 py-3 transition hover:bg-[#122039]"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-headline text-base font-bold text-white break-words">
                            {match.homeTeam.name} vs {match.awayTeam.name}
                          </p>
                          <p className="text-sm text-[#9fb0c7] break-words">{match.predictions.safe.label}</p>
                        </div>
                        <span className="shrink-0 text-sm font-bold text-[#7dd3a7]">{match.predictions.safe.confidence}%</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Sélection dynamique</p>
                  <h2 className="font-headline text-2xl font-bold text-white">Top Match</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setTopMatchModalOpen(true)}
                  className="rounded-full border border-[#4edea3]/20 bg-[#0d1728] px-4 py-2 text-sm font-bold text-[#7dd3a7] transition hover:border-[#4edea3]/45 hover:bg-[#101d33]"
                >
                  Voir plus
                </button>
              </div>

              <div className="grid min-w-0 gap-4 md:grid-cols-3">
                {data.topMatches.map((match) => {
                  const recommendation = getRecommendationTheme(match.recommendationType);

                  return (
                    <Link
                      key={match._id}
                      to={`/matches/${match._id}`}
                      className="glass-panel rounded-[28px] border border-white/8 p-5 transition hover:-translate-y-0.5 hover:border-[#4edea3]/35"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="rounded-full px-3 py-1 text-[11px] font-bold uppercase"
                          style={{ background: `${recommendation.color}20`, color: recommendation.color }}
                        >
                          {recommendation.title}
                        </span>
                        <span className="font-headline text-xl font-bold text-[#7dd3a7]">{match.predictions.safe.confidence}%</span>
                      </div>
                      <h3 className="mt-6 break-words font-headline text-xl font-bold text-white">{match.homeTeam.name}</h3>
                      <p className="break-words text-sm text-[#7b8aa5]">vs {match.awayTeam.name}</p>
                      <div className="mt-6 rounded-2xl bg-[#091321] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Option proposée</p>
                        <p className="mt-2 break-words text-sm font-semibold text-white">{match.predictions.safe.label}</p>
                        <p className="mt-1 break-words text-xs text-[#94a3b8]">{match.competition.name} • {formatMatchDate(match.matchDate)} • {match.matchTime}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>

            <section className="grid min-w-0 gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
              <div className="min-w-0">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Résultats validés</p>
                    <h2 className="font-headline text-2xl font-bold text-white">Historique récent</h2>
                  </div>
                  <Link to="/historique" className="text-sm font-bold text-[#7dd3a7]">Voir l’historique</Link>
                </div>

                <div className="space-y-3">
                  {data.recentResults.map((match) => {
                    const result = getResultTheme(match.result?.status);

                    return (
                      <Link
                        key={match._id}
                        to={`/matches/${match._id}`}
                        className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-[24px] border border-white/8 bg-[#0d1728] p-4 transition hover:bg-[#101d33]"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-4">
                          <div className="h-14 w-1.5 shrink-0 rounded-full" style={{ background: result.color }} />
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7b8aa5]">{match.competition.name}</p>
                            <h3 className="mt-1 break-words font-headline text-lg font-bold text-white">
                              {match.homeTeam.name} vs {match.awayTeam.name}
                            </h3>
                            <p className="mt-1 break-words text-sm text-[#9fb0c7]">{match.predictions.safe.label}</p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-bold text-white">{match.result?.score || '--'}</p>
                          <span
                            className="mt-2 inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase"
                            style={{ background: result.surface, color: result.color }}
                          >
                            {result.label}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="min-w-0 rounded-[28px] border border-white/8 bg-[#0d1728] p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Réseaux sociaux</p>
                <h2 className="mt-1 font-headline text-2xl font-bold text-white">Rester connecté</h2>
                <p className="mt-3 break-words text-sm leading-6 text-[#9fb0c7]">{data.shareMessage || 'Suivez les mises à jour sur nos canaux officiels.'}</p>

                <div className="mt-6 grid gap-3">
                  {data.socialLinks.telegram ? (
                    <a
                      href={data.socialLinks.telegram}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-2xl bg-[#101b2f] px-4 py-4 text-white transition hover:bg-[#122039]"
                    >
                      <span className="font-semibold">Telegram</span>
                      <span className="material-symbols-outlined text-[#7dd3a7]">north_east</span>
                    </a>
                  ) : null}
                  {data.socialLinks.tiktok ? (
                    <a
                      href={data.socialLinks.tiktok}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-2xl bg-[#101b2f] px-4 py-4 text-white transition hover:bg-[#122039]"
                    >
                      <span className="font-semibold">TikTok</span>
                      <span className="material-symbols-outlined text-[#7dd3a7]">north_east</span>
                    </a>
                  ) : null}
                </div>
              </div>
            </section>

            <Modal open={topMatchModalOpen} title="Top Match" onClose={() => setTopMatchModalOpen(false)}>
              <div className="space-y-5 p-5 md:p-6">
                <div className="flex flex-wrap gap-2">
                  {FILTERS.map((filter) => (
                    <button
                      key={filter.key}
                      type="button"
                      onClick={() => setActiveFilter(filter.key)}
                      className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                        activeFilter === filter.key
                          ? 'bg-[#10b981] text-[#032919]'
                          : 'bg-[#0d1728] text-[#9fb0c7] hover:bg-[#101d33]'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                {filteredMatches.length === 0 ? (
                  <div className="rounded-2xl border border-white/8 bg-[#0d1728] p-6 text-center">
                    <p className="font-headline text-base font-bold text-white">Aucun match pour ce filtre</p>
                    <p className="mt-2 text-sm text-[#94a3b8]">Le backend ne retourne pas encore de résultat compatible.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredMatches.map((match) => {
                      const recommendation = getRecommendationTheme(match.recommendationType);

                      return (
                        <Link
                          key={match._id}
                          to={`/matches/${match._id}`}
                          onClick={() => setTopMatchModalOpen(false)}
                          className="flex items-center justify-between rounded-2xl border border-white/8 bg-[#0d1728] p-4 transition hover:bg-[#101d33]"
                        >
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7b8aa5]">
                              {match.competition.name} • {formatMatchDate(match.matchDate)} • {match.matchTime}
                            </p>
                            <h3 className="mt-1 font-headline text-lg font-bold text-white">
                              {match.homeTeam.name} vs {match.awayTeam.name}
                            </h3>
                            <p className="mt-1 text-sm text-[#9fb0c7]">{match.predictions.safe.label}</p>
                          </div>
                          <div className="text-right">
                            <span
                              className="inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase"
                              style={{ background: `${recommendation.color}22`, color: recommendation.color }}
                            >
                              {recommendation.label}
                            </span>
                            <p className="mt-2 font-headline text-lg font-bold text-[#7dd3a7]">{match.predictions.safe.confidence}%</p>
                          </div>
                        </Link>
                      );
                    })}
                    {data?.hasMoreUpcoming && activeFilter !== 'top' && (
                      <div className="mt-6 flex justify-center pb-2">
                        <button
                          type="button"
                          onClick={() => setPage((p) => p + 1)}
                          className="rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
                        >
                          {loading ? 'Chargement...' : 'Charger plus'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Modal>
          </>
        ) : null}
      </AsyncState>
    </main>
  );
};

export default Home;
