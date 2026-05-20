import { Link, useParams } from 'react-router-dom';
import AsyncState from '../components/AsyncState';
import { useGetMatchDetailsQuery } from '../store/apiSlice';
import { buildMatchReasons, formatFullMatchDate, getRecommendationTheme, getResultTheme } from '../utils/match';

const MatchDetails = () => {
  const { matchId } = useParams();
  const { data, isLoading: loading, error } = useGetMatchDetailsQuery(matchId, { skip: !matchId });

  const reasons = buildMatchReasons(data);
  const recommendation = getRecommendationTheme(data?.recommendationType);
  const result = getResultTheme(data?.result?.status);
  const predictions = data?.predictions || {};
  const primary = predictions.primary || predictions.safe || {};
  const secondary = predictions.secondary || predictions.risky || {};
  const exactScore = predictions.exactScore || {};
  const goalEstimate = predictions.goalEstimate || {};
  const probabilities = predictions.probabilities || {};
  const tacticalProfile = predictions.tacticalProfile || {};
  const analysis = predictions.analysis || {};
  const validation = data?.validation || {};
  const validationItems = [
    { label: 'Option principale', value: validation.primaryCorrect },
    { label: 'Option secondaire', value: validation.secondaryCorrect },
    { label: 'Score exact', value: validation.exactScoreCorrect },
    { label: 'Partiel', value: validation.partialCorrect },
  ];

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

            {validation.checkedAt ? (
              <section className="rounded-[28px] border border-white/8 bg-[#0d1728] p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Validation automatique</p>
                    <h2 className="mt-1 font-headline text-2xl font-bold text-white">
                      {validation.exactScoreCorrect ? 'Score exact validé' : validation.primaryCorrect ? 'Prédiction validée' : 'Prédiction échouée'}
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9fb0c7]">{validation.summary}</p>
                  </div>
                  <div className="rounded-2xl bg-[#101b2f] px-4 py-3 text-right">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7b8aa5]">Fiabilité</p>
                    <p className="mt-1 font-headline text-2xl font-bold text-[#7dd3a7]">{validation.confidenceScore || 0}%</p>
                  </div>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-4">
                  {validationItems.map((item) => (
                    <div key={item.label} className="rounded-2xl bg-[#101b2f] p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7b8aa5]">{item.label}</p>
                      <p className={`mt-2 font-bold ${item.value ? 'text-[#7dd3a7]' : 'text-[#ff7a73]'}`}>
                        {item.value ? 'Validé' : 'Échoué'}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
              <article className="rounded-[28px] border border-white/8 bg-[#0d1728] p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Option principale</p>
                <h2 className="mt-3 font-headline text-3xl font-bold text-white">{primary.label}</h2>
                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl bg-[#101b2f] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7b8aa5]">Confiance</p>
                    <p className="mt-2 font-headline text-3xl font-bold text-[#7dd3a7]">{primary.confidence}%</p>
                  </div>
                  <div className="rounded-2xl bg-[#101b2f] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7b8aa5]">Option secondaire</p>
                    <p className="mt-2 text-lg font-bold text-white">{secondary.label || 'Non définie'}</p>
                    <p className="mt-1 text-sm text-[#7dd3a7]">{secondary.confidence || 0}% de confiance</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#101b2f] p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7b8aa5]">Score exact</p>
                      <p className="mt-2 font-headline text-3xl font-bold text-white">{exactScore.label || '--'}</p>
                      <p className="mt-1 text-xs text-[#9fb0c7]">{exactScore.confidence || 0}%</p>
                    </div>
                    <div className="rounded-2xl bg-[#101b2f] p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7b8aa5]">Buts estimés</p>
                      <p className="mt-2 text-lg font-bold text-white">{goalEstimate.label}</p>
                      <p className="mt-1 text-xs text-[#9fb0c7]">Clean sheet {goalEstimate.cleanSheetProbability || 0}%</p>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#101b2f] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7b8aa5]">Cote</p>
                    <p className="mt-2 font-headline text-3xl font-bold text-white">{Number(data.odds || 0).toFixed(2)}</p>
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
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Analyse détaillée</p>
                <h2 className="mt-2 font-headline text-2xl font-bold text-white">
                  Logique de la recommandation {recommendation.label}
                </h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    ['Domicile', tacticalProfile.home],
                    ['Extérieur', tacticalProfile.away],
                  ].map(([label, profile]) => (
                    <div key={label} className="rounded-2xl bg-[#101b2f] p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7b8aa5]">Profil {label}</p>
                      <p className="mt-2 font-bold text-white">{profile?.label || profile?.type || 'Équilibrée'}</p>
                      <p className="mt-2 text-xs leading-5 text-[#9fb0c7]">{profile?.explanation}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {[
                    ['1', probabilities.homeWin, 'Domicile'],
                    ['N', probabilities.draw, 'Nul'],
                    ['2', probabilities.awayWin, 'Extérieur'],
                  ].map(([label, value, title]) => (
                    <div key={label} className="rounded-2xl bg-[#101b2f] p-4 text-center">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7b8aa5]">{title}</p>
                      <p className="mt-2 font-headline text-2xl font-bold text-[#7dd3a7]">{value || 0}%</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 space-y-3">
                  {[analysis.logic, analysis.statistics, analysis.recentForm, analysis.offensivePower, analysis.defensiveStability, analysis.trends, analysis.risks, ...reasons]
                    .filter(Boolean)
                    .slice(0, 9)
                    .map((reason, index) => (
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
