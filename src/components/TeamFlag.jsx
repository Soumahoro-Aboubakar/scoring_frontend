import { useState } from 'react';

const TeamFlag = ({ code, name, size = 32 }) => {
  const [error, setError] = useState(false);

  const initials = name
    ? name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()
    : '??';

  if (!code || error) {
    return (
      <div
        className="flex items-center justify-center rounded-full font-headline font-bold text-xs"
        style={{
          width: size,
          height: size,
          background: 'linear-gradient(135deg, var(--bg-secondary), var(--bg-card))',
          border: '1px solid var(--border)',
          color: 'var(--green)',
          fontSize: size * 0.3
        }}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={`https://flagcdn.com/w${Math.min(size * 2, 80)}/${code}.png`}
      alt={name}
      width={size}
      height={size * 0.75}
      onError={() => setError(true)}
      className="object-contain rounded-sm"
      style={{ width: size, height: size * 0.75 }}
    />
  );
};

export default TeamFlag;
