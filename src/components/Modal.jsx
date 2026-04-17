import { useEffect } from 'react';

const Modal = ({ open, title, onClose, children, width = 'max-w-3xl' }) => {
  useEffect(() => {
    if (!open) return undefined;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-[#020817]/80 p-4 backdrop-blur-md md:items-center" onClick={onClose}>
      <div
        className={`glass-card w-full ${width} max-h-[88vh] overflow-hidden rounded-[28px] border border-white/8 bg-[#08111f]/95 shadow-[0_30px_80px_rgba(0,0,0,0.45)]`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4 md:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#7dd3a7]">Analyse</p>
            <h2 className="font-headline text-lg font-bold text-white">{title}</h2>
          </div>
          <button
            type="button"
            aria-label="Fermer la fenêtre"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/6 text-[#c7d2fe] transition hover:bg-white/10"
            onClick={onClose}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="max-h-[calc(88vh-82px)] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
