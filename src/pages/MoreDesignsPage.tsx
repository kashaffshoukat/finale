import { useEffect } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { navigate } from '../router';
import { MORE_DESIGNS } from '../designs';
import { DesignCard } from '../components/DesignCard';
import { useReveal } from '../useReveal';

export function MoreDesignsPage() {
  useReveal();

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      {/* Back */}
      <button
        onClick={() => navigate('/')}
        className="inline-flex items-center gap-1.5 text-gray-400 hover:text-white text-sm font-medium mb-6 transition-colors animate-fade-in"
      >
        <ArrowLeft size={16} /> Back to Home
      </button>

      {/* Header */}
      <div className="text-center mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--neon-pink)]/10 border border-[var(--neon-pink)]/30 text-[var(--neon-pink)] text-xs font-semibold mb-4 animate-fade-in-down">
          <Sparkles size={13} /> More Designs
        </span>
        <h1 className="text-4xl lg:text-5xl font-bold text-white animate-fade-in-down" style={{ animationDelay: '0.05s' }}>
          Explore Our Full Collection
        </h1>
        <p className="text-gray-400 mt-3 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          {MORE_DESIGNS.length} handcrafted neon designs — add your favourites to the cart
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
        {MORE_DESIGNS.map((d, i) => (
          <DesignCard key={d.id} design={d} index={i} />
        ))}
      </div>

      {/* CTA */}
      <div className="reveal mt-16 text-center">
        <p className="text-gray-400 mb-5">Can't find what you're looking for?</p>
        <button
          onClick={() => navigate('/customiser')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white text-sm transition-all hover:-translate-y-0.5 hover:opacity-90"
          style={{ background: 'var(--neon-pink)' }}
        >
          Design Your Own <Sparkles size={16} />
        </button>
      </div>
    </div>
  );
}
