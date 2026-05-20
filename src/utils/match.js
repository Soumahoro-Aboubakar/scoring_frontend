export const formatMatchDate = (date, locale = 'fr-FR') =>
  new Date(date).toLocaleDateString(locale, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });

export const formatFullMatchDate = (date, locale = 'fr-FR') =>
  new Date(date).toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export const getResultTheme = (status) => {
  if (status === 'won') return { label: 'Gagné', color: '#10b981', surface: 'rgba(16,185,129,0.18)', text: '#003824' };
  if (status === 'lost') return { label: 'Perdu', color: '#ff7a73', surface: 'rgba(255,122,115,0.18)', text: '#79000e' };
  if (status === 'notbet') return { label: 'No Bet', color: '#94a3b8', surface: 'rgba(148,163,184,0.18)', text: '#e2e8f0' };
  return { label: 'À venir', color: '#ee9800', surface: 'rgba(238,152,0,0.18)', text: '#ffddb8' };
};

export const getRecommendationTheme = (recommendationType) => {
  if (recommendationType === 'V') return { label: 'V', title: 'Victoire', color: '#10b981' };
  if (recommendationType === 'N') return { label: 'N', title: 'Nul', color: '#ee9800' };
  if (recommendationType === 'VN') return { label: 'VN', title: 'Victoire ou Nul', color: '#4edea3' };
  return { label: 'ALT', title: 'Autre', color: '#8b9bb8' };
};

export const buildMatchReasons = (match) => {
  const reasons = [];

  const primary = match?.predictions?.primary || match?.predictions?.safe;
  const secondary = match?.predictions?.secondary || match?.predictions?.risky;

  if (primary?.confidence) {
    reasons.push(`Confiance algorithmique estimée à ${primary.confidence}%.`);
  }

  if (secondary?.label) {
    reasons.push(`Option secondaire: ${secondary.label} avec ${secondary.confidence || 0}% de confiance.`);
  }

  if (match?.predictions?.exactScore?.label) {
    reasons.push(`Score exact projeté: ${match.predictions.exactScore.label}.`);
  }

  if (match?.predictions?.goalEstimate?.label) {
    reasons.push(match.predictions.goalEstimate.label);
  }

  if (match?.odds) {
    reasons.push(`Cote proposée: ${match.odds.toFixed(2)}.`);
  }

  if (match?.recommendationLabel) {
    reasons.push(`Option recommandée: ${match.recommendationLabel}.`);
  }

  if (match?.predictions?.analysis?.summary) {
    reasons.push(match.predictions.analysis.summary);
  }

  if (match?.explanation) {
    const segments = match.explanation
      .split(/(?<=[.!?])\s+/)
      .map((segment) => segment.trim())
      .filter(Boolean);

    reasons.push(...segments.slice(0, 3));
  }

  return reasons.length ? reasons : ['Analyse indisponible pour ce match.'];
};
