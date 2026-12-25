// Conflux AI — Premium, Focused Editorial Homepage
// Clear visual hierarchy: Hero -> Featured 2027 Guides -> 3-Step Trust Flow -> Pricing Spotlight -> District Coverage -> Final CTA.

import React from 'react';
import { Hero } from './components/Hero.tsx';
import {
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
  Check,
  MapPin,
  BarChart3,
  Zap,
  FileCheck2,
  Pill,
  Stethoscope
} from 'lucide-react';
import { Link } from 'react-router-dom';

const FEATURED_GUIDES = [
  {
    district: 'Raiganj',
    category: 'Restaurants',
    dot: 'bg-amber-500',
    title: '10 Best Restaurants in Raiganj (2027)',
    desc: 'Mohanbati, Siliguri More & Station Road — family dining, Bengali thali, pure veg & budget tips.',
    to: '/blog/best-restaurants-in-raiganj-food-price-location-guide'
  },
  {
    district: 'Ranaghat',
    category: 'Diagnostics',
    dot: 'bg-emerald-500',
    title: 'Best Diagnostic Centres in Ranaghat (2027)',
    desc: 'Suraksha, Agilus, Dr. Lal PathLabs, Lupin, Monorama Ultrascan & home blood collection.',
    to: '/blog/best-diagnostic-centres-pathology-labs-ranaghat-2027'
  },
  {
    district: 'Raiganj',
    category: 'Hotels & Stays',
    dot: 'bg-blue-500',
    title: 'Best Hotels & Lodges in Raiganj (2027)',
    desc: 'Hotel Gitanjali, KLB Grand, Mamatas Inn, Tourist Lodge & NH-12 highway dining stop.',
    to: '/blog/best-hotels-lodges-raiganj-2027'
  },
  {
    district: 'Krishnanagar',
    category: 'Dental Care',
    dot: 'bg-cyan-500',
    title: 'Best Dental Clinics in Krishnanagar (2027)',
    desc: 'Implants, root canal treatment (RCT), braces, gum surgery & family dental clinics.',
    to: '/blog/best-dental-clinics-krishnanagar-2027'
  },
  {
    district: 'Kalyani',
    category: 'Coaching',
    dot: 'bg-indigo-500',
    title: 'Best Coaching Centres in Kalyani (2027)',
    desc: 'Top NEET, JEE, WBJEE & WBCS institutes across Ghoshpara, Station & Diagonal Road.',
    to: '/blog/best-coaching-centres-kalyani-2027'
  },
  {
    district: 'Shantipur & Phulia',
    category: 'Handloom Sarees',
    dot: 'bg-rose-500',
    title: 'Best Saree Shops in Shantipur & Phulia (2027)',
    desc: 'Authentic Tant & Jamdani showrooms, weaver lanes & smart wholesale buying tips.',
    to: '/blog/best-saree-shops-handloom-shantipur-phulia-2027'
  }
];

const POPULAR_DISTRICTS = [
  { name: 'Nadia', slug: 'nadia', towns: 'Ranaghat · Krishnanagar · Kalyani' },
  { name: 'Kolkata', slug: 'kolkata', towns: 'Central · Salt Lake · South' },
  { name: 'Uttar Dinajpur', slug: 'uttar-dinajpur', towns: 'Raiganj · Islampur · Kaliaganj' },
  { name: 'North 24 Parganas', slug: 'north-24-parganas', towns: 'Barasat · Barrackpore · Habra' },
  { name: 'Hooghly', slug: 'hooghly', towns: 'Chinsurah · Serampore · Chandannagar' },
  { name: 'Howrah', slug: 'howrah', towns: 'Howrah City · Bally · Uluberia' }
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: BarChart3,
    title: 'Run a Free 30-Second Audit',
    desc: 'Check what customers see on Google Maps, organic search, and AI answers — zero signup needed.'
  },
  {
    step: '02',
    icon: FileCheck2,
    title: 'Verify Real Credentials',
    desc: 'Optional independent review against GSTIN, Trade License, Udyam, or MCA records for lasting trust.'
  },
  {
    step: '03',
    icon: Zap,
    title: 'Get Direct Customer Leads',
    desc: 'Turn local searchers into direct WhatsApp messages and phone calls — zero middleman commissions.'
  }
];

