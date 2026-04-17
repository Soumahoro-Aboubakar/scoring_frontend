import { FaTelegram, FaTiktok, FaWhatsapp, FaCopy, FaCheck } from 'react-icons/fa6';
import { useState } from 'react';

const ShareButtons = ({ text, compact = false }) => {
  const [copied, setCopied] = useState(false);
  const url = window.location.href;
  const shareText = text || 'Découvrez ARCHITECT - Prédictions sportives intelligentes !';

  const handleCopy = () => {
    navigator.clipboard.writeText(`${shareText}\n${url}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText + '\n' + url)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`;

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
          className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
          style={{ background: 'rgba(37, 211, 102, 0.15)', color: '#25D366' }}>
          <FaWhatsapp size={14} />
        </a>
        <a href={telegramUrl} target="_blank" rel="noopener noreferrer"
          className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
          style={{ background: 'rgba(0, 136, 204, 0.15)', color: '#0088CC' }}>
          <FaTelegram size={14} />
        </a>
        <button onClick={handleCopy}
          className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
          style={{ background: 'var(--grey-bg)', color: copied ? 'var(--green)' : 'var(--grey)' }}>
          {copied ? <FaCheck size={14} /> : <FaCopy size={14} />}
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-white text-xs font-bold uppercase tracking-wider transition-all hover:opacity-90"
        style={{ background: '#25D366' }}>
        <FaWhatsapp size={16} /> WhatsApp
      </a>
      <a href={telegramUrl} target="_blank" rel="noopener noreferrer"
        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-white text-xs font-bold uppercase tracking-wider transition-all hover:opacity-90"
        style={{ background: '#0088CC' }}>
        <FaTelegram size={16} /> Telegram
      </a>
      <button onClick={handleCopy}
        className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: copied ? 'var(--green)' : 'var(--text-secondary)' }}>
        {copied ? <FaCheck size={16} /> : <FaCopy size={16} />}
      </button>
    </div>
  );
};

export default ShareButtons;
