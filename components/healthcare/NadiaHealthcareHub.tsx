// Conflux AI — Nadia District Healthcare Intelligence Hub (/healthcare/nadia)
// Bilingual (English + বাংলা), zero-hallucination public healthcare directory & emergency guide.
// Strictly separates facility existence from live operational status, services, and scheme empanelment.

import React, { useMemo, useState } from 'react';
import {
  Phone,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  ExternalLink,
  Search,
  Droplets,
  Building2,
  Stethoscope,
  Microscope,
  ArrowRight,
  Globe,
  CheckCircle2,
  Info,
  Clock,
  Pill
} from 'lucide-react';
import { Link } from 'react-router-dom';
import staticBusinessesJson from '../../public/data/businesses.json';
import { DOCTOR_SPECIALTIES, NADIA_DOCTORS } from '../../data/nadiaDoctors';
import type { ConfluxBusiness } from '../../types/business';
import { RevenueBanner } from '../common/RevenueBanner';

type Lang = 'en' | 'bn';
type CategoryFilter = 'ALL' | 'GOVT' | 'HOSPITAL' | 'DIAGNOSTIC' | 'DENTAL';

const HELPLINES = [
  { number: '112', labelEn: 'National Emergency', labelBn: 'জাতীয় জরুরি নম্বর', noteEn: 'Police / Fire / Medical', noteBn: 'পুলিশ / অগ্নিনির্বাপণ / চিকিৎসা', tone: 'bg-rose-50 border-rose-200 text-rose-900' },
  { number: '108', labelEn: 'Ambulance', labelBn: 'অ্যাম্বুলেন্স', noteEn: 'Confirm local availability', noteBn: 'স্থানীয় প্রাপ্যতা যাচাই করুন', tone: 'bg-amber-50 border-amber-200 text-amber-900' },
  { number: '102', labelEn: 'Maternal & Child', labelBn: 'মাতৃ ও শিশু অ্যাম্বুলেন্স', noteEn: 'Govt health transport', noteBn: 'সরকারি স্বাস্থ্য পরিবহন', tone: 'bg-blue-50 border-blue-200 text-blue-900' },
  { number: '18003455384', labelEn: 'Swasthya Sathi (24×7)', labelBn: 'স্বাস্থ্যসাথী (২৪×৭)', noteEn: 'Official toll-free helpdesk', noteBn: 'অফিশিয়াল টোল-ফ্রি হেল্পলাইন', tone: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
  { number: '14416', labelEn: 'Tele-MANAS', labelBn: 'টেলি-মানস', noteEn: 'Mental health support', noteBn: 'মানসিক স্বাস্থ্য সহায়তা', tone: 'bg-indigo-50 border-indigo-200 text-indigo-900' }
];

const OFFICIAL_PORTALS = [
  {
    nameEn: 'e-RaktKosh (Live Blood Bank Stock)',
    nameBn: 'ই-রক্তকোষ (লাইভ ব্লাড ব্যাংক স্টক)',
    descEn: 'Select Nadia → town → blood group & component. Call the blood centre to reconfirm before travelling.',
    descBn: 'নদীয়া → শহর → রক্তের গ্রুপ নির্বাচন করুন। যাওয়ার আগে ব্লাড ব্যাংকে ফোন করে নিশ্চিত হন।',
    url: 'https://eraktkosh.mohfw.gov.in/',
    icon: Droplets
  },
  {
    nameEn: 'Swasthya Sathi Hospital Lookup',
    nameBn: 'স্বাস্থ্যসাথী হাসপাতাল তালিকা',
    descEn: 'Check active empanelment status before planning cashless admission.',
    descBn: 'ভর্তির আগে অফিসিয়াল পোর্টালে হাসপাতালের সক্রিয় তালিকা যাচাই করুন।',
    url: 'https://swasthyasathi.gov.in/',
    icon: ShieldCheck
  },
  {
    nameEn: 'Nadia District Hospitals Directory',
    nameBn: 'নদীয়া জেলা সরকারি হাসপাতাল তালিকা',
    descEn: 'Official district administration public facility directory (nadia.gov.in).',
    descBn: 'নদীয়া জেলা প্রশাসনের সরকারি স্বাস্থ্যকেন্দ্রের তালিকা (nadia.gov.in)।',
    url: 'https://nadia.gov.in/public-utility-category/hospitals/',
    icon: Building2
  },
  {
    nameEn: 'AIIMS Kalyani Official Portal',
    nameBn: 'এইমস কল্যাণী অফিসিয়াল পোর্টাল',
    descEn: 'Check latest OPD appointment & service notices directly.',
    descBn: 'সর্বশেষ ওপিডি অ্যাপয়েন্টমেন্ট ও পরিষেবার তথ্য সরাসরি দেখুন।',
    url: 'https://aiimskalyani.edu.in/',
    icon: Globe
  }
];

const SUBDIVISIONS = [
  { name: 'Kalyani', towns: 'Kalyani · Haringhata · Chakdaha' },
  { name: 'Ranaghat', towns: 'Ranaghat · Santipur · Fulia · Birnagar · Habibpur' },
  { name: 'Krishnanagar Sadar', towns: 'Krishnanagar · Nabadwip · Chapra · Bagula' },
  { name: 'Tehatta', towns: 'Tehatta · Karimpur · Palashipara' }
];

const ALL_NADIA_HEALTHCARE = (staticBusinessesJson as unknown as ConfluxBusiness[]).filter(
  (b) =>
    b.status === 'PUBLISHED' &&
    b.location?.district?.toLowerCase() === 'nadia' &&
    (b.categoryId === 'govt-hospital' || b.categoryId === 'private-hospital' || b.categoryId === 'healthcare')
);

const getFacilityGroup = (b: ConfluxBusiness): Exclude<CategoryFilter, 'ALL'> => {
  if (b.categoryId === 'govt-hospital') return 'GOVT';
  if (b.categoryId === 'private-hospital') return 'HOSPITAL';
  if ((b.categoryName || '').toLowerCase().includes('dental')) return 'DENTAL';
  return 'DIAGNOSTIC';
};

const extractHighlights = (b: ConfluxBusiness): string[] => {
  const hay = `${(b.services || []).join(' ')} ${b.evidenceSummary || ''}`;
  const tags: string[] = [];
  if (/\bMRI\b/i.test(hay)) tags.push('MRI');
  if (/\bCT Scan\b/i.test(hay)) tags.push('CT Scan');
  if (/\bDialysis\b/i.test(hay)) tags.push('Dialysis');
  if (/\bNICU\b/i.test(hay)) tags.push('NICU');
  if (/\bICU\b/i.test(hay)) tags.push('ICU');
  if (/Swasthya Sathi listed/i.test(hay)) tags.push('Swasthya Sathi*');
  if (/\bNABL\b/i.test(hay)) tags.push('NABL*');
  if (/\bNABH\b/i.test(hay)) tags.push('NABH*');
  return tags.slice(0, 4);
};

type OpdStatus = 'TODAY' | 'NOT_TODAY' | 'BY_APPOINTMENT' | 'UNVERIFIED';

const DAY_INDEX: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6
};

