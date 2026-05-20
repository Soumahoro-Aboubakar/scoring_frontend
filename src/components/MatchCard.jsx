import { useDispatch, useSelector } from 'react-redux';
import { addToCart, selectIsMatchInCart } from '../store/cartSlice';

const MatchCard = ({ match, format = 'card', index = 0 }) => {
  const dispatch = useDispatch();
  // format can be 'card' (for Top Matches carousel) or 'list' (for Recent Feed)

  const defaultMatch = {
    homeTeam: { name: 'Real Madrid', code: 'RMD' },
    awayTeam: { name: 'Manchester City', code: 'MCI' },
    predictions: { safe: { label: 'Over 2.5 Goals', confidence: 94 } },
  };

  const data = match || defaultMatch;
  const isSafe = (data.predictions?.safe?.confidence || 90) >= 80;
  
  // Make up a default matchId if none exists
  const matchId = data._id || `dummy-${index}`;
  const inCart = useSelector(selectIsMatchInCart(matchId));

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart({ 
      match: { ...data, _id: matchId }, 
      option: 'safe', 
      optionLabel: data.predictions?.safe?.label || 'Over 2.5 Goals' 
    }));
  };

  // Use index to simulate Risky badge for the second card (Arsenal vs Bayern) like in image
  const cardBadgeType = index === 1 ? 'risky' : 'safe';

  if (format === 'list') {
    const isSafeStatus = data.status === 'SAFE';
    const isRiskyStatus = data.status === 'RISKY';
    let lineColor = 'var(--text-muted)';
    if (isSafeStatus) lineColor = 'var(--green)';
    if (isRiskyStatus) lineColor = 'var(--red)';

    let statusColor = 'var(--text-muted)';
    if (isSafeStatus) statusColor = 'var(--green)';
    if (isRiskyStatus) statusColor = 'var(--red)';

    return (
      <div className="flex items-center justify-between p-4 rounded-[16px] mb-3 relative overflow-hidden"
        style={{ background: 'var(--bg-secondary)', border: '1px solid rgba(255,255,255,0.02)' }}>
        
        {/* Status indicator line on the left side */}
        <div className="absolute left-0 top-[20%] bottom-[20%] w-[4px] rounded-r-lg" style={{ background: lineColor }} />
        
        <div className="pl-3">
          <span className="text-[10px] font-bold font-headline tracking-[0.1em] block mb-1 uppercase" style={{ color: 'var(--text-muted)' }}>
            {data.competition?.name || 'CHAMPIONS LEAGUE'}
          </span>
          <span className="font-semibold text-[14px] tracking-wide text-white">
            {data.homeTeam?.name} vs {data.awayTeam?.name}
          </span>
        </div>
        
        <div className="text-right">
          <div className="flex justify-end gap-3 text-[9px] font-bold tracking-[0.1em] uppercase text-[#5A6278] mb-[6px]">
            <span>Finished</span>
            <span>STATUS</span>
          </div>
          <div className="flex items-center justify-end gap-[18px]">
            <span className="font-headline font-bold text-[14px] tracking-wide text-white">{data.result?.score || '2 - 1'}</span>
            <span className="font-headline font-bold text-[11px] tracking-widest pl-2" style={{ color: statusColor }}>
              {data.status || (isSafe ? 'SAFE' : 'RISKY')}
            </span>
            <button 
              onClick={handleAddToCart}
              disabled={inCart}
              className={`ml-2 flex items-center justify-center p-1.5 rounded-full transition-colors ${
                inCart ? 'bg-[#10B981] text-white' : 'bg-white/10 text-[#64748B] hover:text-white hover:bg-white/20'
              }`}
              title="Ajouter au ticket"
            >
              <span className="material-symbols-outlined text-[16px]">{inCart ? 'check' : 'add_shopping_cart'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[230px] shrink-0 rounded-[20px] overflow-hidden flex flex-col justify-between" 
      style={{ minHeight: '190px', background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.02)' }}>
      
      {/* Target Badge & Confidence */}
      <div className="flex justify-between items-center px-[18px] pt-4 pb-2">
        {cardBadgeType === 'safe' ? (
          <span className="bg-[#1DCE8A] text-[#0A0D14] text-[10px] font-bold tracking-widest px-3 py-1.5 rounded-full uppercase">
            SAFE
          </span>
        ) : (
          <span className="bg-[#FF6B6B] text-[#0A0D14] text-[10px] font-bold tracking-widest px-3 py-1.5 rounded-full uppercase">
            RISKY
          </span>
        )}
        <span className="font-headline text-[16px] font-bold tracking-wide" style={{ color: 'var(--green)' }}>
          {data.predictions?.safe?.confidence || data.confidence || 94}%
        </span>
      </div>

      {/* Teams Info */}
      <div className="px-[18px] py-2 flex-col space-y-[10px]">
        <div className="flex justify-between items-center">
          <span className="text-[14px] font-semibold text-white tracking-wide">{data.homeTeam?.name}</span>
          <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>Home</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[14px] font-semibold text-white tracking-wide">{data.awayTeam?.name}</span>
          <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>Away</span>
        </div>
      </div>

      {/* Prediction Footer Block */}
      <div className="mx-3 mb-3 mt-1 px-4 py-3 rounded-[12px] flex justify-between items-center" 
        style={{ background: 'rgba(0,0,0,0.18)' }}>
        <div>
          <span className="text-[9px] font-bold tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>PREDICTION</span>
          <span className="block text-[13px] font-bold tracking-wide" style={{ color: 'var(--green)' }}>
            {data.predictions?.safe?.label || 'Over 2.5 Goals'}
          </span>
        </div>
        <button 
          onClick={handleAddToCart}
          disabled={inCart}
          className={`flex items-center justify-center p-1.5 rounded-full transition-colors ${
            inCart ? 'bg-[#10B981] text-white' : 'bg-white/10 text-[#64748B] hover:text-white hover:bg-white/20'
          }`}
          title="Ajouter au ticket"
        >
          <span className="material-symbols-outlined text-[16px]">{inCart ? 'check' : 'add_shopping_cart'}</span>
        </button>
      </div>
    </div>
  );
};

export default MatchCard;
