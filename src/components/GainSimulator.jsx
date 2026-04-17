import { useState } from 'react';
import { FaCalculator } from 'react-icons/fa6';

const GainSimulator = ({ matches }) => {
  const [amount, setAmount] = useState(1000);

  // Calculate combined odds from all visible matches with safe predictions
  const safeMatches = (matches || []).filter(m => m.predictions?.safe?.confidence >= 70 && m.result?.status === 'pending');
  const combinedOdds = safeMatches.length > 0
    ? safeMatches.reduce((acc, m) => acc * (m.odds || 1.5), 1)
    : 1;

  const potentialGain = (amount * combinedOdds).toFixed(0);
  const profit = (potentialGain - amount).toFixed(0);

  return (
    <section className="rounded-2xl overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #003824, #002113)',
        border: '1px solid rgba(0, 230, 118, 0.2)'
      }}>
      <div className="p-5 md:p-8 relative">
        {/* Decorative */}
        <div className="absolute right-4 top-4 opacity-10">
          <FaCalculator size={64} />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-5">
            <FaCalculator style={{ color: 'var(--green)' }} />
            <h3 className="font-headline font-bold uppercase tracking-tight">Simulateur de Gains</h3>
          </div>

          {/* Amount input */}
          <div className="mb-5">
            <label className="text-[10px] font-bold uppercase tracking-wider opacity-60 mb-2 block">
              Montant à miser (FCFA)
            </label>
            <div className="flex items-center rounded-xl overflow-hidden"
              style={{ background: 'rgba(0, 230, 118, 0.08)', border: '1px solid rgba(0, 230, 118, 0.2)' }}>
              <span className="px-4 text-sm font-bold" style={{ color: 'var(--green)' }}>FCFA</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Math.max(0, parseInt(e.target.value) || 0))}
                className="flex-1 bg-transparent border-none focus:outline-none py-3 text-lg font-headline font-bold text-white"
                min="0"
              />
            </div>
          </div>

          {/* Quick amounts */}
          <div className="flex gap-2 mb-5 flex-wrap">
            {[500, 1000, 2000, 5000, 10000].map(val => (
              <button key={val} onClick={() => setAmount(val)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                style={{
                  background: amount === val ? 'var(--green)' : 'rgba(0, 230, 118, 0.08)',
                  color: amount === val ? '#003824' : 'var(--green)',
                  border: '1px solid rgba(0, 230, 118, 0.2)'
                }}>
                {val.toLocaleString()}
              </button>
            ))}
          </div>

          {/* Results */}
          <div className="p-4 rounded-xl" style={{ background: 'rgba(0, 0, 0, 0.2)', border: '1px solid rgba(0, 230, 118, 0.1)' }}>
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">Cote combinée</span>
              <span className="font-headline font-bold" style={{ color: 'var(--green)' }}>
                {combinedOdds.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">Matchs inclus</span>
              <span className="font-headline font-bold">{safeMatches.length}</span>
            </div>
            <div className="h-px my-3" style={{ background: 'rgba(0, 230, 118, 0.1)' }} />
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">Gain potentiel</span>
              <span className="font-headline text-2xl font-bold" style={{ color: 'var(--green)' }}>
                {parseInt(potentialGain).toLocaleString()} FCFA
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">Bénéfice net</span>
              <span className="text-sm font-headline font-bold" style={{ color: 'var(--green)' }}>
                +{parseInt(profit).toLocaleString()} FCFA
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GainSimulator;