const getIstNowInfo = () => {
  const iso = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const weekday = dt.getUTCDay();
  const nthWeekday = Math.ceil(d / 7);
  const display = dt.toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'short'
  });
  const isChristmas = m === 12 && d === 25;
  return { iso, y, m, d, weekday, nthWeekday, display, isChristmas };
};

const checkOpdToday = (schedule: string | undefined, weekday: number, nthWeekday: number): OpdStatus => {
  if (!schedule) return 'UNVERIFIED';
  const s = schedule.toLowerCase();
  if (s.includes('by appointment') && !/\b(mon|tue|wed|thu|fri|sat|sun|daily)\b/.test(s)) {
    return 'BY_APPOINTMENT';
  }
  if (s.includes('daily') || (s.includes('mon') && s.includes('sun'))) {
    return 'TODAY';
  }
  if (/monday\s*[–-]\s*friday|mon\s*[–-]\s*fri/.test(s)) {
    return weekday >= 1 && weekday <= 5 ? 'TODAY' : 'NOT_TODAY';
  }
  const nthMatch = s.match(/1st\s*(?:&|and)\s*3rd\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/);
  if (nthMatch) {
    const targetDay = DAY_INDEX[nthMatch[1]];
    return weekday === targetDay && (nthWeekday === 1 || nthWeekday === 3) ? 'TODAY' : 'NOT_TODAY';
  }
  const matchedDays = new Set<number>();
  Object.entries(DAY_INDEX).forEach(([token, idx]) => {
    const re = new RegExp(`\\b${token}\\b`, 'i');
    if (re.test(s)) matchedDays.add(idx);
  });
  if (matchedDays.size === 0) return 'UNVERIFIED';
  return matchedDays.has(weekday) ? 'TODAY' : 'NOT_TODAY';
};

