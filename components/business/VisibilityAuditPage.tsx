// Conflux AI — Calm, Premium Editorial Visibility Audit Page (/business/audit)

import React from 'react';
import { VisibilityAuditTool } from './VisibilityAuditTool.tsx';
import { ShieldCheck, Bot, Globe, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const VisibilityAuditPage: React.FC = () => {
  return (
    <main className="min-h-screen bg-white font-inter text-slate-950 pb-20">
      {/* Calm Editorial Header */}
      <section className="relative pt-28 sm:pt-32 pb-12 sm:pb-14 px-4 sm:px-6 lg:px-10 border-b border-slate-200/70 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(29,78,216,0.08), transparent 70%), linear-gradient(to right, rgba(15,23,42,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.03) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 56px 56px, 56px 56px',
            maskImage: 'linear-gradient(to bottom, black 65%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 65%, transparent 100%)'
          }}
        />

        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/90 text-slate-700 text-xs font-medium mb-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Free 30-Second Check &bull; No Signup Required</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.08] text-slate-950">
            Conflux AI{' '}
            <span className="bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
              Business Visibility Audit
            </span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            An honest baseline readiness checklist covering Google Maps, local SEO, trust signals, and AI search — scored strictly from your inputs, with zero fake rankings.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-emerald-600" /> Instant score
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-emerald-600" /> Zero card required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-emerald-600" /> Actionable fixes
            </span>
          </div>
        </div>
      </section>

      {/* Audit Tool */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 space-y-14">
        <VisibilityAuditTool />

        {/* 3 Clean Value Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: Globe,
              tint: 'bg-blue-50 text-blue-700',
              title: 'Google Search & Maps',
              desc: 'Checks whether your address, categories, and Schema.org LocalBusiness markup are clean and crawlable.'
            },
            {
              icon: Bot,
              tint: 'bg-indigo-50 text-indigo-700',
              title: 'AI Search Readiness',
              desc: 'Shows how clearly ChatGPT, Gemini, and Perplexity can understand, verify, and recommend your business.'
            },
            {
              icon: ShieldCheck,
              tint: 'bg-emerald-50 text-emerald-700',
              title: 'Evidence-Backed Trust',
              desc: 'Connects official statutory records so local customers choose you with confidence over unverified competitors.'
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3"
              >
                <div className={`w-10 h-10 rounded-xl ${item.tint} flex items-center justify-center`}>
                  <Icon size={18} />
                </div>
                <h2 className="text-base font-bold tracking-tight text-slate-950">{item.title}</h2>
                <p className="text-[13px] text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Clean Bottom CTA */}
        <div className="p-7 sm:p-9 rounded-3xl bg-gradient-to-r from-slate-950 via-[#0b132b] to-slate-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Ready to lock in your verified trust badge?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Start with a free listing, or apply for Conflux Verified (₹499/yr) &amp; Growth Plans.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
            <Link
              to="/pricing"
              className="px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>See Pricing</span>
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/list-business"
              className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs sm:text-sm font-semibold transition-colors"
            >
              List Free
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};
