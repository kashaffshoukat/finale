import { useState, useEffect } from 'react';
import { useCart } from '../cart';
import { formatPrice, DELIVERY_CHARGE, TAX_PER_ITEM, FORMSPREE_ENDPOINT } from '../lib';
import { navigate, useRoute } from '../router';
import { ArrowLeft, Lock, CreditCard, Loader2, CheckCircle, User, Mail, Phone, MapPin, Truck, ShieldCheck } from 'lucide-react';

export function CheckoutPage() {
  const { items, total, clear } = useCart();
  const route = useRoute();
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postcode, setPostcode] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [cardName, setCardName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [successData, setSuccessData] = useState<{ orderId: string; amount: number; email: string } | null>(null);

  // Handle Stripe redirect success
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.split('?')[1] || '');
    if (params.get('status') === 'success') {
      const sessionId = params.get('session_id') || 'N/A';
      setSuccessData({ orderId: sessionId, amount: total, email: email });
      clear();
    }
  }, []);

  const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
  const delivery = items.length > 0 ? DELIVERY_CHARGE * items.length : 0;
  const tax = totalUnits * TAX_PER_ITEM;
  const grandTotal = total + delivery + tax;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError('Please agree to the Terms and Conditions to continue.');
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/stripe-checkout`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            email,
            customer: { name: `${firstName} ${lastName}`, phone },
            items: items.map((i) => ({ name: i.name, price: i.price, quantity: i.quantity, variant: i.variant })),
            total: grandTotal,
          }),
        }
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Checkout session failed');
      }
      const { url } = await response.json();
      if (url) {
        // Don't clear cart yet — clear on success return
        window.location.href = url;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start checkout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Success alert — centered modal
  if (successData) {
    return (
      <>
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="relative bg-[#12121a] rounded-3xl border border-white/15 p-8 lg:p-10 max-w-md w-[90%] text-center animate-success-pop shadow-2xl overflow-hidden">
            <div className="gradient-line" style={{ top: 0 }} />
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-5">
              <svg viewBox="0 0 52 52" className="w-12 h-12">
                <circle cx="26" cy="26" r="25" fill="none" stroke="#22c55e" strokeWidth="2" />
                <path d="M14 27l8 8 16-16" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="animate-checkmark-draw" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Order Placed Successfully!</h2>
            <p className="text-gray-400 text-sm mb-6">
              Thank you for your order. A confirmation email has been sent to{' '}
              <span className="text-white font-medium">{successData.email || email || 'your email'}</span>.
            </p>

            <div className="bg-white/5 rounded-2xl p-4 border border-white/10 text-left space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Order ID</span>
                <span className="text-white font-mono text-xs">{successData.orderId.slice(0, 20)}...</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Amount Paid</span>
                <span className="text-white font-bold">{formatPrice(successData.amount || grandTotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Payment Method</span>
                <span className="text-white flex items-center gap-1"><CreditCard size={14} /> Stripe</span>
              </div>
            </div>

            <button
              onClick={() => { setSuccessData(null); navigate('/'); }}
              className="w-full bg-[var(--neon-pink)] text-white font-semibold py-3.5 rounded-xl hover:opacity-90 transition-opacity"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-400 text-lg">Your cart is empty.</p>
        <button onClick={() => navigate('/more-designs')} className="text-[var(--neon-pink)] mt-4 hover:underline">Browse Products</button>
      </div>
    );
  }

  return (
    <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="gradient-line" style={{ top: 0 }} />
      <button onClick={() => navigate('/cart')} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 animate-fade-in">
        <ArrowLeft size={16} /> Back to Cart
      </button>

      <h1 className="text-3xl lg:text-4xl font-bold text-white mb-8 animate-fade-in-down">Checkout</h1>

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Form */}
        <form onSubmit={handleCheckout} className="space-y-6">
          {/* Contact Info */}
          <div className="bg-white/[0.04] rounded-2xl p-6 border border-white/10">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Mail size={18} className="text-[var(--neon-pink)]" /> Contact Information
            </h3>
            <div className="space-y-3">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[var(--neon-pink)] input-glow transition-colors" />
              <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[var(--neon-pink)] input-glow transition-colors" />
            </div>
          </div>

          {/* Shipping Info */}
          <div className="bg-white/[0.04] rounded-2xl p-6 border border-white/10">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <MapPin size={18} className="text-[var(--neon-pink)]" /> Shipping Address
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name" className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[var(--neon-pink)] input-glow transition-colors" />
              <input type="text" required value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last name" className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[var(--neon-pink)] input-glow transition-colors" />
              <input type="text" required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street address" className="sm:col-span-2 w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[var(--neon-pink)] input-glow transition-colors" />
              <input type="text" required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[var(--neon-pink)] input-glow transition-colors" />
              <input type="text" required value={postcode} onChange={(e) => setPostcode(e.target.value)} placeholder="Postcode" className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[var(--neon-pink)] input-glow transition-colors" />
              <select value={country} onChange={(e) => setCountry(e.target.value)} className="sm:col-span-2 w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[var(--neon-pink)] input-glow transition-colors">
                <option value="United Kingdom" className="bg-[#1a1a25]">United Kingdom</option>
                <option value="United States" className="bg-[#1a1a25]">United States</option>
                <option value="Australia" className="bg-[#1a1a25]">Australia</option>
                <option value="Canada" className="bg-[#1a1a25]">Canada</option>
                <option value="Ireland" className="bg-[#1a1a25]">Ireland</option>
                <option value="Germany" className="bg-[#1a1a25]">Germany</option>
                <option value="France" className="bg-[#1a1a25]">France</option>
              </select>
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-white/[0.04] rounded-2xl p-6 border border-white/10">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Lock size={18} className="text-[var(--neon-pink)]" /> Payment Details
            </h3>
            <div className="space-y-3">
              <input type="text" required value={cardName} onChange={(e) => setCardName(e.target.value)} placeholder="Name on card" className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[var(--neon-pink)] input-glow transition-colors" />
              <div className="flex items-center gap-2 bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-gray-500 text-sm">
                <CreditCard size={16} className="text-gray-600" />
                <span>You will be redirected to Stripe's secure checkout to enter your card details.</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
              <ShieldCheck size={14} className="text-green-400" /> 256-bit SSL encrypted payment via Stripe
            </div>
          </div>

          {/* T&C checkbox */}
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => { setAgreed(e.target.checked); setError(null); }}
              className="mt-0.5 w-4 h-4 accent-[var(--neon-pink)]"
            />
            <span className="text-gray-400 text-xs leading-relaxed">
              I have read and agree to the{' '}
              <button type="button" onClick={() => navigate('/terms-of-service')} className="text-[var(--neon-pink)] hover:underline">Terms of Service</button>,{' '}
              <button type="button" onClick={() => navigate('/privacy-policy')} className="text-[var(--neon-pink)] hover:underline">Privacy Policy</button>, and{' '}
              <button type="button" onClick={() => navigate('/refund-policy')} className="text-[var(--neon-pink)] hover:underline">Refund Policy</button>.
            </span>
          </label>

          {error && <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">{error}</div>}

          <button type="submit" disabled={loading || !agreed} className="w-full bg-[var(--neon-pink)] text-white font-semibold py-4 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? <><Loader2 size={20} className="animate-spin" /> Processing...</> : <><Lock size={18} /> Pay {formatPrice(grandTotal)}</>}
          </button>
        </form>

        {/* Order Summary */}
        <div className="bg-white/[0.04] rounded-2xl p-6 border border-white/10 h-fit lg:sticky lg:top-24">
          <h2 className="text-white font-bold text-lg mb-4">Order Summary</h2>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3">
                {item.image_url ? (
                  <img src={item.image_url} alt="" className="w-14 h-14 rounded-lg object-cover" />
                ) : (
                  <div className="w-14 h-14 rounded-lg bg-white/10 flex items-center justify-center"><span className="text-xs text-gray-500">Custom</span></div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{item.name}</p>
                  {item.variant && <p className="text-gray-500 text-xs truncate">{item.variant}</p>}
                  <p className="text-gray-400 text-xs">Qty: {item.quantity}</p>
                </div>
                <span className="text-white text-sm font-semibold">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 mt-4 pt-4 space-y-2">
            <div className="flex justify-between text-gray-400 text-sm"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
            <div className="flex justify-between text-gray-400 text-sm"><span>Delivery</span><span>{formatPrice(delivery)}</span></div>
            <div className="flex justify-between text-gray-400 text-sm"><span>VAT (Tax)</span><span>{formatPrice(tax)}</span></div>
            <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-white/10"><span>Total</span><span>{formatPrice(grandTotal)}</span></div>
          </div>
          <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-1.5 text-gray-500 text-xs"><Truck size={12} /> Fast Delivery</div>
            <div className="flex items-center gap-1.5 text-gray-500 text-xs"><ShieldCheck size={12} /> Secure Payment</div>
            <div className="flex items-center gap-1.5 text-gray-500 text-xs"><Lock size={12} /> Stripe</div>
          </div>
        </div>
      </div>
    </div>
  );
}
