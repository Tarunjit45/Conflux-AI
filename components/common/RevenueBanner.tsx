// Conflux AI — Reusable Zero-Cost Conversion Funnel & AdSense Slot
// Automatically activates live responsive AdSense display units once VITE_ADSENSE_SLOT_ID
// is configured in Vercel Environment Variables (no code edit required).
// Renders ZERO empty placeholder boxes when no slot ID is set.

import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, ArrowRight, BarChart3 } from 'lucide-react';

interface RevenueBannerProps {
  context?: 'article' | 'discover' | 'location';
  /** Optional override for Google AdSense Display ad slot ID. */
  adSlotId?: string;
}

const ADSENSE_CLIENT = 'ca-pub-1692976316797198';
const DEFAULT_AD_SLOT = '4776879919';

export const RevenueBanner: React.FC<RevenueBannerProps> = ({
  context = 'article',
  adSlotId
}) => {
  const adPushed = useRef(false);
  const envSlotId =
    typeof import.meta !== 'undefined' && (import.meta as any).env
      ? (import.meta as any).env.VITE_ADSENSE_SLOT_ID || ''
      : '';
  const resolvedSlotId = (adSlotId || envSlotId || DEFAULT_AD_SLOT).trim();
  const isValidSlot = /^\d+$/.test(resolvedSlotId);

  useEffect(() => {
    if (!isValidSlot || adPushed.current || typeof window === 'undefined') return;
    try {
      const w = window as any;
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
      adPushed.current = true;
    } catch {
      // Safe no-op when ad blocker is active or AdSense is still initializing
    }
  }, [isValidSlot, resolvedSlotId]);

  const headline =
    context === 'discover'
      ? 'Own a local business? Get listed free & reach local buyers.'
      : context === 'location'
        ? 'Serve customers here? Show up on Google & AI search.'
        : 'Own a business mentioned in this guide?';

  const body =
    context === 'article'
      ? 'Claim your free listing with direct Call & WhatsApp buttons, check your Google visibility free, or ask about featured top placement.'
      : 'Run a 30-second free visibility check, add your business at ₹0, or apply for the ✓ Conflux Verified seal (₹499/yr).';

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-slate-950 via-[#0b132b] to-slate-950 text-white border border-slate-800 shadow-[0_16px_40px_rgba(15,23,42,0.18)] space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-blue-600/15 blur-3xl"
        />

        <div className="relative space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-emerald-300 text-[10px] font-semibold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>For Local Business Owners</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold tracking-[-0.02em] leading-snug text-white">
            {headline}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            {body}
          </p>
        </div>

        <div className="relative flex flex-wrap items-center gap-2.5 pt-1">
          <Link
            to="/list-business"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white text-slate-950 hover:bg-blue-50 text-xs font-semibold transition-colors shadow-sm"
          >
            <ShieldCheck size={14} className="text-emerald-600" />
            <span>List / Claim Free</span>
            <ArrowRight size={13} />
          </Link>
          <Link
            to="/business/audit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs font-semibold transition-colors"
          >
            <BarChart3 size={14} className="text-blue-300" />
            <span>Free Audit</span>
          </Link>
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 hover:bg-white/15 text-slate-200 border border-white/10 text-xs font-medium transition-colors"
          >
            <Zap size={13} className="text-amber-300" />
            <span>Featured &amp; Verified Plans</span>
          </Link>
        </div>
      </div>

      {/* Responsive Google AdSense Display Unit — renders ONLY when a valid numeric slot ID is configured */}
      {isValidSlot && (
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-center overflow-hidden">
          <span className="block text-[9px] font-medium uppercase tracking-widest text-slate-400 mb-1">
            Advertisement
          </span>
          <ins
            className="adsbygoogle"
            style={{ display: 'block' }}
            data-ad-client={ADSENSE_CLIENT}
            data-ad-slot={resolvedSlotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      )}
    </div>
  );
};
