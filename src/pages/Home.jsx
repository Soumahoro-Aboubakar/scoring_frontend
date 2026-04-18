import { forwardRef, useEffect, useMemo, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Link } from 'react-router-dom';
import AsyncState from '../components/AsyncState';
import Modal from '../components/Modal';
import { useAsyncData } from '../hooks/useAsyncData';
import { getHomeData } from '../services/matches';
import api from '../api/axios';
import { formatMatchDate, getRecommendationTheme, getResultTheme } from '../utils/match';

const FILTERS = [
  { key: 'top', label: 'Top Match' },
  { key: 'all', label: 'Tous' },
  { key: 'V', label: 'V' },
  { key: 'N', label: 'N' },
  { key: 'VN', label: 'VN' },
];

// Note: we intentionally avoid using the local device date as the primary
// source of truth. We fetch the current server timestamp from `/api/health`
// and derive the day identifiers (YYYY-MM-DD) from that. We keep a local
// fallback only if the server is unavailable.

const formatDateShort = (isoString) => {
  const parts = isoString.split('-');
  return `${parts[2]}/${parts[1]}`;
};

const CustomDateInput = forwardRef(function CustomDateInput({ onClick, isActive, displayValue }, ref) {
  return (
    <button
      type="button"
      onClick={onClick}
      ref={ref}
      className={`flex min-w-[88px] h-full flex-col items-center justify-center rounded-2xl border px-4 py-3 transition ${
        isActive
          ? 'border-[#4edea3] bg-[#10b981]/10'
          : 'border-white/8 bg-[#101b2f] hover:bg-[#122039]'
      }`}
    >
      <span className={`material-symbols-outlined ${isActive ? 'text-[#7dd3a7]' : 'text-[#7b8aa5]'}`}>calendar_month</span>
      <p className={`mt-1 text-[10px] font-bold uppercase tracking-[0.18em] ${isActive ? 'text-[#7dd3a7]' : 'text-[#7b8aa5]'}`}>
        {displayValue}
      </p>
    </button>
  );
});