export const NadiaHealthcareHub: React.FC = () => {
  const [lang, setLang] = useState<Lang>('en');
  const [cityFilter, setCityFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');
  const [query, setQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('ALL');
  const [docCityFilter, setDocCityFilter] = useState<string>('ALL');
  const [sittingTodayOnly, setSittingTodayOnly] = useState<boolean>(false);

  const istToday = useMemo(() => getIstNowInfo(), []);

  const sittingTodayCount = useMemo(() => {
    return NADIA_DOCTORS.filter((d) =>
      d.chambers.some((c) => checkOpdToday(c.opdSchedule, istToday.weekday, istToday.nthWeekday) === 'TODAY')
    ).length;
  }, [istToday.weekday, istToday.nthWeekday]);

  const filteredDoctors = useMemo(() => {
    return NADIA_DOCTORS.filter((d) => {
      if (specialtyFilter !== 'ALL' && d.specialtySlug !== specialtyFilter) return false;
      if (docCityFilter !== 'ALL' && !d.chambers.some((c) => c.city === docCityFilter)) return false;
      if (
        sittingTodayOnly &&
        !d.chambers.some(
          (c) =>
            (docCityFilter === 'ALL' || c.city === docCityFilter) &&
            checkOpdToday(c.opdSchedule, istToday.weekday, istToday.nthWeekday) === 'TODAY'
        )
      ) {
        return false;
      }
      return true;
    });
  }, [specialtyFilter, docCityFilter, sittingTodayOnly, istToday.weekday, istToday.nthWeekday]);

  const doctorTownCounts = useMemo(() => {
    const map: Record<string, number> = {};
    NADIA_DOCTORS.forEach((d) => {
      const uniqueCities = new Set(d.chambers.map((c) => c.city));
      uniqueCities.forEach((c) => {
        map[c] = (map[c] || 0) + 1;
      });
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, []);

  const towns = useMemo(() => {
    const set = new Set<string>();
    ALL_NADIA_HEALTHCARE.forEach((b) => {
      if (b.location?.city) set.add(b.location.city.toLowerCase());
    });
    return Array.from(set).sort();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_NADIA_HEALTHCARE.filter((b) => {
      if (cityFilter !== 'ALL' && b.location.city.toLowerCase() !== cityFilter) return false;
      if (categoryFilter !== 'ALL' && getFacilityGroup(b) !== categoryFilter) return false;
      if (q) {
        const hay = `${b.name} ${b.categoryName || ''} ${b.location.city} ${b.location.locality || ''} ${b.location.fullAddress || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cityFilter, categoryFilter, query]);

  const counts = useMemo(() => {
    return {
      total: ALL_NADIA_HEALTHCARE.length,
      govt: ALL_NADIA_HEALTHCARE.filter((b) => getFacilityGroup(b) === 'GOVT').length,
      hospital: ALL_NADIA_HEALTHCARE.filter((b) => getFacilityGroup(b) === 'HOSPITAL').length,
      diag: ALL_NADIA_HEALTHCARE.filter((b) => getFacilityGroup(b) === 'DIAGNOSTIC').length,
      dental: ALL_NADIA_HEALTHCARE.filter((b) => getFacilityGroup(b) === 'DENTAL').length
    };
  }, []);

  return (
    <main className="min-h-screen bg-white text-slate-950 font-inter pb-24">
      {/* 1. Editorial Header with Language Switch */}
      <section className="relative pt-28 sm:pt-32 pb-10 sm:pb-12 px-4 sm:px-6 lg:px-10 border-b border-slate-200/70 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(16,185,129,0.08), transparent 70%), linear-gradient(to right, rgba(15,23,42,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.03) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 56px 56px, 56px 56px',
            maskImage: 'linear-gradient(to bottom, black 65%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 65%, transparent 100%)'
          }}
        />

        <div className="max-w-4xl mx-auto text-center">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/90 text-slate-700 text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {lang === 'en' ? 'Nadia District • Source-Verified Baseline' : 'নদীয়া জেলা • সরকারি সূত্র-ভিত্তিক তালিকা'}
            </span>
            <div className="inline-flex rounded-full bg-slate-100 border border-slate-200 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${lang === 'en' ? 'bg-slate-950 text-white' : 'text-slate-600'}`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${lang === 'bn' ? 'bg-slate-950 text-white' : 'text-slate-600'}`}
              >
                বাংলা
              </button>
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-slate-950">
            {lang === 'en' ? (
              <>
                Nadia District{' '}
                <span className="bg-gradient-to-r from-emerald-700 to-blue-700 bg-clip-text text-transparent">
                  Healthcare Hub
                </span>
              </>
            ) : (
              <>
                নদীয়া জেলা{' '}
                <span className="bg-gradient-to-r from-emerald-700 to-blue-700 bg-clip-text text-transparent">
                  স্বাস্থ্যসেবা সহায়িকা
                </span>
              </>
            )}
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            {lang === 'en'
              ? 'Official emergency helplines, government hospitals, verified public portals (blood bank & Swasthya Sathi), diagnostic labs, and dental clinics across Nadia.'
              : 'জরুরি হেল্পলাইন, সরকারি হাসপাতাল, রক্তের ব্যাংক ও স্বাস্থ্যসাথী পোর্টাল, ডায়াগনস্টিক ল্যাব এবং ডেন্টাল ক্লিনিকের নির্ভরযোগ্য তথ্য।'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href="#doctors"
              onClick={() => setSittingTodayOnly(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
            >
              <Clock size={13} />
              {lang === 'en'
                ? `Published OPD Today (${sittingTodayCount})`
                : `আজ ওপিডি তালিকাভুক্ত (${sittingTodayCount})`}
            </a>
            <Link
              to="/health-tracker"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-semibold transition-colors"
            >
              <Pill size={13} />
              {lang === 'en' ? 'Daily Medicine & BP Tracker (Free)' : 'দৈনিক ওষুধ ও বিপি ডায়েরি (ফ্রি)'}
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 space-y-12">
        {/* 2. Emergency Helplines (Always Free, Zero Ads) */}
        <section className="space-y-3" aria-label="Official Emergency Helplines">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              {lang === 'en' ? 'Official Emergency & Health Helplines (Free Public Info)' : 'সরকারি জরুরি ও স্বাস্থ্য হেল্পলাইন'}
            </h2>
            <span className="text-[11px] text-slate-500">
              {lang === 'en' ? 'Confirm local vehicle/service availability directly' : 'স্থানীয় পরিষেবার প্রাপ্যতা সরাসরি যাচাই করুন'}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {HELPLINES.map((h) => (
              <a
                key={h.number}
                href={`tel:${h.number}`}
                className={`p-4 rounded-2xl border transition-transform hover:-translate-y-0.5 ${h.tone}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-lg font-extrabold tracking-tight tabular-nums">{h.number}</span>
                  <Phone size={14} className="opacity-70 shrink-0" />
                </div>
                <div className="text-xs font-bold mt-1">{lang === 'en' ? h.labelEn : h.labelBn}</div>
                <div className="text-[10px] opacity-80 mt-0.5">{lang === 'en' ? h.noteEn : h.noteBn}</div>
              </a>
            ))}
          </div>
        </section>

        {/* 3. Critical Patient Safety Notices */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-950 flex items-start gap-3 leading-relaxed">
            <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block mb-1">
                {lang === 'en' ? 'AIIMS Kalyani — Verify Emergency & OPD Before Travelling' : 'এইমস কল্যাণী — যাওয়ার আগে ওপিডি ও জরুরি পরিষেবা যাচাই করুন'}
              </strong>
              {lang === 'en'
                ? 'Older official AIIMS clinical-services documents stated emergency services were not available at the time of issue. Always confirm live OPD & emergency status on aiimskalyani.edu.in before travelling.'
                : 'পুরনো সরকারি নথিতে জরুরি পরিষেবা চালু না থাকার উল্লেখ ছিল। তাই যাওয়ার আগে অবশ্যই aiimskalyani.edu.in পোর্টালে সর্বশেষ তথ্য দেখে নিন।'}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 flex items-start gap-3 leading-relaxed">
            <Info size={18} className="text-blue-700 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-slate-950 mb-1">
                {lang === 'en' ? 'Data Integrity Standard (Checked 25 Dec 2026)' : 'তথ্যের স্বচ্ছতা নীতি (যাচাই: ২৫ ডিসেম্বর ২০২৬)'}
              </strong>
              {lang === 'en'
                ? 'Listing existence ≠ live OPD timing, blood stock, MRI/CT availability, or Swasthya Sathi acceptance. Placeholder numbers (e.g. 03472-000000) are deliberately excluded.'
                : 'কোনো হাসপাতালের নাম থাকা মানেই সব বিভাগ বা স্বাস্থ্যসাথী চালু আছে এমন নয়। অযাচাইকৃত ফোন নম্বর বা ভুল তথ্য এখানে রাখা হয়নি।'}
            </div>
          </div>
        </section>

        {/* 4. Interactive Nadia Healthcare Finder */}
        <section className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950">
                {lang === 'en' ? `Nadia Facilities (${filtered.length} of ${counts.total})` : `নদীয়ার স্বাস্থ্যকেন্দ্র (${filtered.length} / ${counts.total})`}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {lang === 'en'
                  ? `${counts.govt} govt hospitals/BPHCs · ${counts.hospital} private hospitals · ${counts.diag} labs & scans · ${counts.dental} dental clinics`
                  : `${counts.govt}টি সরকারি · ${counts.hospital}টি বেসরকারি হাসপাতাল · ${counts.diag}টি ল্যাব ও স্ক্যান · ${counts.dental}টি ডেন্টাল ক্লিনিক`}
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'en' ? 'Search hospital, lab, road...' : 'হাসপাতাল, ল্যাব বা এলাকা খুঁজুন...'}
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 bg-slate-50/70 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-blue-600"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {([
              { id: 'ALL', label: lang === 'en' ? `All (${counts.total})` : `সব (${counts.total})` },
              { id: 'GOVT', label: lang === 'en' ? `Govt (${counts.govt})` : `সরকারি (${counts.govt})` },
              { id: 'HOSPITAL', label: lang === 'en' ? `Private Hospitals (${counts.hospital})` : `হাসপাতাল (${counts.hospital})` },
              { id: 'DIAGNOSTIC', label: lang === 'en' ? `Labs & Scans (${counts.diag})` : `ল্যাব ও স্ক্যান (${counts.diag})` },
              { id: 'DENTAL', label: lang === 'en' ? `Dental (${counts.dental})` : `ডেন্টাল (${counts.dental})` }
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCategoryFilter(t.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  categoryFilter === t.id
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            ))}

            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              aria-label="Filter by town"
              className="ml-auto px-3.5 py-2 rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <option value="ALL">{lang === 'en' ? 'All Nadia Towns' : 'সব শহর'}</option>
              {towns.map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Facility Cards Grid */}
          {filtered.length === 0 ? (
            <div className="p-10 rounded-3xl border border-slate-200 bg-slate-50 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">
                {lang === 'en' ? 'No verified listings match that filter yet.' : 'এই ফিল্টারে এখনো কোনো তালিকা নেই।'}
              </p>
              <p className="text-xs text-slate-500">
                {lang === 'en' ? 'Know a genuine clinic or lab in this town? Submit it free.' : 'এই এলাকার কোনো ক্লিনিক বা ল্যাব জানলে বিনামূল্যে যোগ করুন।'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((b) => {
                const grp = getFacilityGroup(b);
                const badge =
                  grp === 'GOVT'
                    ? { label: lang === 'en' ? 'Govt Facility' : 'সরকারি', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: Building2 }
                    : grp === 'HOSPITAL'
                    ? { label: lang === 'en' ? 'Private Hospital' : 'বেসরকারি হাসপাতাল', cls: 'bg-indigo-50 text-indigo-800 border-indigo-200', icon: Building2 }
                    : grp === 'DENTAL'
                    ? { label: lang === 'en' ? 'Dental Clinic' : 'ডেন্টাল', cls: 'bg-cyan-50 text-cyan-800 border-cyan-200', icon: Stethoscope }
                    : { label: lang === 'en' ? 'Lab / Imaging' : 'ল্যাব / স্ক্যান', cls: 'bg-blue-50 text-blue-800 border-blue-200', icon: Microscope };
                const Icon = badge.icon;
                const highlights = extractHighlights(b);
                return (
                  <div
                    key={b.id}
                    className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${badge.cls}`}>
                          <Icon size={11} />
                          {badge.label}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 capitalize">
                          {b.location.city}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-950 tracking-tight leading-snug">
                        <Link to={`/business/${b.slug}`} className="hover:text-blue-700 transition-colors">
                          {b.name}
                        </Link>
                      </h3>

                      <p className="text-xs text-slate-600 leading-relaxed flex items-start gap-1.5">
                        <MapPin size={13} className="text-slate-400 shrink-0 mt-0.5" />
                        <span>{b.location.fullAddress}</span>
                      </p>

                      {highlights.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {highlights.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {b.contact?.phone && (
                        <a
                          href={`tel:${b.contact.phone}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                        >
                          <Phone size={12} /> {b.contact.phone}
                        </a>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                      <Link
                        to={`/business/${b.slug}`}
                        className="font-semibold text-slate-900 hover:text-blue-700 inline-flex items-center gap-1"
                      >
                        {lang === 'en' ? 'View Details' : 'বিস্তারিত'} <ArrowRight size={13} />
                      </Link>
                      {b.contact?.googleMapsUrl && (
                        <a
                          href={b.contact.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 font-medium"
                        >
                          Maps <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 4B. Doctors by Specialization (Source-Verified Official Rosters) */}
        <section id="doctors" className="space-y-5 scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950">
                {lang === 'en'
                  ? `Doctors by Specialization (${filteredDoctors.length} of ${NADIA_DOCTORS.length})`
                  : `বিভাগ অনুযায়ী চিকিৎসক (${filteredDoctors.length} / ${NADIA_DOCTORS.length})`}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                {lang === 'en'
                  ? 'Compiled strictly from official hospital & clinic websites (checked 25 Dec 2026). No fabricated ratings or scraped photos — always confirm visiting days before travelling.'
                  : 'সরকারি ও বেসরকারি হাসপাতালের অফিসিয়াল ওয়েবসাইট থেকে সংগৃহীত (যাচাই: ২৫ ডিসেম্বর ২০২৬)। কোনো ভুয়া রেটিং নেই — যাওয়ার আগে চেম্বারের দিন নিশ্চিত করে নিন।'}
              </p>
            </div>

            <select
              value={docCityFilter}
              onChange={(e) => setDocCityFilter(e.target.value)}
              aria-label="Filter doctors by town"
              className="px-3.5 py-2 rounded-full border border-slate-200 bg-white text-xs font-semibold text-slate-800 cursor-pointer self-start md:self-auto"
            >
              <option value="ALL">
                {lang === 'en' ? `All Towns (${NADIA_DOCTORS.length})` : `সব শহর (${NADIA_DOCTORS.length})`}
              </option>
              {doctorTownCounts.map(([city, count]) => (
                <option key={city} value={city}>
                  {city.charAt(0).toUpperCase() + city.slice(1)} ({count})
                </option>
              ))}
            </select>
          </div>

          <p className="text-[11px] text-slate-500">
            {lang === 'en'
              ? 'Covered from official websites today: Kalyani, Nabadwip, Chakdaha, Ranaghat & Krishnanagar. Official doctor rosters for Santipur, Tehatta, Karimpur, Haringhata, Birnagar & Bagula are not yet published here (we never add unverified doctor names).'
              : 'বর্তমানে অফিসিয়াল ওয়েবসাইট থেকে যাচাইকৃত শহর: কল্যাণী, নবদ্বীপ, চাকদহ, রানাঘাট ও কৃষ্ণনগর। শান্তিপুর, তেহট্ট, করিমপুর, হরিণঘাটা, বীরনগর ও বগুলার তথ্য যাচাইয়ের পর যোগ করা হবে।'}
          </p>

          {/* Sitting Today Highlight Strip */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs">
              <div className="font-bold text-emerald-950 flex flex-wrap items-center gap-2">
                <Clock size={14} className="text-emerald-700 shrink-0" />
                <span>
                  {lang === 'en'
                    ? `Today (${istToday.display}): ${sittingTodayCount} doctor chambers match published OPD days`
                    : `আজ (${istToday.display}): ${sittingTodayCount} জন ডাক্তারের প্রকাশিত ওপিডি দিন মিলছে`}
                </span>
              </div>
              <p className="text-[11px] text-emerald-900/85">
                {istToday.isChristmas
                  ? lang === 'en'
                    ? 'Note: Today is Christmas Day (25 Dec) — government OPDs and many private chambers may be closed. Always call before travelling.'
                    : 'বিশেষ দ্রষ্টব্য: আজ বড়দিন (২৫ ডিসেম্বর) — সরকারি ওপিডি ও অনেক প্রাইভেট চেম্বার বন্ধ থাকতে পারে। যাওয়ার আগে ফোন করে নিন।'
                  : lang === 'en'
                    ? 'Based only on officially published schedules. Always call the booking phone before travelling.'
                    : 'অফিশিয়াল প্রকাশিত সময়সূচি অনুযায়ী। যাওয়ার আগে অবশ্যই ফোনে নিশ্চিত করে নিন।'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSittingTodayOnly((v) => !v)}
              className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors self-start sm:self-auto ${
                sittingTodayOnly
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'bg-white text-emerald-900 border border-emerald-300 hover:bg-emerald-100/70'
              }`}
            >
              {sittingTodayOnly
                ? lang === 'en' ? 'Showing Today ✓' : 'আজকের তালিকা চালু ✓'
                : lang === 'en' ? 'Show Only Today' : 'শুধু আজকের ডাক্তার দেখুন'}
            </button>
          </div>

          {/* Specialty Chips */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSpecialtyFilter('ALL')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                specialtyFilter === 'ALL'
                  ? 'bg-slate-950 text-white border-slate-950'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {lang === 'en' ? 'All Specialties' : 'সব বিভাগ'}
            </button>
            {DOCTOR_SPECIALTIES.map((sp) => (
              <button
                key={sp.slug}
                type="button"
                onClick={() => setSpecialtyFilter(sp.slug)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  specialtyFilter === sp.slug
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {lang === 'en' ? sp.en : sp.bn}
              </button>
            ))}
          </div>

          {/* Doctor Cards */}
          {filteredDoctors.length === 0 ? (
            <div className="p-8 rounded-2xl border border-slate-200 bg-slate-50 text-center text-xs text-slate-600">
              {lang === 'en'
                ? 'No verified doctors listed for this town & specialty yet.'
                : 'এই শহর ও বিভাগে এখনো কোনো যাচাইকৃত তালিকা নেই।'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div
                        aria-hidden="true"
                        className="w-11 h-11 shrink-0 rounded-2xl bg-gradient-to-br from-slate-900 to-blue-800 text-white text-sm font-bold flex items-center justify-center shadow-sm"
                      >
                        {doc.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-100 text-[10px] font-semibold mb-1">
                          {lang === 'en' ? doc.specialtyName : doc.specialtyNameBn}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-slate-950 leading-snug">
                          {doc.name}
                        </h3>
                        <p className="text-[11px] font-medium text-slate-600 leading-snug mt-0.5">
                          {doc.qualifications}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      {doc.chambers.map((ch, idx) => (
                        <div key={idx} className="text-xs space-y-1 bg-slate-50/70 rounded-xl p-2.5 border border-slate-100">
                          <div className="font-semibold text-slate-900 leading-snug">
                            {ch.hospital}{' '}
                            <span className="font-normal text-slate-500 capitalize">({ch.city})</span>
                          </div>
                          {ch.opdSchedule && (
                            <div className="text-[11px] text-emerald-700 font-medium flex flex-wrap items-center gap-1.5">
                              <span>{lang === 'en' ? 'Published OPD:' : 'ওপিডি:'} {ch.opdSchedule}</span>
                              {checkOpdToday(ch.opdSchedule, istToday.weekday, istToday.nthWeekday) === 'TODAY' && (
                                <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[9px] font-bold uppercase tracking-wide">
                                  {lang === 'en' ? 'Matches Today' : 'আজ তালিকাভুক্ত'}
                                </span>
                              )}
                            </div>
                          )}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            {ch.bookingPhone && (
                              <a
                                href={`tel:${ch.bookingPhone.replace(/[^0-9+]/g, '')}`}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline"
                              >
                                <Phone size={11} /> {ch.bookingPhone}
                              </a>
                            )}
                            <a
                              href={ch.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 hover:text-slate-900"
                            >
                              {lang === 'en' ? 'Official source' : 'অফিশিয়াল সূত্র'} <ExternalLink size={10} />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="text-[11px] text-slate-500 leading-relaxed">
            {lang === 'en' ? (
              <>
                <strong>No fake photos or rankings:</strong> Official initials are displayed to respect image rights. Are you a listed doctor or clinic?{' '}
                <Link to="/list-business" className="text-blue-700 font-semibold hover:underline">
                  Send your authorized photo &amp; updated OPD timings free &rarr;
                </Link>
              </>
            ) : (
              <>
                <strong>কোনো ভুয়া ছবি বা রেটিং নেই:</strong> আপনি কি তালিকাভুক্ত চিকিৎসক বা ক্লিনিক?{' '}
                <Link to="/list-business" className="text-blue-700 font-semibold hover:underline">
                  আপনার অনুমোদিত ছবি ও আপডেট ওপিডি সময় বিনামূল্যে পাঠান &rarr;
                </Link>
              </>
            )}
          </p>
        </section>

        {/* 5. Official Live Registries (Blood Bank, Swasthya Sathi) */}
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-slate-950">
            {lang === 'en' ? 'Official Live Checks (Blood Bank & Swasthya Sathi)' : 'সরকারি লাইভ যাচাই পোর্টাল'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {OFFICIAL_PORTALS.map((p) => {
              const Icon = p.icon;
              return (
                <a
                  key={p.url}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:border-blue-400 hover:bg-white transition-all flex items-start gap-3.5 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-700 shrink-0">
                    <Icon size={18} />
                  </div>
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="text-sm font-bold text-slate-950 group-hover:text-blue-700 flex items-center gap-1.5">
                      <span>{lang === 'en' ? p.nameEn : p.nameBn}</span>
                      <ExternalLink size={12} className="text-slate-400 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {lang === 'en' ? p.descEn : p.descBn}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* 6. 2027 Guides + 4 Subdivisions */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-50/70 border border-slate-200/80 space-y-4">
            <h2 className="text-lg font-bold tracking-[-0.02em] text-slate-950">
              {lang === 'en' ? 'Nadia Patient & Clinic Guides' : 'নদীয়া স্বাস্থ্য গাইড'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: 'Best Diagnostic Centres in Ranaghat (2027)', to: '/blog/best-diagnostic-centres-pathology-labs-ranaghat-2027' },
                { title: 'Best Hospitals & Dental Clinics in Ranaghat (2027)', to: '/blog/best-hospitals-dental-clinics-ranaghat-2027' },
                { title: 'Best Diagnostic & Imaging (MRI/CT) in Krishnanagar (2027)', to: '/blog/best-diagnostic-imaging-centres-krishnanagar-2027' },
                { title: 'Best Dental Clinics in Krishnanagar (2027)', to: '/blog/best-dental-clinics-krishnanagar-2027' },
                { title: 'Best Hospitals & Diagnostic Labs in Kalyani (2027)', to: '/blog/best-hospitals-diagnostic-labs-kalyani-2027' },
                { title: 'Kalyani Clinics OPD & WhatsApp Reports', to: '/blog/kalyani-diagnostic-lab-report-home-sample-whatsapp-automation' }
              ].map((g) => (
                <Link
                  key={g.to}
                  to={g.to}
                  className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-blue-400 text-xs font-semibold text-slate-900 hover:text-blue-700 flex items-center justify-between gap-2 transition-colors"
                >
                  <span>{g.title}</span>
                  <ArrowRight size={14} className="shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-3xl bg-slate-50/70 border border-slate-200/80 space-y-3">
            <h2 className="text-lg font-bold tracking-[-0.02em] text-slate-950">
              {lang === 'en' ? '4 Subdivisions · 18 Blocks' : '৪টি মহকুমা · ১৮টি ব্লক'}
            </h2>
            <div className="space-y-2">
              {SUBDIVISIONS.map((s) => (
                <div key={s.name} className="p-3 rounded-xl bg-white border border-slate-200/70 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-emerald-600" /> {s.name}
                  </span>
                  <span className="text-slate-500 text-right">{s.towns}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Clinic/Lab Owner Funnel + Live AdSense (cleanly below public emergency info) */}
        <RevenueBanner context="article" />

        <p className="text-[11px] text-slate-400 text-center max-w-3xl mx-auto leading-relaxed">
          {lang === 'en'
            ? 'Disclaimer: Conflux AI is an informational public directory, not a medical provider or emergency dispatch service. In a medical emergency, call 112 / 108 or visit the nearest emergency department immediately.'
            : 'বিশেষ দ্রষ্টব্য: Conflux AI একটি তথ্যভিত্তিক ডিরেক্টরি — এটি কোনো চিকিৎসা পরিষেবা বা জরুরি অ্যাম্বুলেন্স সংস্থা নয়। জরুরি অবস্থায় অবিলম্বে ১১২ / ১০৮ নম্বরে কল করুন বা নিকটবর্তী জরুরি বিভাগে যান।'}
        </p>
      </div>
    </main>
  );
};

export default NadiaHealthcareHub;
