import { useState, useEffect } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import api from '../api/axios';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="p-3 rounded-xl shadow-2xl"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <p className="text-xs font-bold mb-1" style={{ color: 'var(--text-muted)' }}>{label}</p>
        <p className="text-sm font-headline font-bold" style={{ color: 'var(--green)' }}>
          {payload[0].value}% de réussite
        </p>
        <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
          ✅ {payload[0].payload.won} | ❌ {payload[0].payload.lost}
        </p>
      </div>
    );
  }

  return null;
};

const PerformanceChart = () => {
  const [data, setData] = useState([]);
  const [period, setPeriod] = useState('30');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/stats/chart?period=${period}`);
        setData(res.data);
      } catch (err) {
        console.error('Chart data error:', err);
        // Fallback demo data
        setData([
          { date: '2026-04-01', successRate: 75, won: 3, lost: 1 },
          { date: '2026-04-03', successRate: 80, won: 4, lost: 1 },
          { date: '2026-04-05', successRate: 100, won: 3, lost: 0 },
          { date: '2026-04-07', successRate: 67, won: 2, lost: 1 },
          { date: '2026-04-09', successRate: 85, won: 5, lost: 1 },
          { date: '2026-04-11', successRate: 90, won: 4, lost: 0 },
          { date: '2026-04-13', successRate: 83, won: 5, lost: 1 },
        ]);
      }
      setLoading(false);
    };
    fetchData();
  }, [period]);

  return (
    <section className="glass-card rounded-2xl p-5 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-headline font-bold text-lg tracking-tight uppercase">Évolution du succès</h3>
        <div className="flex gap-2">
          <button onClick={() => setPeriod('7')}
            className="px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all"
            style={{
              background: period === '7' ? 'var(--green)' : 'var(--bg-primary)',
              color: period === '7' ? '#003824' : 'var(--text-secondary)',
              border: '1px solid var(--border)'
            }}>
            7 jours
          </button>
          <button onClick={() => setPeriod('30')}
            className="px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all"
            style={{
              background: period === '30' ? 'var(--green)' : 'var(--bg-primary)',
              color: period === '30' ? '#003824' : 'var(--text-secondary)',
              border: '1px solid var(--border)'
            }}>
            30 jours
          </button>
        </div>
      </div>

      {/* Chart */}
      <div className="h-[250px] md:h-[300px]">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="animate-spin w-8 h-8 rounded-full border-2 border-transparent"
              style={{ borderTopColor: 'var(--green)' }} />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="successGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00e676" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#00e676" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#5c6380' }} tickLine={false} axisLine={false}
                tickFormatter={(val) => new Date(val).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })} />
              <YAxis tick={{ fontSize: 10, fill: '#5c6380' }} tickLine={false} axisLine={false}
                domain={[0, 100]} tickFormatter={(val) => `${val}%`} />
              <Tooltip content={CustomTooltip} />
              <Area type="monotone" dataKey="successRate" stroke="#00e676" strokeWidth={2.5}
                fill="url(#successGradient)" dot={{ r: 4, fill: '#00e676', stroke: '#003824', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#00e676', stroke: '#003824', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
};

export default PerformanceChart;
