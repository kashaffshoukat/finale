import { useState } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import type { Design } from '../designs';
import { useCart } from '../cart';
import { formatPrice } from '../lib';

export function DesignCard({ design, index = 0 }: { design: Design; index?: number }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    add({
      id: design.id,
      name: design.title,
      price: design.price,
      image_url: design.image,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div
      className="reveal group relative bg-white/[0.04] rounded-2xl overflow-hidden border border-white/10 hover:border-[var(--neon-pink)]/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_30px_-10px_var(--neon-pink)]"
      style={{ transitionDelay: `${(index % 8) * 0.06}s` }}
    >
      <div className="relative aspect-square overflow-hidden bg-[#0a0a0f]">
        <img
          src={design.image}
          alt={design.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {design.badge && (
          <span className="absolute top-3 left-3 bg-[var(--neon-pink)] text-white text-xs font-bold px-3 py-1 rounded-full animate-fade-in-down">
            {design.badge}
          </span>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      <div className="p-4">
        <h3 className="text-white font-semibold text-sm lg:text-base truncate">{design.title}</h3>
        <p className="text-gray-400 text-xs mt-1 line-clamp-2 leading-relaxed">{design.description}</p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-[var(--neon-pink)] font-bold text-sm lg:text-base">{formatPrice(design.price)}</span>
          <button
            onClick={handleAdd}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
              added
                ? 'bg-green-500 text-white scale-105'
                : 'bg-[var(--neon-pink)]/15 text-[var(--neon-pink)] hover:bg-[var(--neon-pink)] hover:text-white hover:scale-105'
            }`}
          >
            {added ? <Check size={14} /> : <ShoppingBag size={14} />}
            {added ? 'Added' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
