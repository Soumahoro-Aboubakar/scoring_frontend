import { Link, useParams } from 'react-router-dom';
import AsyncState from '../components/AsyncState';
import { useAsyncData } from '../hooks/useAsyncData';
import { getMatchDetails } from '../services/matches';
import { buildMatchReasons, formatFullMatchDate, getRecommendationTheme, getResultTheme } from '../utils/match';

const MatchDetails = () => {
  const { matchId } = useParams();
  const { data, loading, error } = useAsyncData(() => getMatchDetails(matchId), [matchId]);

  const reasons = buildMatchReasons(data);
  const recommendation = getRecommendationTheme(data?.recommendationType);
  const result = getResultTheme(data?.result?.status);

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 pb-28 pt-24 md:px-6 md:pb-10">
      <Link to="/matches" className="inline-flex items-center gap-2 text-sm font-bold text-[#7dd3a7]">
        <span className="material-symbols-outlined text-base">arrow_back</span>
        Retour à la liste
      </Link>

      <AsyncState
        loading={loading}
        error={error}
        isEmpty={!loading && !error && !data}
        emptyTitle="Match introuvable"
        emptyMessage="Ce match n’existe pas ou n’est plus disponible."
      >
        {data ? (
          <>
            <section className="rounded-[32px] border border-white/8 bg-[linear-gradient(135deg,#08111f_0%,#10203a_100%)] p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">{data.competition.name}</p>
                  <h1 className="mt-2 font-headline text-3xl font-bold text-white md:text-4xl">
                    {data.homeTeam.name} vs {data.awayTeam.name}
                  </h1>
                  <p className="mt-3 text-sm text-[#a6b4ca]">
                    {formatFullMatchDate(data.matchDate)} • {data.matchTime}
                  </p>
                </div>
                <div className="flex gap-3">
                  <span
                    className="rounded-full px-4 py-2 text-sm font-bold uppercase"
                    style={{ background: `${recommendation.color}22`, color: recommendation.color }}
                  >
                    {recommendation.title}
                  </span>
                  <span
                    className="rounded-full px-4 py-2 text-sm font-bold uppercase"
                    style={{ background: result.surface, color: result.color }}
                  >
                    {result.label}
                  </span>
                </div>
              </div>
            </section>

            <section className="grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
              <article className="rounded-[28px] border border-white/8 bg-[#0d1728] p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Option proposée</p>
                <h2 className="mt-3 font-headline text-3xl font-bold text-white">{data.predictions.safe.label}</h2>
                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl bg-[#101b2f] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7b8aa5]">Confiance</p>
                    <p className="mt-2 font-headline text-3xl font-bold text-[#7dd3a7]">{data.predictions.safe.confidence}%</p>
                  </div>
                  <div className="rounded-2xl bg-[#101b2f] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7b8aa5]">Cote</p>
                    <p className="mt-2 font-headline text-3xl font-bold text-white">{data.odds.toFixed(2)}</p>
                  </div>
                  {data.result?.score ? (
                    <div className="rounded-2xl bg-[#101b2f] p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7b8aa5]">Score final</p>
                      <p className="mt-2 font-headline text-3xl font-bold text-white">{data.result.score}</p>
                    </div>
                  ) : null}
                </div>
              </article>

              <article className="rounded-[28px] border border-white/8 bg-[#0d1728] p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Pourquoi cette option</p>
                <h2 className="mt-2 font-headline text-2xl font-bold text-white">
                  Explication claire de la recommandation {recommendation.label}
                </h2>
                <div className="mt-5 space-y-3">
                  {reasons.map((reason, index) => (
                    <div key={`${index}-${reason}`} className="flex gap-3 rounded-2xl bg-[#101b2f] p-4">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#10b981]/18 text-sm font-bold text-[#7dd3a7]">
                        {index + 1}
                      </div>
                      <p className="text-sm leading-6 text-[#d5deea]">{reason}</p>
                    </div>
                  ))}
                </div>
              </article>
            </section>
          </>
        ) : null}
      </AsyncState>
    </main>
  );
};

export default MatchDetails;
