const AsyncState = ({ loading, error, isEmpty, emptyTitle, emptyMessage, children }) => {
  if (loading) {
    return (
      <div className="rounded-3xl border border-white/8 bg-[#101a2d] p-6 text-center text-sm text-[#cbd5e1]">
        Chargement des données...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-[#ff7a73]/25 bg-[#2d1318] p-6 text-center">
        <p className="font-headline text-base font-bold text-white">Impossible de charger les données</p>
        <p className="mt-2 text-sm text-[#f5c2bf]">{error.response?.data?.message || error.data?.message || error.error || error.message || 'Erreur réseau'}</p>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="rounded-3xl border border-white/8 bg-[#101a2d] p-6 text-center">
        <p className="font-headline text-base font-bold text-white">{emptyTitle}</p>
        <p className="mt-2 text-sm text-[#94a3b8]">{emptyMessage}</p>
      </div>
    );
  }

  return children;
};

export default AsyncState;
