// Conflux AI — Calm, High-Contrast Editorial Hero
// One unmistakable message + two clear paths + real verified proof metrics.

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, BookOpen, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Hero: React.FC = () => {
  return (
    <section className="relative bg-white text-slate-950 pt-28 sm:pt-36 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-10 overflow-hidden font-inter">
      {/* Subtle architectural grid & soft ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(29,78,216,0.09), transparent 70%), linear-gradient(to right, rgba(15,23,42,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.03) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 56px 56px, 56px 56px',
          maskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)'
        }}
      />

      <div className="max-w-4xl mx-auto text-center">
        {/* Quiet Trust Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/90 text-slate-700 text-xs font-medium mb-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>2027 Edition &bull; West Bengal&rsquo;s Local Trust Network</span>
        </motion.div>

        {/* Bold Editorial Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="text-4xl sm:text-6xl font-extrabold tracking-[-0.035em] leading-[1.06] text-slate-950 max-w-3xl mx-auto"
        >
          Find trusted local businesses.{' '}
          <span className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Get found on Google &amp; AI.
          </span>
        </motion.h1>

        {/* Single Clear Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12 }}
          className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal"
        >
          Researched 2027 guides across West Bengal&rsquo;s towns — plus a free 30-second audit to see how your business shows up on Google Maps, ChatGPT, and Gemini.
        </motion.p>

        {/* Exactly TWO Clear Primary Paths */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18 }}
          className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <Link
            to="/blog"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-slate-950 hover:bg-blue-700 text-white text-sm font-semibold shadow-[0_8px_24px_rgba(15,23,42,0.18)] hover:shadow-[0_10px_28px_rgba(29,78,216,0.28)] transition-all min-h-[48px]"
          >
            <BookOpen size={16} />
            <span>Explore 2027 Guides</span>
            <ArrowRight size={15} />
          </Link>

          <Link
            to="/business/audit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-slate-50 text-slate-900 border border-slate-300/90 hover:border-slate-400 text-sm font-semibold shadow-sm transition-all min-h-[48px]"
          >
            <BarChart3 size={16} className="text-blue-700" />
            <span>Free 30s Business Audit</span>
          </Link>
        </motion.div>

        {/* Real Proof Strip (No Fake Stats) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.28 }}
          className="mt-12 pt-8 border-t border-slate-100 max-w-2xl mx-auto grid grid-cols-3 gap-4 sm:gap-8"
        >
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">67</div>
            <div className="text-xs text-slate-500 mt-0.5 font-medium">Local 2027 Guides</div>
          </div>
          <div className="border-x border-slate-100">
            <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">23</div>
            <div className="text-xs text-slate-500 mt-0.5 font-medium">WB Districts</div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">₹0</div>
            <div className="text-xs text-slate-500 mt-0.5 font-medium">To List or Audit</div>
          </div>
        </motion.div>

        {/* Subtle Reassurance */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-emerald-600" /> Independent editorial guides
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-emerald-600" /> Zero sponsored ranking bias
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-emerald-600" /> Direct WhatsApp &amp; phone links
          </span>
        </div>
      </div>
    </section>
  );
};

export default Hero;
