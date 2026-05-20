import React, { useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectCartItems, removeFromCart, clearCart } from '../store/cartSlice';
import html2canvas from 'html2canvas';

const Cart = () => {
  const items = useSelector(selectCartItems);
  const dispatch = useDispatch();
  const cartRef = useRef(null);

  const handleRemove = (id) => {
    dispatch(removeFromCart(id));
  };

  const handleClear = () => {
    dispatch(clearCart());
  };

  const downloadImage = async (elementId, filename) => {
    const element = document.getElementById(elementId);
    if (!element) return;
    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#0A0D14', // Match the app background
        scale: 2, // Higher quality
        useCORS: true,
        logging: false,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = filename;
      link.click();
    } catch (error) {
      console.error('Failed to generate image:', error);
    }
  };

  const handleGenerateCartImage = () => {
    downloadImage('cart-container-capture', 'proxi-ticket.png');
  };

  const handleGenerateMatchImage = (matchId, teams) => {
    downloadImage(`match-ticket-${matchId}`, `proxi-${teams}.png`);
  };

  return (
    <div className="min-h-screen px-4 pb-32 pt-28 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2 font-headline uppercase tracking-wide">
            Mon Ticket
          </h1>
          <p className="text-sm text-[#94a3b8]">
            {items.length === 0 ? 'Aucun match sélectionné' : `${items.length} match(s) sélectionné(s)`}
          </p>
        </div>
        {items.length > 0 && (
          <div className="flex gap-3">
            <button
              onClick={handleClear}
              className="flex items-center justify-center h-10 w-10 bg-white/5 hover:bg-red-500/20 text-red-400 rounded-full transition-colors border border-red-500/10"
              title="Vider le ticket"
            >
              <span className="material-symbols-outlined text-[18px]">delete</span>
            </button>
            <button
              onClick={handleGenerateCartImage}
              className="px-5 h-10 bg-[#10B981] hover:bg-[#059669] text-[#0A0D14] font-bold text-sm tracking-wider uppercase rounded-full transition-colors flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Exporter Tout
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-white/5 border border-white/10 rounded-[24px]">
          <span className="material-symbols-outlined text-[48px] text-white/20 mb-4">shopping_cart</span>
          <p className="text-white/60 mb-6">Ajoutez des matchs depuis la page Matches pour créer votre ticket.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main ticket capture area */}
          <div 
            id="cart-container-capture" 
            ref={cartRef}
            className="bg-[#0b1326] p-6 rounded-[24px] border border-white/5 shadow-2xl relative overflow-hidden"
          >
            {/* Watermark / Branding hidden offscreen or subtle */}
            <div className="absolute top-4 right-6 opacity-20 text-right pointer-events-none">
              <span className="block text-[10px] font-bold tracking-[0.2em] text-[#10B981]">FOOTBALL</span>
              <span className="block text-2xl font-headline font-bold uppercase tracking-[0.1em] text-white">ARCHITECT</span>
            </div>
            
            <div className="mb-6 border-b border-white/10 pb-4">
              <h2 className="text-[#10B981] font-bold uppercase tracking-[0.15em] text-xs">Pari Combiné</h2>
              <p className="mt-1 text-white font-medium">Ticket du jour</p>
            </div>

            <div className="space-y-4 relative z-10">
              {items.map((item) => (
                <div 
                  key={item.id} 
                  id={`match-ticket-${item.id}`} // Single match capture area
                  className="bg-[#121c33] border border-white/5 rounded-[16px] p-4 relative"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="text-[10px] font-bold tracking-[0.1em] text-[#94a3b8] mb-1">
                        {item.match?.competition?.name || 'CHAMPIONS LEAGUE'}
                      </div>
                      <div className="text-base font-semibold text-white">
                        {item.match?.homeTeam?.name} <span className="text-[#10B981] mx-1">vs</span> {item.match?.awayTeam?.name}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg border border-white/5">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold uppercase tracking-widest text-[#64748B] mb-1">PRÉDICTION</span>
                      <span className="text-sm font-bold text-[#10B981]">{item.optionLabel}</span>
                    </div>
                  </div>
                  
                  {/* Branding for single ticket export (only really visible on export if styled right, or let's keep it visible) */}
                  <div className="mt-4 flex justify-between items-end">
                     <div>
                       <span className="text-[8px] text-[#64748B] tracking-wider uppercase">Analysé par</span>
                       <div className="text-[10px] text-white font-bold tracking-widest flex items-center gap-1 mt-0.5">
                         <span className="material-symbols-outlined text-[12px] text-[#10B981]">rocket_launch</span>
                         FOOTBALL ARCHITECT
                       </div>
                     </div>
                     {/* Actions (Not rendered on canvas since canvas captures as is, but html2canvas doesn't execute hover. Actually, we might want to hide buttons in canvas. We can use a data-html2canvas-ignore attribute for elements we don't want to capture). */}
                     <div className="flex gap-2" data-html2canvas-ignore="true">
                        <button 
                          onClick={() => handleRemove(item.id)}
                          className="bg-white/5 hover:bg-red-500/20 text-[#64748B] hover:text-red-400 p-2 rounded-full transition-colors flex items-center justify-center"
                          title="Supprimer"
                        >
                          <span className="material-symbols-outlined text-[16px]">close</span>
                        </button>
                        <button 
                          onClick={() => handleGenerateMatchImage(item.id, `${item.match?.homeTeam?.name}-vs-${item.match?.awayTeam?.name}`.replace(/\s+/g, '-').toLowerCase())}
                          className="bg-[#10B981]/10 hover:bg-[#10B981]/30 text-[#10B981] px-4 py-2 rounded-full transition-colors flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider"
                          title="Générer carte individuelle"
                        >
                          <span className="material-symbols-outlined text-[14px]">share</span>
                          Partager
                        </button>
                     </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Footer watermark for cart export */}
            <div className="mt-8 pt-4 border-t border-white/10 flex justify-between items-center text-[#64748B]">
               <div className="flex items-center gap-2">
                 <span className="material-symbols-outlined text-[#10B981] text-[18px]">verified</span>
                 <span className="text-xs uppercase tracking-widest font-bold">100% IA Analysis</span>
               </div>
               <span className="text-[10px] tracking-wider">www.football-architect.com</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
