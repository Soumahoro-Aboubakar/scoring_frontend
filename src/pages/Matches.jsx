import { Link, useSearchParams } from 'react-router-dom';
import AsyncState from '../components/AsyncState';
import { useGetMatchesQuery } from '../store/apiSlice';
import { formatMatchDate, getRecommendationTheme } from '../utils/match';

const Matches = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || 'all';
  const recommendation = searchParams.get('recommendation') || 'all';

  const { data, isLoading: loading, error } = useGetMatchesQuery({ limit: 50, status, recommendation });

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);

    if (value === 'all') next.delete(key);
    else next.set(key, value);

    setSearchParams(next);
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 pb-28 pt-24 md:px-6 md:pb-10">
      <section className="rounded-[32px] border border-white/8 bg-[linear-gradient(135deg,#08111f_0%,#10203a_100%)] p-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#7dd3a7]">Catalogue complet</p>
        <h1 className="mt-2 font-headline text-3xl font-bold text-white">Tous les matchs disponibles</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#a6b4ca]">
          Filtrez les matchs par statut ou par type de recommandation. Chaque ligne mène vers un écran de détail expliquant l’option proposée.
        </p>
      </section>

      <section className="flex flex-wrap gap-3">
        {[
          { key: 'status', value: 'all', label: 'Tous statuts' },
          { key: 'status', value: 'pending', label: 'À venir' },
          { key: 'status', value: 'completed', label: 'Terminés' },
          { key: 'recommendation', value: 'V', label: 'V' },
          { key: 'recommendation', value: 'N', label: 'N' },
          { key: 'recommendation', value: 'VN', label: 'VN' },
        ].map((item) => {
          const activeValue = item.key === 'status' ? status : recommendation;
          const active = activeValue === item.value;

          return (
            <button
              key={`${item.key}-${item.value}`}
              type="button"
              onClick={() => updateFilter(item.key, item.value)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                active ? 'bg-[#10b981] text-[#032919]' : 'bg-[#0d1728] text-[#9fb0c7] hover:bg-[#101d33]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </section>

      <AsyncState
        loading={loading}
        error={error}
        isEmpty={!loading && !error && !(data?.matches?.length)}
        emptyTitle="Aucun match trouvé"
        emptyMessage="Aucun match ne correspond aux filtres sélectionnés."
      >
        <div className="grid gap-4 md:grid-cols-2">
          {data?.matches?.map((match) => {
            const recommendation = getRecommendationTheme(match.recommendationType);

            return (
              <Link
                key={match._id}
                to={`/matches/${match._id}`}
                className="rounded-[28px] border border-white/8 bg-[#0d1728] p-5 transition hover:-translate-y-0.5 hover:border-[#4edea3]/35"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7b8aa5]">
                    {match.competition.name} • {formatMatchDate(match.matchDate)} • {match.matchTime}
                  </p>
                  <span
                    className="rounded-full px-3 py-1 text-[10px] font-bold uppercase"
                    style={{ background: `${recommendation.color}22`, color: recommendation.color }}
                  >
                    {recommendation.label}
                  </span>
                </div>
                <h2 className="mt-4 font-headline text-2xl font-bold text-white">
                  {match.homeTeam.name}
                  <span className="mx-2 text-[#5d728f]">vs</span>
                  {match.awayTeam.name}
                </h2>
                <div className="mt-5 rounded-2xl bg-[#101b2f] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#7b8aa5]">Option principale</p>
                  <p className="mt-2 text-sm font-semibold text-white">{match.predictions.primary?.label || match.predictions.safe.label}</p>
                  <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                    <div>
                      <span className="block text-[#94a3b8]">Confiance</span>
                      <span className="font-bold text-[#7dd3a7]">{match.predictions.primary?.confidence || match.predictions.safe.confidence}%</span>
                    </div>
                    <div>
                      <span className="block text-[#94a3b8]">Score</span>
                      <span className="font-bold text-white">{match.predictions.exactScore?.label || '--'}</span>
                    </div>
                    <div>
                      <span className="block text-[#94a3b8]">Secondaire</span>
                      <span className="font-bold text-white">{match.predictions.secondary?.label || match.predictions.risky?.label || '--'}</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </AsyncState>
    </main>
  );
};

export default Matches;
