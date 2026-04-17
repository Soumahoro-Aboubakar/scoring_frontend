import { useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from './Modal';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useAsyncData } from '../hooks/useAsyncData';
import { getMatches } from '../services/matches';
import { formatMatchDate, getRecommendationTheme } from '../utils/match';

const SearchModal = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 350);

  const { data, loading, error } = useAsyncData(
    () => getMatches({ search: debouncedQuery.trim(), limit: 8 }),
    [debouncedQuery],
    { immediate: open && debouncedQuery.trim().length >= 2, initialData: { matches: [] } }
  );

  const matches = data?.matches || [];
  const showEmpty = debouncedQuery.trim().length >= 2 && !loading && matches.length === 0 && !error;

  return (
    <Modal open={open} title="Recherche de matchs" onClose={onClose} width="max-w-2xl">
      <div className="space-y-5 p-5 md:p-6">
        <div className="rounded-2xl border border-white/8 bg-[#0d1728] px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#7dd3a7]">search</span>
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher une équipe, une compétition, une option..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-[#64748b]"
            />
          </div>
        </div>

        {query.trim().length < 2 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-[#0d1728] p-6 text-center text-sm text-[#94a3b8]">
            Saisissez au moins 2 caractères pour lancer une recherche dynamique.
          </div>
        ) : null}

        {loading ? (
          <div className="rounded-2xl border border-white/8 bg-[#0d1728] p-6 text-center text-sm text-[#cbd5e1]">
            Recherche en cours...
          </div>
        ) : null}

        {error ? (
          <div className="rounded-2xl border border-[#ff7a73]/25 bg-[#2d1318] p-6 text-center text-sm text-[#f5c2bf]">
            {error.response?.data?.message || error.message}
          </div>
        ) : null}

        {showEmpty ? (
          <div className="rounded-2xl border border-white/8 bg-[#0d1728] p-6 text-center">
            <p className="font-headline text-base font-bold text-white">Aucun résultat trouvé</p>
            <p className="mt-2 text-sm text-[#94a3b8]">Essayez un autre nom d’équipe, de compétition ou une autre option.</p>
          </div>
        ) : null}

        {matches.length > 0 ? (
          <div className="space-y-3">
            {matches.map((match) => {
              const recommendation = getRecommendationTheme(match.recommendationType);

              return (
                <Link
                  key={match._id}
                  to={`/matches/${match._id}`}
                  onClick={onClose}
                  className="flex items-center justify-between rounded-2xl border border-white/8 bg-[#0d1728] p-4 transition hover:border-[#4edea3]/40 hover:bg-[#101d33]"
                >
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7b8aa5]">
                      {match.competition?.name} • {formatMatchDate(match.matchDate)}
                    </p>
                    <h3 className="mt-1 font-headline text-lg font-bold text-white">
                      {match.homeTeam?.name} vs {match.awayTeam?.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#cbd5e1]">{match.predictions?.safe?.label}</p>
                  </div>
                  <div
                    className="rounded-full px-3 py-1 text-xs font-bold uppercase"
                    style={{ background: `${recommendation.color}22`, color: recommendation.color }}
                  >
                    {recommendation.label}
                  </div>
                </Link>
              );
            })}
          </div>
        ) : null}
      </div>
    </Modal>
  );
};

export default SearchModal;
