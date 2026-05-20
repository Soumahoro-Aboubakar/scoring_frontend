import { useState } from 'react';
import { Link } from 'react-router-dom';
import AsyncState from '../components/AsyncState';
import { useGetChartStatsQuery, useGetGlobalStatsQuery, useGetMatchesQuery } from '../store/apiSlice';
import { formatMatchDate, getResultTheme } from '../utils/match';

const HistoryChart = ({ points }) => {
  if (!points.length) return null;

  const maxIndex = Math.max(points.length - 1, 1);
  const path = points
    .map((point, index) => {
      const x = (index / maxIndex) * 1000;
      const y = 180 - (point.successRate / 100) * 140;
      return `${index === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');

  return (
    <div className="rounded-[28px] border border-white/8 bg-[#0d1728] p-5">
      <div className="h-[260px]">
        <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 1000 200">
          <path d={`${path} L1000,200 L0,200 Z`} fill="url(#historyGradient)" opacity="0.18" />
          <path d={path} fill="none" stroke="#4edea3" strokeLinecap="round" strokeWidth="4" />
          <defs>
            <linearGradient id="historyGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="mt-4 flex justify-between text-[10px] font-bold uppercase tracking-[0.18em] text-[#7b8aa5]">
        <span>{formatMatchDate(points[0].date)}</span>
        <span>{formatMatchDate(points[points.length - 1].date)}</span>
      </div>
    </div>
  );
};

const History = () => {
  const [period, setPeriod] = useState(30);
  const statsQuery = useGetGlobalStatsQuery();
  const chartQuery = useGetChartStatsQuery(period);
  const matchesQuery = useGetMatchesQuery({ limit: 20, status: 'completed' });

  const loading = statsQuery.isLoading || chartQuery.isLoading || matchesQuery.isLoading;
  const error = statsQuery.error || chartQuery.error || matchesQuery.error;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 pb-28 pt-24 md:px-6 md:pb-10">
      <AsyncState
        loading={loading}
        error={error}
        isEmpty={!loading && !error && !(statsQuery.data || matchesQuery.data?.matches?.length)}
        emptyTitle="Historique indisponible"
        emptyMessage="Aucune donnée statistique n’est encore disponible."
      >
        {statsQuery.data ? (
          <>
            <section className="grid gap-4 md:grid-cols-6">
              {[
                { label: 'Taux de réussite', value: `${statsQuery.data.successRate}%`, accent: '#10b981' },
                { label: 'Score exact', value: `${statsQuery.data.validation?.exactScoreRate || 0}%`, accent: '#7dd3a7' },
                { label: 'Réussite partielle', value: `${statsQuery.data.validation?.partialRate || 0}%`, accent: '#38bdf8' },
                { label: 'Pronostics gagnés', value: statsQuery.data.won, accent: '#4edea3' },
                { label: 'Pronostics perdus', value: statsQuery.data.lost, accent: '#ff7a73' },
                { label: 'Matchs en attente', value: statsQuery.data.pending, accent: '#ee9800' },
              ].map((item) => (
                <article key={item.label} className="rounded-[28px] border border-white/8 bg-[#0d1728] p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">{item.label}</p>
                  <h2 className="mt-4 font-headline text-4xl font-bold" style={{ color: item.accent }}>{item.value}</h2>
                </article>
              ))}
            </section>

            <section className="grid gap-6 md:grid-cols-[1fr_0.9fr]">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Évolution</p>
                    <h2 className="font-headline text-2xl font-bold text-white">Performance globale</h2>
                  </div>
                  <div className="flex gap-2">
                    {[7, 30].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setPeriod(value)}
                        className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                          period === value ? 'bg-[#10b981] text-[#032919]' : 'bg-[#0d1728] text-[#9fb0c7] hover:bg-[#101d33]'
                        }`}
                      >
                        {value} jours
                      </button>
                    ))}
                  </div>
                </div>
                <HistoryChart points={chartQuery.data || []} />
              </div>

              <div className="rounded-[28px] border border-white/8 bg-[#0d1728] p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Lecture rapide</p>
                <h2 className="mt-1 font-headline text-2xl font-bold text-white">Synthèse backend</h2>
                <div className="mt-5 space-y-4 text-sm text-[#9fb0c7]">
                  <p>{statsQuery.data.total} matchs suivis au total par le système.</p>
                  <p>{statsQuery.data.notbet} matchs ont été classés en No Bet, donc volontairement exclus du ticket recommandé.</p>
                  <p>Le pourcentage de réussite est calculé uniquement sur les matchs réellement joués, sans gonfler les statistiques avec les rencontres encore en attente.</p>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Journal des résultats</p>
                <h2 className="font-headline text-2xl font-bold text-white">Historique détaillé</h2>
              </div>

              <div className="space-y-3">
                {matchesQuery.data?.matches?.map((match) => {
                  const result = getResultTheme(match.result?.status);

                  return (
                    <Link
                      key={match._id}
                      to={`/matches/${match._id}`}
                      className="flex items-center justify-between rounded-[24px] border border-white/8 bg-[#0d1728] p-4 transition hover:bg-[#101d33]"
                    >
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7b8aa5]">
                          {match.competition.name} • {formatMatchDate(match.matchDate)}
                        </p>
                        <h3 className="mt-1 font-headline text-lg font-bold text-white">
                          {match.homeTeam.name} vs {match.awayTeam.name}
                        </h3>
                        <p className="mt-1 text-sm text-[#9fb0c7]">{match.predictions.safe.label}</p>
                        {match.validation?.checkedAt ? (
                          <p className={`mt-1 text-xs font-bold ${match.validation.primaryCorrect ? 'text-[#7dd3a7]' : 'text-[#ff7a73]'}`}>
                            {match.validation.exactScoreCorrect ? 'Score exact validé' : match.validation.primaryCorrect ? 'Prédiction validée' : 'Prédiction échouée'}
                          </p>
                        ) : null}
                      </div>
                      <div className="text-right">
                        <p className="font-headline text-lg font-bold text-white">{match.result?.score || '--'}</p>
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
            </section>
          </>
        ) : null}
      </AsyncState>
    </main>
  );
};

export default History;
