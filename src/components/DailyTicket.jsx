import { FaAward } from 'react-icons/fa6';

const DailyTicket = ({ tickets, totalConfidence }) => {
  // Demo fallback
  const demoTickets = [
    { homeTeam: { name: 'LIV' }, awayTeam: { name: 'CHE' }, predictions: { safe: { label: 'GG' } } },
    { homeTeam: { name: 'BAR' }, awayTeam: { name: 'PSG' }, predictions: { safe: { label: 'O 1.5' } } },
    { homeTeam: { name: 'MIL' }, awayTeam: { name: 'INT' }, predictions: { safe: { label: 'Home Win' } } },
    { homeTeam: { name: 'DOR' }, awayTeam: { name: 'ATM' }, predictions: { safe: { label: 'O 2.5' } } },
  ];

  const displayTickets = tickets && tickets.length > 0 ? tickets : demoTickets;

  return (
    <section className="relative overflow-hidden rounded-[20px] pointer-events-auto"
      style={{
        background: 'linear-gradient(145deg, #102A24 0%, #0D1621 100%)',
        border: '1px solid rgba(29, 206, 138, 0.15)'
      }}>

      <div className="relative z-10 px-[20px] pt-6 pb-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="font-headline text-[20px] font-bold tracking-tight mb-[2px]" style={{ color: 'var(--green)' }}>
              Ticket of the Day
            </h2>
            <p className="text-[9px] uppercase font-bold tracking-[0.1em]" style={{ color: 'var(--text-secondary)' }}>
              AGGREGATED CONFIDENCE: {totalConfidence || 88}%
            </p>
          </div>
          <div className="w-[42px] h-[42px] rounded-[14px] flex items-center justify-center shrink-0"
            style={{ background: 'var(--green)', color: '#0A0D14' }}>
            <FaAward size={20} />
          </div>
        </div>

        {/* Ticket items */}
        <div className="space-y-[18px] mb-[26px] px-1">
          {displayTickets.map((match, i) => (
            <div key={i} className="flex justify-between items-center text-[14px] font-semibold text-white tracking-wide">
              <span>{match.homeTeam?.name} vs {match.awayTeam?.name}</span>
              <span className="text-[13px]" style={{ color: 'var(--green)' }}>{match.predictions?.safe?.label}</span>
            </div>
          ))}
        </div>

        {/* Button Override using ARCHITECT's exact green CTA */}
        <button className="w-full font-bold tracking-wide rounded-[12px] py-[16px] transition-transform active:scale-[0.98]"
          style={{ background: 'var(--green)', color: '#0A0D14', fontSize: '14px' }}>
          Unlock Premium Multiplier
        </button>
      </div>
    </section>
  );
};

export default DailyTicket;

