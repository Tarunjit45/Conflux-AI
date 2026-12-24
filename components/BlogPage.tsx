// Conflux AI — Calm, Premium Editorial Guides Directory (/blog)
// Matches the homepage design system: subtle architectural hero, clean search & filters,
// crisp guide cards sorted newest-first (2027 guides on top), zero visual clutter.

import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  ArrowUpRight,
  Share2,
  Check,
  RotateCcw
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { getAllLocations, WEST_BENGAL_DISTRICTS, LocationItem } from '../data/locationsData';
import { ArticleKnowledgeObject, ContentLanguage } from '../types/article';
import { STATIC_ARTICLES, getNormalizedDistricts } from '../data/articlesData';
import { supabase } from '../lib/supabase';
import { RevenueBanner } from './common/RevenueBanner';

const BlogPage: React.FC = () => {
  const location = useLocation();
  const [articles, setArticles] = useState<ArticleKnowledgeObject[]>(STATIC_ARTICLES);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<ContentLanguage | 'ALL'>('ALL');
  const [selectedLocation, setSelectedLocation] = useState<string>('ALL');

  const allLocations: LocationItem[] = useMemo(() => getAllLocations(), []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const districtParam = params.get('district');
    if (districtParam) {
      setSelectedLocation(districtParam.toLowerCase().replace(/^dist-/, '').trim());
    }
  }, [location.search]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data, error } = await supabase
          .from('articles')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false });

        if (!active || error || !data || data.length === 0) return;

        const merged = data.map((a: any) => ({
          ...a,
          language: a.language || 'en',
          locationIds: a.locationIds || [],
          publishedAt: a.publishedAt || a.created_at || new Date().toISOString()
        }));
        setArticles(merged);
      } catch {
        // Silently stay on verified static 67 articles
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const filteredArticles = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = articles.filter((a) => {
      if (selectedLanguage !== 'ALL' && a.language !== selectedLanguage) return false;

      if (selectedLocation !== 'ALL') {
        const cleanSelected = selectedLocation.toLowerCase().replace(/^dist-/, '').trim();
        const normalizedDistricts = getNormalizedDistricts(a);
        const locs = (a.locationIds || []).map((id) => id.toLowerCase().replace(/^dist-/, '').trim());
        const matchesDistrict = normalizedDistricts.includes(cleanSelected);
        const matchesLocId = locs.includes(cleanSelected);
        if (!matchesDistrict && !matchesLocId) {
          const locItem = allLocations.find((l) => l.slug === cleanSelected || l.id === selectedLocation);
          const hay = `${a.title} ${a.excerpt || ''}`.toLowerCase();
          if (!locItem || !hay.includes(locItem.name.toLowerCase())) return false;
        }
      }

      if (needle) {
        const hay = `${a.title} ${a.excerpt || ''} ${a.category || ''} ${(a.localities || []).join(' ')}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }

      return true;
    });

    // Put newest (2027) guides first
    return [...list].sort((a, b) => {
      const ta = new Date(a.updatedAt || a.publishedAt || 0).getTime();
      const tb = new Date(b.updatedAt || b.publishedAt || 0).getTime();
      return tb - ta;
    });
  }, [articles, query, selectedLanguage, selectedLocation, allLocations]);

  const hasFilters = query.trim() !== '' || selectedLanguage !== 'ALL' || selectedLocation !== 'ALL';

  const handleShare = (e: React.MouseEvent, article: ArticleKnowledgeObject) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `https://www.confluxai.in/blog/${article.slug}`;
    if (navigator.share) {
      navigator.share({ title: article.title, url }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedSlug(article.slug);
      setTimeout(() => setCopiedSlug(null), 1800);
    }
  };

  return (
    <main className="min-h-screen bg-white text-slate-950 font-inter pb-20">
      {/* 1. Calm Editorial Header */}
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

        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/90 text-slate-700 text-xs font-medium mb-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>{articles.length} Guides &bull; All 23 West Bengal Districts</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.08] text-slate-950">
            West Bengal{' '}
            <span className="bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
              2027 Local Guides.
            </span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Researched local comparisons for clinics, labs, hotels, restaurants, coaching centres, and handloom markets across West Bengal.
          </p>

          {/* Clean Search & Filters */}
          <div className="mt-8 max-w-3xl mx-auto p-2 rounded-2xl bg-white border border-slate-200/90 shadow-[0_12px_36px_rgba(15,23,42,0.08)] flex flex-col sm:flex-row items-stretch gap-2">
            <div className="flex items-center flex-1 px-3 py-1 bg-slate-50/70 sm:bg-transparent rounded-xl">
              <Search size={17} className="text-blue-700 shrink-0 mr-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search town, clinic, hotel, restaurant..."
                className="w-full bg-transparent text-sm font-medium text-slate-950 placeholder:text-slate-400 focus:outline-none py-2"
              />
            </div>

            <div className="hidden sm:block w-px h-7 bg-slate-200 my-auto" />

            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-slate-50 sm:bg-transparent text-xs sm:text-sm font-medium text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Districts</option>
              {WEST_BENGAL_DISTRICTS.map((dist) => (
                <option key={dist.id} value={dist.slug}>
                  {dist.name}
                </option>
              ))}
            </select>
          </div>

          {/* Language Pills + Result Count */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200/80">
              {[
                { key: 'ALL', label: 'All' },
                { key: 'en', label: 'English' },
                { key: 'bn', label: 'বাংলা' }
              ].map((lang) => (
                <button
                  key={lang.key}
                  type="button"
                  onClick={() => setSelectedLanguage(lang.key as any)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    selectedLanguage === lang.key
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-medium text-slate-500">
              Showing <strong className="text-slate-900">{filteredArticles.length}</strong> guides
            </span>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedLanguage('ALL');
                  setSelectedLocation('ALL');
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-950 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={12} /> Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Calm Editorial Card Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
        {filteredArticles.length === 0 ? (
          <div className="p-12 rounded-3xl bg-slate-50 border border-slate-200/80 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-800">No guides match that search yet.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedLanguage('ALL');
                setSelectedLocation('ALL');
              }}
              className="px-5 py-2.5 rounded-full bg-slate-950 text-white text-xs font-semibold cursor-pointer"
            >
              Show All {articles.length} Guides
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredArticles.map((article) => {
              const is2027 = article.title.includes('2027') || (article.seoTitle || '').includes('2027');
              const locName = (article.localities && article.localities[0]) ||
                (article.districts && article.districts[0]?.replace(/-/g, ' '));
              const snippet =
                article.excerpt ||
                (article.content || '').replace(/#|\*|\[|\]|\(.*?\)|---/g, '').replace(/\s+/g, ' ').trim();

              return (
                <Link
                  key={article.id || article.slug}
                  to={`/blog/${article.slug}`}
                  className="group p-6 rounded-2xl bg-white border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_32px_rgba(15,23,42,0.08)] hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                        <span className={`w-2 h-2 rounded-full ${is2027 ? 'bg-emerald-500' : 'bg-blue-500'}`} />
                        {article.language === 'bn' ? 'বাংলা' : 'English'}
                        {is2027 && <span className="text-emerald-700 font-bold">&bull; 2027</span>}
                      </span>
                      {locName && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 capitalize truncate">
                          <MapPin size={11} />
                          {locName}
                        </span>
                      )}
                    </div>

                    <h2 className="text-[16px] font-bold tracking-tight text-slate-950 group-hover:text-blue-700 transition-colors leading-snug line-clamp-2">
                      {article.title}
                    </h2>

                    <p className="mt-2.5 text-[13px] text-slate-600 leading-relaxed line-clamp-3">
                      {snippet}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={(e) => handleShare(e, article)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-slate-900 cursor-pointer"
                      aria-label="Share guide"
                    >
                      {copiedSlug === article.slug ? (
                        <>
                          <Check size={12} className="text-emerald-600" />
                          <span className="text-emerald-700">Copied</span>
                        </>
                      ) : (
                        <>
                          <Share2 size={12} />
                          <span>Share</span>
                        </>
                      )}
                    </button>

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                      <span>Read guide</span>
                      <ArrowUpRight size={14} className="text-slate-400 group-hover:text-blue-700 transition-colors" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Conversion Funnel */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-2">
        <RevenueBanner context="article" />
      </section>
    </main>
  );
};

export default BlogPage;