const Home = () => {
  const [topMatchModalOpen, setTopMatchModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('top');
  // selectedDate is the date string (YYYY-MM-DD) currently selected in the UI.
  // We initialize to null and set it once we obtain the server date. Until the
  // server responds, API requests without an explicit `date` will let the
  // backend default to its own current date (server-side). This ensures the
  // server remains the primary source of truth.
  const [selectedDate, setSelectedDate] = useState(null);
  const [page, setPage] = useState(1);
  const [allUpcomingMatches, setAllUpcomingMatches] = useState([]);
  const [serverToday, setServerToday] = useState(null);
  const [serverDateLoading, setServerDateLoading] = useState(true);

  // It's fine to call getHomeData even if `selectedDate` is null — the server
  // will use its own current date as the canonical reference. We still fetch
  // `/api/health` to display and control the selected date in the UI.
  const { data, loading, error } = useAsyncData(() => getHomeData({ date: selectedDate, page }), [selectedDate, page]);

  // Fetch server date on mount and set selectedDate to server date when available.
  useEffect(() => {
    let mounted = true;

    const fetchServerDate = async () => {
      try {
        const res = await api.get('/health');
        const ts = res?.data?.timestamp;
        if (ts && mounted) {
          const iso = new Date(ts).toISOString().split('T')[0];
          setServerToday(iso);
          // If the UI has no explicit selection yet, use server date as selected.
          setSelectedDate((prev) => prev || iso);
        }
      } catch (err) {
        // Fallback: compute local date only if server is unavailable.
        // We keep this as a fallback and log the situation.
        // Note: this fallback is not primary — server date remains preferred.
        // eslint-disable-next-line no-console
        console.warn('Could not fetch server date, falling back to local date', err?.message || err);
        if (mounted) {
          const d = new Date();
          const localIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
          setServerToday(localIso);
          setSelectedDate((prev) => prev || localIso);
        }
      } finally {
        if (mounted) setServerDateLoading(false);
      }
    };

    fetchServerDate();

    return () => { mounted = false; };
  }, []);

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

  // Compute display dates (today, yesterday, day before) derived from the
  // server date when available; otherwise use the local fallback stored in
  // `serverToday` (which will contain the local fallback if the server failed).
  const localFallbackToday = useMemo(() => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  }, []);

  const effectiveToday = serverToday || localFallbackToday;
  const computeRelative = (baseIso, offsetDays) => {
    const base = new Date(`${baseIso}T00:00:00Z`).getTime();
    const dt = new Date(base + offsetDays * 86400000);
    return new Date(dt.getTime()).toISOString().split('T')[0];
  };

  const todayVal = effectiveToday;
  const yesterdayVal = computeRelative(effectiveToday, -1);
  const dayBeforeVal = computeRelative(effectiveToday, -2);

  const filteredMatches = useMemo(() => {
    if (activeFilter === 'top') return data?.topMatches || [];
    if (activeFilter === 'all') return allUpcomingMatches;
    return allUpcomingMatches.filter((match) => match.recommendationType === activeFilter);
  }, [activeFilter, data, allUpcomingMatches]);

  const getEmptyTitle = () => {
    const current = selectedDate || todayVal;
    return current === todayVal ? 'Matchs non disponibles' : 'Aucun pronostic';
  };

  const getEmptyMessage = () => {
    const current = selectedDate || todayVal;
    return current === todayVal
      ? 'Les matchs ne sont pas encore disponibles. Veuillez revenir plus tard.'
      : 'Aucun pronostic disponible pour cette date.';
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-8 overflow-x-hidden px-4 pb-28 pt-24 md:px-6 md:pb-10">
      <AsyncState
        loading={loading}
        error={error}
      >
        {data ? (
          <>
            <section className="grid min-w-0 gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)]">
              <div className="relative min-w-0 overflow-hidden rounded-[32px] border border-white/8 bg-[radial-gradient(circle_at_top_left,#15375b,transparent_45%),linear-gradient(135deg,#07101d_0%,#0f1c31_48%,#08111f_100%)] p-6 md:p-8">
                <div className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_center,rgba(78,222,163,0.18),transparent_60%)]" />
                <div className="relative z-10 min-w-0 max-w-xl">
                  <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-[#7dd3a7]">Accès complet sans compte</p>
                  <h2 className="mt-3 font-headline text-3xl font-bold leading-tight text-white md:text-5xl">
                    Pronostics, historique et analyses accessibles dès l’accueil
                  </h2>
                  <p className="mt-4 max-w-lg text-sm leading-6 text-[#c3cfdf]">
                    Fatigué de perdre encore et encore ?<br />
                    Il est temps de changer de stratégie.<br /><br />
                    Accédez à des pronostics puissants, des analyses précises et des opportunités que la majorité rate. Ici, chaque détail compte pour maximiser vos gains.<br /><br />
                    Ne laissez plus le hasard décider à votre place. Passez au niveau supérieur dès maintenant.<br /><br />
                    🎯 Rejoignez notre chaîne WhatsApp et recevez gratuitement des codes coupons exclusifs.
                  </p>
                  {(data?.topMatches?.length > 0 || data?.upcomingMatches?.length > 0) && (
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
                  )}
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
                    <div className="flex-shrink-0 snap-start h-full">
                      <DatePicker
                        selected={selectedDate ? new Date(selectedDate.split('-')[0], selectedDate.split('-')[1] - 1, selectedDate.split('-')[2]) : null}
                        onChange={(date) => {
                          if (date) {
                            const y = date.getFullYear();
                            const m = String(date.getMonth() + 1).padStart(2, '0');
                            const d = String(date.getDate()).padStart(2, '0');
                            setSelectedDate(`${y}-${m}-${d}`);
                            setPage(1);
                          }
                        }}
                        includeDates={data?.dates?.map(item => {
                          const [year, month, day] = item.date.split('-');
                          return new Date(year, month - 1, day);
                        }) || []}
                        customInput={
                          <CustomDateInput 
                            isActive={![todayVal, yesterdayVal, dayBeforeVal].includes(selectedDate)}
                            displayValue={![todayVal, yesterdayVal, dayBeforeVal].includes(selectedDate) ? formatDateShort(selectedDate) : "Autre"}
                          />
                        }
                        withPortal
                        popperClassName="football-datepicker"
                      />
                    </div>
                  </div>
                </div>

                <div className="min-w-0 rounded-[28px] border border-white/8 bg-[#0d1728] p-5">
                  <div className="flex min-w-0 flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Ticket du jour</p>
                      <h3 className="mt-1 font-headline text-2xl font-bold text-white">
                        Confiance agrégée {data.dailyTicket?.totalConfidence || 0}%
                      </h3>
                    </div>
                    <div className="rounded-2xl bg-[#10b981]/18 px-3 py-2 text-sm font-bold text-[#7dd3a7]">
                      {data.dailyTicket?.tickets?.length || 0} matchs
                    </div>
                  </div>
                  {data?.dailyTicket?.tickets?.length > 0 ? (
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
                  ) : (
                    <div className="mt-5 rounded-2xl bg-[#101b2f] px-4 py-4 text-center">
                       <p className="text-sm text-[#7b8aa5]">Aucun ticket disponible.</p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {!(data?.topMatches?.length || data?.recentResults?.length || data?.dailyTicket?.tickets?.length) ? (
              <div className="flex min-h-[250px] flex-col items-center justify-center rounded-[32px] border border-white/8 bg-[#0d1728] p-8 text-center mt-2">
                <span className="material-symbols-outlined mb-4 text-5xl text-[#7b8aa5]">event_busy</span>
                <h2 className="font-headline text-2xl font-bold text-white">{getEmptyTitle()}</h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-[#9fb0c7]">{getEmptyMessage()}</p>
              </div>
            ) : (
              <>
                {data?.topMatches?.length > 0 && (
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
                )}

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
                      <div className="flex items-center gap-3">
                        <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] fill-current text-[#25D366]">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                        </svg>
                        <span className="font-semibold mt-0.5">Chaine Whatsapp</span>
                      </div>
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
                      <div className="flex items-center gap-3">
                        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                          <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.24-2.37.52-4.82 2.21-6.43 1.43-1.37 3.4-2.12 5.39-1.85.01 1.32.02 2.64.01 3.96-1.32-.23-2.73-.02-3.83.74-.82.59-1.38 1.51-1.45 2.53-.13 1.42.59 2.87 1.79 3.56 1.05.63 2.4.67 3.51.19.98-.44 1.7-1.3 1.92-2.34.05-.33.05-.67.06-1.01V.02z"/>
                        </svg>
                        <span className="font-semibold mt-0.5">TikTok</span>
                      </div>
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
        )}
          </>
        ) : null}
      </AsyncState>
    </main>
  );
};

export default Home;
