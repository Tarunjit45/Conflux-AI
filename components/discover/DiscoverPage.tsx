// Conflux AI — Calm, Premium Editorial Discovery Hub (/discover)
// Matches the homepage design system: subtle architectural hero, clean pill search,
// crisp listing cards, real 2027 West Bengal guides (zero dead empty states), and dark owner CTA.

import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  ShieldCheck,
  Phone,
  MessageSquare,
  ArrowRight,
  ArrowUpRight,
  RotateCcw,
  Radio,
  Plus,
  Building2,
  BookOpen
} from 'lucide-react';
import { businessService } from '../../lib/businessService';
import { connectService } from '../../lib/connectService';
import { localKnowledgeService } from '../../lib/localKnowledgeService';
import { ContributionCard } from '../contributions/ContributionCard';
import { RequestBusinessModal } from '../contributions/RequestBusinessModal';
import { CreateContributionModal } from '../contributions/CreateContributionModal';
import { RevenueBanner } from '../common/RevenueBanner';
import type { BusinessSearchResult } from '../../types/business';
import type { LocalContribution } from '../../types/localKnowledge';
import { WEST_BENGAL_DISTRICTS } from '../../data/locationsData';

const FEATURED_2027_GUIDES = [
  {
    district: 'Raiganj',
    category: 'Restaurants',
    dot: 'bg-amber-500',
    title: '10 Best Restaurants in Raiganj (2027)',
    desc: 'Mohanbati, Siliguri More & Station Road — family dining, Bengali thali & prices.',
    to: '/blog/best-restaurants-in-raiganj-food-price-location-guide'
  },
  {
    district: 'Ranaghat',
    category: 'Diagnostics',
    dot: 'bg-emerald-500',
    title: 'Best Diagnostic Centres in Ranaghat (2027)',
    desc: 'Suraksha, Agilus, Dr. Lal PathLabs, Lupin, Monorama Ultrascan & home collection.',
    to: '/blog/best-diagnostic-centres-pathology-labs-ranaghat-2027'
  },
  {
    district: 'Raiganj',
    category: 'Hotels & Stays',
    dot: 'bg-blue-500',
    title: 'Best Hotels & Lodges in Raiganj (2027)',
    desc: 'Hotel Gitanjali, KLB Grand, Mamatas Inn, Tourist Lodge & NH-12 highway stop.',
    to: '/blog/best-hotels-lodges-raiganj-2027'
  },
  {
    district: 'Krishnanagar',
    category: 'Dental Care',
    dot: 'bg-cyan-500',
    title: 'Best Dental Clinics in Krishnanagar (2027)',
    desc: 'Implants, root canal treatment (RCT), braces, gum care & family dental clinics.',
    to: '/blog/best-dental-clinics-krishnanagar-2027'
  },
  {
    district: 'Kalyani',
    category: 'Coaching',
    dot: 'bg-indigo-500',
    title: 'Best Coaching Centres in Kalyani (2027)',
    desc: 'Top NEET, JEE, WBJEE & WBCS institutes across Ghoshpara & Station Road.',
    to: '/blog/best-coaching-centres-kalyani-2027'
  },
  {
    district: 'Shantipur & Phulia',
    category: 'Handloom Sarees',
    dot: 'bg-rose-500',
    title: 'Best Saree Shops in Shantipur & Phulia (2027)',
    desc: 'Authentic Tant & Jamdani showrooms, weaver lanes & wholesale buyer tips.',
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

export const DiscoverPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState<BusinessSearchResult[]>([]);
  const [contributions, setContributions] = useState<LocalContribution[]>([]);
  const [mode, setMode] = useState<'BUSINESSES' | 'COMMUNITY'>('BUSINESSES');
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [whatQuery, setWhatQuery] = useState(searchParams.get('what') || '');
  const [whereQuery, setWhereQuery] = useState(searchParams.get('where') || '');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const executeSearch = async (overrideWhat?: string, overrideWhere?: string) => {
    setIsLoading(true);
    let parsedWhat = (overrideWhat !== undefined ? overrideWhat : whatQuery).trim();
    let parsedWhere = (overrideWhere !== undefined ? overrideWhere : whereQuery).trim().toLowerCase();

    if (!parsedWhere && parsedWhat) {
      const match = parsedWhat.match(/(.+?)\s+(?:in|at|near)\s+([a-zA-Z\s-]+)$/i);
      if (match) {
        parsedWhat = match[1].trim();
        parsedWhere = match[2].trim().toLowerCase();
      }
    }

    let districtParam: string | undefined;
    let cityParam: string | undefined;

    if (parsedWhere && parsedWhere !== 'all' && parsedWhere !== 'west bengal') {
      const isDistrict = WEST_BENGAL_DISTRICTS.some(
        (d) => d.slug.toLowerCase() === parsedWhere || d.name.toLowerCase() === parsedWhere
      );
      if (isDistrict) districtParam = parsedWhere;
      else cityParam = parsedWhere;
    }

    const [res, contribs] = await Promise.all([
      businessService
        .searchBusinesses({
          query: parsedWhat || undefined,
          district: districtParam,
          city: cityParam,
          verifiedOnly: verifiedOnly ? true : undefined
        })
        .catch(() => [] as BusinessSearchResult[]),
      localKnowledgeService
        .getContributions({
          locality: cityParam || districtParam || undefined,
          query: parsedWhat || undefined
        })
        .catch(() => [] as LocalContribution[])
    ]);

    setResults(Array.isArray(res) ? res : []);
    setContributions(Array.isArray(contribs) ? contribs : []);
    setIsLoading(false);

    if (parsedWhat || parsedWhere) {
      try {
        connectService.logEvent({
          businessId: 'conflux_discovery_hub',
          eventType: 'DISCOVERY_SEARCH',
          intentId: `${parsedWhat || 'all'} | ${parsedWhere || 'west-bengal'}`
        });
      } catch {
        // fail-open telemetry
      }
    }
  };

  useEffect(() => {
    executeSearch();
  }, [verifiedOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (whatQuery.trim()) params.set('what', whatQuery.trim());
    if (whereQuery.trim()) params.set('where', whereQuery.trim());
    setSearchParams(params);
    executeSearch();
  };

  const handleReset = () => {
    setWhatQuery('');
    setWhereQuery('');
    setVerifiedOnly(false);
    setSearchParams({});
    executeSearch('', '');
  };

  const handleActionClick = (
    bizId: string,
    actionType: 'PHONE_CLICK' | 'WHATSAPP_CLICK'
  ) => {
    try {
      connectService.logEvent({
        businessId: bizId,
        eventType: actionType,
        channel: 'HUMAN_WEB'
      });
    } catch {
      // fail-open telemetry
    }
  };

  const hasFilters = Boolean(whatQuery.trim() || whereQuery.trim() || verifiedOnly);

  return (
    <main className="min-h-screen bg-white text-slate-950 font-inter pb-20">
      {/* 1. Calm Editorial Header + Pill Search */}
      <section className="relative pt-28 sm:pt-32 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-10 border-b border-slate-200/70 overflow-hidden">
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

        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/90 text-slate-700 text-xs font-medium mb-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>West Bengal &bull; Zero Sponsored Ranking Bias</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.08] text-slate-950">
            Discover verified businesses{' '}
            <span className="bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
              &amp; 2027 town guides.
            </span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Search local clinics, labs, hotels, restaurants, and services — or jump straight into our researched 2027 district guides.
          </p>

          {/* Clean Pill Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-8 max-w-3xl mx-auto p-2 rounded-2xl bg-white border border-slate-200/90 shadow-[0_12px_36px_rgba(15,23,42,0.08)] flex flex-col sm:flex-row items-stretch gap-2"
          >
            <div className="flex items-center flex-1 px-3 py-1 bg-slate-50/70 sm:bg-transparent rounded-xl">
              <Search size={17} className="text-blue-700 shrink-0 mr-2.5" />
              <input
                type="text"
                value={whatQuery}
                onChange={(e) => setWhatQuery(e.target.value)}
                placeholder="Business, service or category..."
                className="w-full bg-transparent text-sm font-medium text-slate-950 placeholder:text-slate-400 focus:outline-none py-2"
              />
            </div>

            <div className="hidden sm:block w-px h-7 bg-slate-200 my-auto" />

            <div className="flex items-center flex-1 px-3 py-1 bg-slate-50/70 sm:bg-transparent rounded-xl">
              <MapPin size={17} className="text-slate-400 shrink-0 mr-2.5" />
              <input
                type="text"
                value={whereQuery}
                onChange={(e) => setWhereQuery(e.target.value)}
                placeholder="Town or district (e.g. Ranaghat)"
                className="w-full bg-transparent text-sm font-medium text-slate-950 placeholder:text-slate-400 focus:outline-none py-2"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-slate-950 hover:bg-blue-700 text-white text-sm font-semibold transition-all inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>Search</span>
              <ArrowRight size={15} />
            </button>
          </form>

          {/* Minimal Segmented Mode Toggle + Verified Filter */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200/80">
              <button
                type="button"
                onClick={() => setMode('BUSINESSES')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'BUSINESSES' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Directory ({results.length})
              </button>
              <button
                type="button"
                onClick={() => setMode('COMMUNITY')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  mode === 'COMMUNITY' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Radio size={12} className={mode === 'COMMUNITY' ? 'text-emerald-600' : 'text-slate-400'} />
                <span>Local Updates ({contributions.length})</span>
              </button>
            </div>

            {mode === 'BUSINESSES' && (
              <button
                type="button"
                onClick={() => setVerifiedOnly(!verifiedOnly)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                  verifiedOnly
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                }`}
              >
                <ShieldCheck size={13} />
                <span>Verified Only</span>
              </button>
            )}

            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-950 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Live Directory / Local Updates Results */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
        {mode === 'BUSINESSES' ? (
          isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-44 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                  Listed Businesses ({results.length})
                </h2>
                <Link
                  to="/list-business"
                  className="text-xs font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1"
                >
                  <Plus size={13} /> Add your business free
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {results.map((item) => {
                  const biz = item.business;
                  const isVerified = biz.verificationStatus === 'SUPPORTED';
                  return (
                    <div
                      key={biz.id}
                      className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_32px_rgba(15,23,42,0.08)] hover:border-slate-300 transition-all flex flex-col justify-between gap-5"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          {isVerified ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold">
                              <ShieldCheck size={12} className="text-emerald-600" /> Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium">
                              Standard Listing
                            </span>
                          )}
                          <span className="text-[11px] font-medium text-slate-400 truncate">
                            {biz.categoryName || biz.categoryId}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold tracking-tight text-slate-950 leading-snug">
                          <Link to={`/business/${biz.slug}`} className="hover:text-blue-700 transition-colors">
                            {biz.name}
                          </Link>
                        </h3>

                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin size={13} className="text-blue-600 shrink-0" />
                          <span className="truncate">
                            {biz.location.locality || biz.location.city}, {biz.location.district}
                          </span>
                        </div>

                        <p className="text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
                          {biz.shortSummary || biz.description}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
                        {biz.contact.whatsapp && (
                          <a
                            href={`https://wa.me/${biz.contact.whatsapp.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(biz.name)},%20I%20found%20you%20on%20Conflux%20AI.`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => handleActionClick(biz.id, 'WHATSAPP_CLICK')}
                            className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <MessageSquare size={13} /> WhatsApp
                          </a>
                        )}
                        {biz.contact.phone && (
                          <a
                            href={`tel:${biz.contact.phone}`}
                            onClick={() => handleActionClick(biz.id, 'PHONE_CLICK')}
                            className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Phone size={13} /> Call
                          </a>
                        )}
                        <Link
                          to={`/business/${biz.slug}`}
                          className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-500 hover:text-blue-700 border border-slate-200/80 transition-colors"
                          title="View profile"
                        >
                          <ArrowUpRight size={15} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-8 sm:p-10 rounded-3xl bg-slate-50/80 border border-slate-200/80 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-slate-700 mx-auto flex items-center justify-center shadow-sm">
                <Building2 size={22} />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg sm:text-xl font-bold text-slate-950">
                  {hasFilters
                    ? 'No matching directory profile yet — explore our 2027 guides below.'
                    : 'Directory listings are growing across West Bengal.'}
                </h2>
                <p className="text-sm text-slate-600 max-w-lg mx-auto">
                  Own a local business? Be one of the first verified listings in your town — free to list.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <Link
                  to="/list-business"
                  className="px-5 py-2.5 rounded-full bg-slate-950 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                >
                  List Your Business Free
                </Link>
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(true)}
                  className="px-5 py-2.5 rounded-full bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Suggest a Business
                </button>
              </div>
            </div>
          )
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                  Community Updates ({contributions.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Local notes and corrections shared by residents.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="px-4 py-2 rounded-full bg-slate-950 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus size={14} /> Post Update
              </button>
            </div>

            {contributions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {contributions.map((c) => (
                  <ContributionCard key={c.id} contribution={c} />
                ))}
              </div>
            ) : (
              <div className="p-10 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
                <p className="text-sm text-slate-600">No community updates for this filter yet.</p>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="px-5 py-2.5 rounded-full bg-slate-950 text-white text-xs font-semibold cursor-pointer"
                >
                  Share the First Update
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. Always-Useful Featured 2027 Guides (Eliminates Empty Feel & Boosts CTR) */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-10 bg-slate-50/70 border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold text-blue-700 uppercase tracking-[0.16em] inline-flex items-center gap-1.5">
                <BookOpen size={13} /> 2027 Local Guides
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                Popular Town &amp; Category Guides
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-blue-700 transition-colors"
            >
              <span>All 67 guides</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURED_2027_GUIDES.map((g) => (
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
                  <p className="mt-2 text-[13px] text-slate-600 leading-relaxed line-clamp-2">
                    {g.desc}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                  <span>Read guide</span>
                  <ArrowUpRight size={15} className="text-slate-400 group-hover:text-blue-700 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Explore by District */}
      <section className="py-14 sm:py-16 px-4 sm:px-6 lg:px-10 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
              Explore by District
            </h2>
            <Link to="/locations" className="text-sm font-semibold text-slate-900 hover:text-blue-700 inline-flex items-center gap-1">
              <span>All 23 districts</span>
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {POPULAR_DISTRICTS.map((d) => (
              <Link
                key={d.slug}
                to={`/locations/west-bengal/${d.slug}`}
                className="group px-5 py-4 rounded-xl bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-blue-300 hover:shadow-sm transition-all flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-950 group-hover:text-blue-700 transition-colors">
                    {d.name}
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">{d.towns}</div>
                </div>
                <MapPin size={15} className="text-slate-400 group-hover:text-blue-600 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Conversion Funnel Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-4">
        <RevenueBanner context="discover" />
      </section>

      {/* Modals */}
      <RequestBusinessModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        defaultLocality={whereQuery || 'Ranaghat'}
      />
      <CreateContributionModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        defaultLocality={whereQuery || 'Ranaghat'}
        onCreated={(newC) => setContributions((prev) => [newC, ...prev])}
      />
    </main>
  );
};

export default DiscoverPage;