const LandingPage: React.FC = () => {
  return (
    <main className="relative z-10 w-full overflow-hidden bg-white font-inter text-slate-950">
      {/* 1. Calm Editorial Hero */}
      <Hero />

      {/* 1B. Flagship Daily Health Utilities Spotlight */}
      <section className="py-8 sm:py-10 px-4 sm:px-6 lg:px-10 bg-white border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            to="/health-tracker"
            className="group p-5 sm:p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200/90 hover:border-emerald-400 hover:bg-emerald-50 transition-all flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                <Pill size={20} />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="inline-block px-2 py-0.5 rounded-full bg-white text-emerald-800 border border-emerald-200 text-[10px] font-bold uppercase tracking-wide">
                  Free &bull; No Login &bull; বাংলা / EN
                </span>
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-950 group-hover:text-emerald-800 transition-colors">
                  Daily Family Health Tracker
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  Tick morning/afternoon/night medicines, log BP &amp; blood sugar, share on WhatsApp, and add to your phone home screen.
                </p>
              </div>
            </div>
            <ArrowRight size={18} className="text-emerald-700 shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            to="/healthcare/nadia"
            className="group p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/90 hover:border-blue-400 hover:bg-white transition-all flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-slate-950 text-white flex items-center justify-center shrink-0">
                <Stethoscope size={20} />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="inline-block px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold uppercase tracking-wide">
                  Nadia District &bull; Verified
                </span>
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-950 group-hover:text-blue-700 transition-colors">
                  Nadia Healthcare Hub &amp; Sitting Today
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  Official emergency helplines (112/108/Swasthya Sathi), 37 facilities, and 56 source-verified specialists with published OPD days.
                </p>
              </div>
            </div>
            <ArrowRight size={18} className="text-slate-700 shrink-0 mt-1 group-hover:text-blue-700 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </section>

      {/* 2. Featured 2027 Local Guides (Best Asset Front & Center) */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 bg-slate-50/70 border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold text-blue-700 uppercase tracking-[0.16em]">
                2027 Local Guides
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                Most Popular West Bengal Guides
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 max-w-xl">
                Clean, independent comparisons written for real people deciding where to eat, stay, study, or visit.
              </p>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-blue-700 transition-colors shrink-0"
            >
              <span>All 71 guides</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURED_GUIDES.map((g) => (
              <Link
                key={g.to}
                to={g.to}
                className="group p-6 rounded-2xl bg-white border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_32px_rgba(15,23,42,0.08)] hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                      <span className={`w-2 h-2 rounded-full ${g.dot}`} />
                      {g.category}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">{g.district}</span>
                  </div>
                  <h3 className="text-[17px] font-bold tracking-tight text-slate-950 group-hover:text-blue-700 transition-colors leading-snug">
                    {g.title}
                  </h3>
                  <p className="mt-2.5 text-[13px] text-slate-600 leading-relaxed line-clamp-2">
                    {g.desc}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                  <span>Read guide</span>
                  <ArrowUpRight
                    size={15}
                    className="text-slate-400 group-hover:text-blue-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How It Works (3 Calm Steps) */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-semibold text-blue-700 uppercase tracking-[0.16em]">
              For Local Businesses
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              Simple, honest visibility in 3 steps.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-950 text-white flex items-center justify-center shadow-sm">
                      <Icon size={18} />
                    </div>
                    <span className="text-xs font-mono font-semibold text-slate-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-slate-950">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Dark Editorial Pricing & Trust Spotlight */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 bg-gradient-to-b from-slate-950 via-[#0b132b] to-slate-950 text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-blue-600/20 blur-[120px] rounded-full"
        />

        <div className="relative max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-blue-200 text-xs font-semibold mb-4">
              <ShieldCheck size={14} className="text-emerald-400" />
              Transparent Pricing &bull; Zero Hidden Fees
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Start free. Upgrade only when you&rsquo;re ready.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300">
              Every local business can be listed free forever. Paid options stay strictly separate from search ranking fairness.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {/* Tier 1: Free */}
            <div className="p-7 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Directory Free
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold tracking-tight">₹0</span>
                  <span className="text-xs text-slate-400">forever</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-slate-300">
                  {['Public indexed profile', 'Address & opening hours', 'Direct inquiry form'].map((f) => (
                    <li key={f} className="flex items-center gap-2.5">
                      <Check size={15} className="text-emerald-400 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/list-business"
                className="mt-8 w-full py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-center text-sm font-semibold transition-colors"
              >
                List Business Free
              </Link>
            </div>

            {/* Tier 2: Verified (Highlighted) */}
            <div className="p-7 rounded-2xl bg-gradient-to-b from-blue-600/25 to-indigo-950/60 border border-blue-400/50 shadow-[0_20px_50px_rgba(37,99,235,0.22)] flex flex-col justify-between relative">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                    Conflux Verified
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-bold uppercase">
                    Popular
                  </span>
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold tracking-tight">₹499</span>
                  <span className="text-xs text-blue-200">/ first year review</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-slate-100">
                  {[
                    'Manual GSTIN / Trade License audit',
                    'Official ✓ Verified badge (1 year)',
                    '14-day extra evidence window'
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2.5">
                      <Check size={15} className="text-emerald-300 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/pricing#verification-hero"
                className="mt-8 w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-center text-sm font-semibold text-white shadow-lg transition-colors"
              >
                Apply for Verification &rarr;
              </Link>
            </div>

            {/* Tier 3: Growth */}
            <div className="p-7 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Verified Growth
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold tracking-tight">₹1,499</span>
                  <span className="text-xs text-slate-400">/ month</span>
                </div>
                <ul className="mt-6 space-y-3 text-sm text-slate-300">
                  {[
                    'Instant WhatsApp & email lead routing',
                    '1-tap WhatsApp & Call CTAs',
                    'Live activity & leads dashboard'
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-2.5">
                      <Check size={15} className="text-emerald-400 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/pricing"
                className="mt-8 w-full py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-center text-sm font-semibold transition-colors"
              >
                See All Plans
              </Link>
            </div>
          </div>

          <p className="mt-8 text-center text-xs text-slate-400">
            ₹499 is an independent review fee — payment does not guarantee approval or buy search ranking.{' '}
            <Link to="/verify/methodology" className="text-blue-300 hover:underline font-medium">
              Read methodology &rarr;
            </Link>
          </p>
        </div>
      </section>

      {/* 5. Explore West Bengal Districts */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-10 bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <span className="text-xs font-semibold text-blue-700 uppercase tracking-[0.16em]">
                Coverage
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                Explore by District
              </h2>
            </div>
            <Link
              to="/locations"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-blue-700 transition-colors"
            >
              <span>All 23 districts</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {POPULAR_DISTRICTS.map((dist) => (
              <Link
                key={dist.slug}
                to={`/locations/west-bengal/${dist.slug}`}
                className="group px-5 py-4 rounded-xl bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-blue-300 hover:shadow-sm transition-all flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-950 group-hover:text-blue-700 transition-colors">
                    {dist.name}
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">{dist.towns}</div>
                </div>
                <MapPin
                  size={16}
                  className="text-slate-400 group-hover:text-blue-600 transition-colors shrink-0"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Clean Final CTA */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-10 bg-slate-50/70">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
            See how your business looks online — free.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
            Takes 30 seconds. No signup, no spam, no card required.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/business/audit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-slate-950 hover:bg-blue-700 text-white text-sm font-semibold shadow-md transition-all min-h-[48px]"
            >
              <BarChart3 size={16} />
              <span>Run Free Business Audit</span>
              <ArrowRight size={15} />
            </Link>
            <Link
              to="/list-business"
              className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 text-sm font-semibold transition-all min-h-[48px]"
            >
              List Your Business Free
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default LandingPage;
