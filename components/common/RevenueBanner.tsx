// Conflux AI — Reusable Zero-Cost Conversion Funnel & Optional AdSense Slot
// Turns free organic readers (blog, directory, audit) into ₹499 Verification / ₹1,499/mo Growth customers.

import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, ArrowRight, BarChart3 } from 'lucide-react';

interface RevenueBannerProps {
  context?: 'article' | 'discover' | 'location';
  /** Optional Google AdSense slot ID once created in AdSense Dashboard. */
  adSlotId?: string;
}

const ADSENSE_CLIENT = 'ca-pub-4617106768436329';

export const RevenueBanner: React.FC<RevenueBannerProps> = ({
  context = 'article',
  adSlotId
}) => {
  const adPushed = useRef(false);

  useEffect(() => {
    if (!adSlotId || adPushed.current || typeof window === 'undefined') return;
    try {
      const w = window as any;
      if (Array.isArray(w.adsbygoogle)) {
        w.adsbygoogle.push({});
        adPushed.current = true;
      }
    } catch {
      // Safe no-op when ad blocker is active or AdSense is still initializing
    }
  }, [adSlotId]);

  const headline =
    context === 'discover'
      ? 'Own a local business? Get discovered free & earn trust.'
      : context === 'location'
        ? 'Serve customers in this area? Put your business on Google & AI search.'
        : 'Want your business found on Google & AI search automatically?';

  return (
    <div className="space-y-4">
      <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white border border-blue-800/40 shadow-lg space-y-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-wider">
            <ShieldCheck size={12} /> Local Growth Funnel
          </div>
          <h3 className="text-lg sm:text-xl font-black font-orbitron tracking-tight leading-snug">
            {headline}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            Run a free visibility check, list your business at ₹0, or apply for the <strong>✓ Conflux Verified</strong> seal (₹499/yr) and automated WhatsApp lead forwarding (₹1,499/mo).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <Link
            to="/business/audit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-xs font-bold transition-all shadow-sm"
          >
            <BarChart3 size={14} className="text-blue-700" />
            <span>Free Visibility Audit</span>
          </Link>
          <Link
            to="/pricing#verification-hero"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-sm"
          >
            <ShieldCheck size={14} />
            <span>Get Verified • ₹499/yr</span>
            <ArrowRight size={13} />
          </Link>
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition-all"
          >
            <Zap size={14} className="text-amber-300" />
            <span>Growth Plans</span>
          </Link>
        </div>
      </div>

      {/* Optional Google AdSense Unit (renders only when a live slot ID is supplied) */}
      {adSlotId && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2 text-center overflow-hidden">
          <span className="block text-[9px] font-mono uppercase tracking-widest text-slate-400 mb-1">
            Advertisement
          </span>
          <ins
            className="adsbygoogle"
            style={{ display: 'block' }}
            data-ad-client={ADSENSE_CLIENT}
            data-ad-slot={adSlotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      )}
    </div>
  );
};
