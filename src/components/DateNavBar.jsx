import { useRef } from 'react';

const DateNavBar = ({ dates, selectedDate, onSelectDate }) => {
  const scrollRef = useRef(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const formatDateLabel = (dateStr) => {
    const date = new Date(dateStr);
    const diff = Math.round((date - today) / (1000 * 60 * 60 * 24));
    if (diff === 0) return "TODAY";
    if (diff === 1) return "TMRW";
    // Return standard short day name in English to match design
    return date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  };

  const formatDay = (dateStr) => {
    return new Date(dateStr).getDate().toString().padStart(2, '0');
  };

  // Generate last 14 days if no dates provided
  const displayDates = dates && dates.length > 0 ? dates : Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today);
    // Let's generate from today forward instead of backward for this demo
    d.setDate(d.getDate() + i);
    return d.toISOString().split('T')[0];
  });

  return (
    <div className="relative mx-[-20px] px-5 overflow-hidden">
      <div className="flex gap-3 overflow-x-auto no-scrollbar scroll-smooth snap-x" ref={scrollRef}>
        {displayDates.map((dateStr) => {
          const isSelected = selectedDate === dateStr || (!selectedDate && dateStr === displayDates[0]);
          return (
            <button key={dateStr}
              onClick={() => onSelectDate && onSelectDate(dateStr)}
              className="flex flex-col items-center justify-center w-[74px] h-[82px] rounded-[18px] transition-all shrink-0 snap-start active:scale-[0.98]"
              style={{
                background: 'var(--bg-secondary)', // dark slate card bg
                border: isSelected ? '1.5px solid var(--green)' : '1.5px solid transparent',
              }}>
              <span className="text-[10px] font-bold tracking-widest opacity-80 mb-1"
                style={{ color: isSelected ? 'var(--green)' : 'var(--text-secondary)' }}>
                {formatDateLabel(dateStr)}
              </span>
              <span className="font-headline font-bold text-[22px]"
                style={{ color: isSelected ? 'var(--green)' : 'var(--text-primary)' }}>
                {formatDay(dateStr)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DateNavBar;
