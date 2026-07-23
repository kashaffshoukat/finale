import { useCart } from '../cart';
import { formatPrice, DELIVERY_CHARGE, TAX_PER_ITEM } from '../lib';
import { navigate } from '../router';
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2, Plus, Minus, Lock, Truck, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

export function CartPage() {
  const { items, remove, updateQty, total, clear } = useCart();
  const [agreed, setAgreed] = useState(false);

  const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
  const delivery = items.length > 0 ? DELIVERY_CHARGE * items.length : 0;
  const tax = totalUnits * TAX_PER_ITEM;
  const grandTotal = total + delivery + tax;

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={64} className="text-gray-600 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">Your Cart is Empty</h1>
        <p className="text-gray-400 mb-6">Browse our collection and find your perfect neon sign.</p>
        <button
          onClick={() => navigate('/more-designs')}
          className="inline-flex items-center gap-2 bg-[var(--neon-pink)] text-white font-semibold px-8 py-3 rounded-xl hover:opacity-90 transition-opacity"
        >
          Browse Products <ArrowRight size={18} />
        </button>
      </div>
    );
  }

  return (
    <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="gradient-line" style={{ top: 0 }} />
      <button onClick={() => navigate('/')} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 animate-fade-in">
        <ArrowLeft size={16} /> Continue Shopping
      </button>

      <h1 className="text-3xl lg:text-4xl font-bold text-white mb-8 animate-fade-in-down">Your Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, i) => (
            <div
              key={item.id}
              className="flex gap-4 bg-white/[0.04] rounded-2xl p-4 border border-white/10 hover:border-white/20 transition-colors animate-fade-in-up"
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              {item.image_url ? (
                <img src={item.image_url} alt={item.name} className="w-20 h-20 rounded-xl object-cover shrink-0" />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                  <ShoppingBag size={24} className="text-gray-600" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-medium text-sm lg:text-base truncate">{item.name}</h3>
                {item.variant && <p className="text-gray-500 text-xs mt-0.5 truncate">{item.variant}</p>}
                <p className="text-[var(--neon-pink)] font-bold text-sm mt-1">{formatPrice(item.price)}</p>
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center border border-white/15 rounded-lg">
                    <button onClick={() => updateQty(item.id, item.quantity - 1)} className="px-2 py-1 text-gray-300 hover:text-white">
                      <Minus size={14} />
                    </button>
                    <span className="text-white text-sm px-2">{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, item.quantity + 1)} className="px-2 py-1 text-gray-300 hover:text-white">
                      <Plus size={14} />
                    </button>
                  </div>
                  <button onClick={() => remove(item.id)} className="text-gray-500 hover:text-red-400 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-white font-bold text-sm lg:text-base">{formatPrice(item.price * item.quantity)}</span>
              </div>
            </div>
          ))}

          <button
            onClick={clear}
            className="text-gray-500 text-sm hover:text-red-400 transition-colors flex items-center gap-1.5"
          >
            <Trash2 size={14} /> Clear Cart
          </button>
        </div>

        {/* Summary */}
        <div className="bg-white/[0.04] rounded-2xl p-6 border border-white/10 h-fit lg:sticky lg:top-24">
          <h2 className="text-white font-bold text-lg mb-4">Order Summary</h2>
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-gray-400 text-sm">
              <span>Subtotal</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-gray-400 text-sm">
              <span>Delivery ({items.length} {items.length === 1 ? 'item' : 'items'})</span>
              <span>{formatPrice(delivery)}</span>
            </div>
            <div className="flex justify-between text-gray-400 text-sm">
              <span>VAT (Tax)</span>
              <span>{formatPrice(tax)}</span>
            </div>
          </div>
          <div className="flex justify-between text-white font-bold text-lg pt-4 border-t border-white/10">
            <span>Total</span>
            <span>{formatPrice(grandTotal)}</span>
          </div>

          <label className="flex items-start gap-2 mt-5 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[var(--neon-pink)]"
            />
            <span className="text-gray-400 text-xs leading-relaxed">
              I agree to the{' '}
              <button onClick={() => navigate('/terms-of-service')} className="text-[var(--neon-pink)] hover:underline">Terms of Service</button>{' '}
              and{' '}
              <button onClick={() => navigate('/privacy-policy')} className="text-[var(--neon-pink)] hover:underline">Privacy Policy</button>
            </span>
          </label>

          <button
            onClick={() => navigate('/checkout')}
            disabled={!agreed}
            className="w-full bg-[var(--neon-pink)] text-white font-semibold py-3.5 rounded-xl hover:opacity-90 transition-opacity mt-4 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            Proceed to Checkout <ArrowRight size={18} />
          </button>

          <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-1.5 text-gray-500 text-xs">
              <Lock size={12} /> Secure
            </div>
            <div className="flex items-center gap-1.5 text-gray-500 text-xs">
              <Truck size={12} /> Fast Delivery
            </div>
            <div className="flex items-center gap-1.5 text-gray-500 text-xs">
              <ShieldCheck size={12} /> 12 Month Warranty
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
