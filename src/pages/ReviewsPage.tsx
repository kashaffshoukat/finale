import { useEffect, useState } from 'react';
import { supabase } from '../lib';
import type { Review } from '../types';
import { StarRating } from '../components/StarRating';
import { BadgeCheck, ThumbsUp, Globe, ExternalLink, Sparkles, Quote } from 'lucide-react';
import { useReveal } from '../useReveal';

const SOURCE_META: Record<string, { icon: typeof Globe; label: string; color: string }> = {
  Google: { icon: Globe, label: 'Google', color: 'text-[#4285F4]' },
  Trustpilot: { icon: ExternalLink, label: 'Trustpilot', color: 'text-[#00b67a]' },
  Website: { icon: BadgeCheck, label: 'Verified Buyer', color: 'text-[#1a73e8]' },
};

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function ReviewCard({ r, index }: { r: Review; index: number }) {
  const [helpful, setHelpful] = useState(r.helpful_count ?? 0);
  const [voted, setVoted] = useState(false);
  const gradient = r.avatar_color ?? 'from-pink-500 to-rose-500';
  const source = r.source ? SOURCE_META[r.source] ?? SOURCE_META.Website : SOURCE_META.Website;

  return (
    <div
      className="reveal group relative bg-white/[0.04] rounded-2xl p-6 border border-white/10 hover:border-[var(--neon-pink)]/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_30px_-10px_var(--neon-pink)]"
      style={{ transitionDelay: `${(index % 4) * 0.08}s` }}
    >
      <Quote size={64} className="absolute -top-2 right-4 text-white/[0.04] group-hover:text-[var(--neon-pink)]/[0.08] transition-colors duration-500" />
      <div className="flex items-start gap-3 mb-4 relative">
        <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-base shrink-0 shadow-lg`}>
          {r.author.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <p className="text-white font-semibold text-sm">{r.author}</p>
            {r.verified !== false && (
              <span className="inline-flex items-center gap-0.5 text-[#1a73e8] text-xs font-medium animate-fade-in">
                <BadgeCheck size={14} /> Verified
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            {r.location && <span className="text-gray-500 text-xs">{r.location}</span>}
            {r.location && <span className="text-gray-600 text-xs">·</span>}
            <span className="text-gray-500 text-xs">{formatDate(r.reviewed_at ?? r.created_at)}</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 px-2 py-1 rounded-full bg-white/[0.03] border border-white/5">
          <source.icon size={13} className={source.color} />
          <span className="text-gray-400 text-[11px] font-medium">{source.label}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <StarRating rating={r.rating} size={16} />
        <span className="text-gray-500 text-xs">{r.rating.toFixed(1)}</span>
      </div>

      {r.title && <p className="text-white font-semibold text-sm mb-1.5">{r.title}</p>}
      <p className="text-gray-300 text-sm leading-relaxed">{r.body}</p>

      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/5">
        <button
          onClick={() => { if (!voted) { setHelpful((h) => h + 1); setVoted(true); } }}
          className={`flex items-center gap-1.5 text-xs font-medium transition-all duration-200 ${voted ? 'text-[var(--neon-pink)] scale-105' : 'text-gray-500 hover:text-gray-300 hover:scale-105'}`}
        >
          <ThumbsUp size={14} className={voted ? 'fill-[var(--neon-pink)]' : ''} />
          Helpful ({helpful})
        </button>
      </div>
    </div>
  );
}

export function ReviewsPage() {
  useReveal();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('reviews').select('*').order('reviewed_at', { ascending: false, nullsFirst: false });
      setReviews(data ?? []);
      setLoading(false);
    })();
  }, []);

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 5;
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
    pct: reviews.length ? (reviews.filter((r) => r.rating === star).length / reviews.length) * 100 : 0,
  }));

  const filtered = filter ? reviews.filter((r) => r.rating === filter) : reviews;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 relative">
      <div className="gradient-line" style={{ top: 0 }} />
      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--neon-pink)]/10 border border-[var(--neon-pink)]/30 text-[var(--neon-pink)] text-xs font-semibold mb-4 animate-fade-in-down">
          <Sparkles size={13} /> Customer Stories
        </span>
        <h1 className="text-4xl lg:text-5xl font-bold text-white animate-fade-in-down" style={{ animationDelay: '0.05s' }}>Customer Reviews</h1>
        <p className="text-gray-400 mt-3 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>Real reviews from real customers across Google, Trustpilot & our website</p>
      </div>

      {/* Summary panel */}
      <div className="reveal-scale relative bg-white/[0.04] rounded-3xl border border-white/10 p-6 lg:p-8 mb-10 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: 'var(--neon-pink)' }} />
        <div className="relative flex flex-col lg:flex-row gap-8 items-center lg:items-start">
          <div className="text-center shrink-0">
            <div className="text-6xl font-extrabold text-white animate-count-pop">{avg.toFixed(1)}</div>
            <div className="flex justify-center mt-1"><StarRating rating={avg} size={20} /></div>
            <p className="text-gray-500 text-sm mt-2">{reviews.length} reviews</p>
          </div>
          <div className="flex-1 w-full space-y-2">
            {distribution.map((d, i) => (
              <button
                key={d.star}
                onClick={() => setFilter(filter === d.star ? null : d.star)}
                className={`flex items-center gap-3 w-full group transition-opacity ${filter && filter !== d.star ? 'opacity-40' : 'opacity-100'}`}
              >
                <span className="text-gray-400 text-xs font-medium w-6 text-right group-hover:text-white transition-colors">{d.star}★</span>
                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700 ease-out origin-left group-hover:bg-[var(--neon-pink)]" style={{ width: `${d.pct}%`, animationDelay: `${0.2 + i * 0.08}s` }} />
                </div>
                <span className="text-gray-500 text-xs w-8 text-left group-hover:text-white transition-colors">{d.count}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 shrink-0">
            {['Google', 'Trustpilot', 'Website'].map((src) => {
              const Icon = SOURCE_META[src]?.icon ?? BadgeCheck;
              const count = reviews.filter((r) => (r.source ?? 'Website') === src).length;
              return (
                <div key={src} className="flex items-center gap-2 text-sm">
                  <Icon size={16} className={SOURCE_META[src]?.color ?? 'text-gray-400'} />
                  <span className="text-gray-400">{src === 'Website' ? 'Verified Buyer' : src}</span>
                  <span className="text-gray-600">·</span>
                  <span className="text-white font-medium">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
        {filter && (
          <button onClick={() => setFilter(null)} className="mt-4 text-sm text-[var(--neon-pink)] hover:underline">
            Clear filter ({filter}★ only)
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-44 rounded-2xl animate-shimmer" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((r, i) => <ReviewCard key={r.id} r={r} index={i} />)}
        </div>
      )}
    </div>
  );
}
