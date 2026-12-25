// Conflux AI — Free Bilingual Family Health Tracker (/health-tracker)
// 100% phone-local (localStorage), zero login, ₹0 fixed cost, DPDP-friendly.
// Daily medicine checklist (auto-resets every midnight IST), BP/sugar log with simple trend SVG,
// family profiles (Myself / Maa / Baba), next visit & emergency card, and 1-tap WhatsApp summary.
// Personal tracking utility ONLY — NOT medical advice or diagnosis.

import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Pill,
  Activity,
  Phone,
  Plus,
  Trash2,
  Check,
  Sun,
  Sunset,
  Moon,
  Share2,
  Download,
  Smartphone,
  ShieldCheck,
  ArrowRight,
  CalendarDays,
  AlertTriangle,
  Stethoscope,
  Flame,
  UserPlus,
  RotateCcw
} from 'lucide-react';
import { RevenueBanner } from '../common/RevenueBanner';

type Lang = 'en' | 'bn';
type TrackerTab = 'MEDS' | 'VITALS' | 'CARD';
type TimeSlot = 'morning' | 'afternoon' | 'night';
type ReadingKind = 'bp' | 'sugar_fasting' | 'sugar_pp' | 'sugar_random';

interface MedicineItem {
  id: string;
  memberId: string;
  name: string;
  note?: string;
  slots: TimeSlot[];
}

interface VitalReading {
  id: string;
  memberId: string;
  kind: ReadingKind;
  sys?: number;
  dia?: number;
  pulse?: number;
  value?: number;
  note?: string;
  recordedAt: string; // ISO timestamp
  dateIso: string; // YYYY-MM-DD in IST
}

interface VisitCard {
  bloodGroup: string;
  allergies: string;
  doctorOrClinic: string;
  clinicPhone: string;
  nextVisitDate: string;
  notes: string;
}

interface FamilyMember {
  id: string;
  name: string;
  card: VisitCard;
}

interface HealthStore {
  version: 1;
  lang: Lang;
  activeMemberId: string;
  members: FamilyMember[];
  medicines: MedicineItem[];
  // Key format: `${dateIso}::${memberId}::${medId}::${slot}` -> true
  checks: Record<string, boolean>;
  readings: VitalReading[];
}

const STORAGE_KEY = 'conflux_family_health_v1';

const getIstDateParts = (offsetDays = 0) => {
  const base = new Date(Date.now() + offsetDays * 86400000);
  const iso = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(base);
  const display = base.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });
  const time = base.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
  return { iso, display, time };
};

const EMPTY_CARD: VisitCard = {
  bloodGroup: '',
  allergies: '',
  doctorOrClinic: '',
  clinicPhone: '',
  nextVisitDate: '',
  notes: ''
};

const DEFAULT_STORE: HealthStore = {
  version: 1,
  lang: 'en',
  activeMemberId: 'self',
  members: [
    { id: 'self', name: 'Myself', card: { ...EMPTY_CARD } },
    { id: 'maa', name: 'Maa', card: { ...EMPTY_CARD } },
    { id: 'baba', name: 'Baba', card: { ...EMPTY_CARD } }
  ],
  medicines: [],
  checks: {},
  readings: []
};

const loadStore = (): HealthStore => {
  if (typeof window === 'undefined') return DEFAULT_STORE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORE;
    const parsed = JSON.parse(raw) as Partial<HealthStore>;
    if (!parsed || !Array.isArray(parsed.members) || parsed.members.length === 0) {
      return DEFAULT_STORE;
    }
    return {
      version: 1,
      lang: parsed.lang === 'bn' ? 'bn' : 'en',
      activeMemberId: parsed.activeMemberId || parsed.members[0].id,
      members: parsed.members.map((m) => ({
        id: m.id,
        name: m.name || 'Member',
        card: { ...EMPTY_CARD, ...(m.card || {}) }
      })),
      medicines: Array.isArray(parsed.medicines) ? parsed.medicines : [],
      checks: parsed.checks && typeof parsed.checks === 'object' ? parsed.checks : {},
      readings: Array.isArray(parsed.readings) ? parsed.readings : []
    };
  } catch {
    return DEFAULT_STORE;
  }
};

const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

const checkKey = (dateIso: string, memberId: string, medId: string, slot: TimeSlot) =>
  `${dateIso}::${memberId}::${medId}::${slot}`;

const SLOT_META: { id: TimeSlot; en: string; bn: string; icon: React.ComponentType<{ size?: number; className?: string }>; tone: string }[] = [
  { id: 'morning', en: 'Morning', bn: 'সকাল', icon: Sun, tone: 'text-amber-600 bg-amber-50 border-amber-200/80' },
  { id: 'afternoon', en: 'Afternoon', bn: 'দুপুর', icon: Sunset, tone: 'text-orange-600 bg-orange-50 border-orange-200/80' },
  { id: 'night', en: 'Night', bn: 'রাত', icon: Moon, tone: 'text-indigo-600 bg-indigo-50 border-indigo-200/80' }
];

const KIND_LABELS: Record<ReadingKind, { en: string; bn: string }> = {
  bp: { en: 'Blood Pressure', bn: 'ব্লাড প্রেশার' },
  sugar_fasting: { en: 'Sugar (Fasting)', bn: 'সুগার (খালি পেটে)' },
  sugar_pp: { en: 'Sugar (After Meal / PP)', bn: 'সুগার (খাওয়ার পর)' },
  sugar_random: { en: 'Sugar (Random)', bn: 'সুগার (যেকোনো সময়)' }
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const MiniTrendChart: React.FC<{ points: { label: string; value: number; secondary?: number }[]; unit: string; color: string }> = ({
  points,
  unit,
  color
}) => {
  if (points.length < 2) return null;
  const maxVal = Math.max(...points.map((p) => Math.max(p.value, p.secondary || 0)), 1);
  const minVal = Math.min(...points.map((p) => Math.min(p.value, p.secondary ?? p.value)));
  const range = Math.max(maxVal - minVal, 10);
  const w = 320;
  const h = 92;
  const padX = 14;
  const padY = 14;

  const toX = (i: number) => padX + (i / (points.length - 1)) * (w - padX * 2);
  const toY = (v: number) => h - padY - ((v - minVal) / range) * (h - padY * 2);

  const pathMain = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(p.value).toFixed(1)}`).join(' ');
  const hasSecondary = points.some((p) => typeof p.secondary === 'number');
  const pathSec = hasSecondary
    ? points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(p.secondary ?? p.value).toFixed(1)}`).join(' ')
    : '';

  return (
    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
      <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 mb-1.5">
        <span>Last {points.length} readings ({unit})</span>
        <span className="tabular-nums">
          {minVal}–{maxVal} {unit}
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-24 overflow-visible" role="img" aria-label={`Trend chart in ${unit}`}>
        <path d={pathMain} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {hasSecondary && (
          <path d={pathSec} fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={toX(i)} cy={toY(p.value)} r="3.5" fill={color} />
            {typeof p.secondary === 'number' && <circle cx={toX(i)} cy={toY(p.secondary)} r="2.8" fill="#64748b" />}
          </g>
        ))}
      </svg>
    </div>
  );
};

export const HealthTrackerPage: React.FC = () => {
  const [store, setStore] = useState<HealthStore>(loadStore);
  const [tab, setTab] = useState<TrackerTab>('MEDS');
  const [today, setToday] = useState(() => getIstDateParts(0));

  // Add Member form
  const [addingMember, setAddingMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');

  // Add Medicine form
  const [medName, setMedName] = useState('');
  const [medNote, setMedNote] = useState('');
  const [medSlots, setMedSlots] = useState<TimeSlot[]>(['morning']);

  // Add Vital Reading form
  const [readingKind, setReadingKind] = useState<ReadingKind>('bp');
  const [bpSys, setBpSys] = useState('');
  const [bpDia, setBpDia] = useState('');
  const [bpPulse, setBpPulse] = useState('');
  const [sugarVal, setSugarVal] = useState('');
  const [vitalNote, setVitalNote] = useState('');
  const [vitalError, setVitalError] = useState('');

  // PWA Install prompt
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installedHint, setInstalledHint] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [store]);

  // Refresh IST day if app stays open past midnight
  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = getIstDateParts(0);
      setToday((prev) => (prev.iso !== next.iso ? next : prev));
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  // Capture Android/Chrome install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const lang = store.lang;
  const activeMember = store.members.find((m) => m.id === store.activeMemberId) || store.members[0];

  const memberMeds = useMemo(
    () => store.medicines.filter((m) => m.memberId === activeMember.id),
    [store.medicines, activeMember.id]
  );

  const memberReadings = useMemo(
    () =>
      store.readings
        .filter((r) => r.memberId === activeMember.id)
        .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()),
    [store.readings, activeMember.id]
  );

  const todayProgress = useMemo(() => {
    let total = 0;
    let done = 0;
    for (const m of memberMeds) {
      for (const s of m.slots) {
        total++;
        if (store.checks[checkKey(today.iso, activeMember.id, m.id, s)]) done++;
      }
    }
    return { total, done, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [memberMeds, store.checks, today.iso, activeMember.id]);

  // Honest consecutive-day streak strictly computed from user's own saved logs
  const streakDays = useMemo(() => {
    if (memberMeds.length === 0) return 0;
    let streak = 0;
    for (let offset = 0; offset < 60; offset++) {
      const { iso } = getIstDateParts(-offset);
      const anyChecked = memberMeds.some((m) =>
        m.slots.some((s) => Boolean(store.checks[checkKey(iso, activeMember.id, m.id, s)]))
      );
      if (offset === 0 && !anyChecked) continue; // Allow streak from yesterday if morning isn't ticked yet
      if (!anyChecked) break;
      streak++;
    }
    return streak;
  }, [memberMeds, store.checks, activeMember.id]);

  const bpPoints = useMemo(() => {
    return memberReadings
      .filter((r) => r.kind === 'bp' && typeof r.sys === 'number' && typeof r.dia === 'number')
      .slice(0, 8)
      .reverse()
      .map((r) => ({ label: r.dateIso.slice(5), value: r.sys!, secondary: r.dia! }));
  }, [memberReadings]);

  const sugarPoints = useMemo(() => {
    return memberReadings
      .filter((r) => r.kind !== 'bp' && typeof r.value === 'number')
      .slice(0, 8)
      .reverse()
      .map((r) => ({ label: r.dateIso.slice(5), value: r.value! }));
  }, [memberReadings]);

  const setLang = (next: Lang) => setStore((s) => ({ ...s, lang: next }));

  const toggleSlotInForm = (slot: TimeSlot) => {
    setMedSlots((prev) =>
      prev.includes(slot) ? (prev.length > 1 ? prev.filter((x) => x !== slot) : prev) : [...prev, slot]
    );
  };

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = medName.trim();
    if (!trimmed) return;
    const item: MedicineItem = {
      id: uid('med'),
      memberId: activeMember.id,
      name: trimmed,
      note: medNote.trim() || undefined,
      slots: medSlots
    };
    setStore((s) => ({ ...s, medicines: [...s.medicines, item] }));
    setMedName('');
    setMedNote('');
    setMedSlots(['morning']);
  };

  const handleToggleCheck = (medId: string, slot: TimeSlot) => {
    const key = checkKey(today.iso, activeMember.id, medId, slot);
    setStore((s) => ({
      ...s,
      checks: { ...s.checks, [key]: !s.checks[key] }
    }));
  };

  const handleDeleteMed = (medId: string) => {
    setStore((s) => ({
      ...s,
      medicines: s.medicines.filter((m) => m.id !== medId)
    }));
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newMemberName.trim();
    if (!trimmed) return;
    const id = uid('mem');
    setStore((s) => ({
      ...s,
      activeMemberId: id,
      members: [...s.members, { id, name: trimmed, card: { ...EMPTY_CARD } }]
    }));
    setNewMemberName('');
    setAddingMember(false);
  };

  const handleAddReading = (e: React.FormEvent) => {
    e.preventDefault();
    setVitalError('');
    if (readingKind === 'bp') {
      const sys = Number(bpSys);
      const dia = Number(bpDia);
      const pulse = bpPulse.trim() ? Number(bpPulse) : undefined;
      if (!Number.isFinite(sys) || !Number.isFinite(dia) || sys < 50 || sys > 280 || dia < 30 || dia > 180) {
        setVitalError(
          lang === 'en'
            ? 'Enter valid BP values (e.g., 120 / 80 mmHg).'
            : 'সঠিক ব্লাড প্রেশার লিখুন (যেমন: 120 / 80 mmHg)।'
        );
        return;
      }
      const entry: VitalReading = {
        id: uid('rd'),
        memberId: activeMember.id,
        kind: 'bp',
        sys,
        dia,
        pulse: pulse && Number.isFinite(pulse) ? pulse : undefined,
        note: vitalNote.trim() || undefined,
        recordedAt: new Date().toISOString(),
        dateIso: today.iso
      };
      setStore((s) => ({ ...s, readings: [entry, ...s.readings] }));
      setBpSys('');
      setBpDia('');
      setBpPulse('');
      setVitalNote('');
      return;
    }

    const val = Number(sugarVal);
    if (!Number.isFinite(val) || val < 20 || val > 800) {
      setVitalError(
        lang === 'en'
          ? 'Enter a valid blood sugar value (20–800 mg/dL).'
          : 'সঠিক সুগার মান লিখুন (২০–৮০০ mg/dL)।'
      );
      return;
    }
    const entry: VitalReading = {
      id: uid('rd'),
      memberId: activeMember.id,
      kind: readingKind,
      value: val,
      note: vitalNote.trim() || undefined,
      recordedAt: new Date().toISOString(),
      dateIso: today.iso
    };
    setStore((s) => ({ ...s, readings: [entry, ...s.readings] }));
    setSugarVal('');
    setVitalNote('');
  };

  const handleDeleteReading = (id: string) => {
    setStore((s) => ({ ...s, readings: s.readings.filter((r) => r.id !== id) }));
  };

  const updateCard = (patch: Partial<VisitCard>) => {
    setStore((s) => ({
      ...s,
      members: s.members.map((m) => (m.id === activeMember.id ? { ...m, card: { ...m.card, ...patch } } : m))
    }));
  };

  const handleShareMedsWhatsApp = () => {
    const lines = [
      `Daily Medicine Summary — ${activeMember.name} (${today.display})`,
      ...SLOT_META.flatMap((slot) => {
        const meds = memberMeds.filter((m) => m.slots.includes(slot.id));
        if (meds.length === 0) return [];
        return [
          '',
          `${slot.en} (${slot.bn}):`,
          ...meds.map((m) => {
            const ok = Boolean(store.checks[checkKey(today.iso, activeMember.id, m.id, slot.id)]);
            return `${ok ? '✅' : '⬜'} ${m.name}${m.note ? ` (${m.note})` : ''}`;
          })
        ];
      }),
      '',
      `Progress: ${todayProgress.done}/${todayProgress.total} done`,
      'Tracked on confluxai.in/health-tracker (free, saved on phone)'
    ];
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  };

  const handleShareVitalsWhatsApp = () => {
    const recent = memberReadings.slice(0, 7);
    const lines = [
      `Recent BP & Sugar Log — ${activeMember.name}`,
      ...recent.map((r) => {
        const dt = new Date(r.recordedAt).toLocaleDateString('en-IN', {
          timeZone: 'Asia/Kolkata',
          day: 'numeric',
          month: 'short'
        });
        if (r.kind === 'bp') {
          return `• ${dt}: BP ${r.sys}/${r.dia} mmHg${r.pulse ? ` (Pulse ${r.pulse})` : ''}${r.note ? ` — ${r.note}` : ''}`;
        }
        return `• ${dt}: ${KIND_LABELS[r.kind].en} ${r.value} mg/dL${r.note ? ` — ${r.note}` : ''}`;
      }),
      '',
      'Personal log only — confirm with doctor.',
      'confluxai.in/health-tracker'
    ];
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `conflux-health-backup-${today.iso}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetAll = () => {
    if (!window.confirm(lang === 'en' ? 'Clear all locally saved health tracker data from this phone?' : 'এই ফোন থেকে সমস্ত সেভ করা স্বাস্থ্য তথ্য মুছে ফেলবেন?')) {
      return;
    }
    setStore(DEFAULT_STORE);
  };

  const handleInstallClick = async () => {
    if (!installPrompt) {
      setInstalledHint(true);
      return;
    }
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <main className="min-h-screen bg-white text-slate-950 font-inter pb-24">
      {/* Header */}
      <section className="relative pt-28 sm:pt-32 pb-8 px-4 sm:px-6 border-b border-slate-200/70 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(16,185,129,0.08), transparent 70%), linear-gradient(to right, rgba(15,23,42,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.025) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 56px 56px, 56px 56px',
            maskImage: 'linear-gradient(to bottom, black 70%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 70%, transparent 100%)'
          }}
        />

        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-900 text-[11px] font-semibold">
              <ShieldCheck size={13} />
              {lang === 'en' ? '100% Private • Saved on This Phone' : 'সম্পূর্ণ ব্যক্তিগত • এই ফোনেই সেভ থাকে'}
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

          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1] text-slate-950">
            {lang === 'en' ? (
              <>
                Daily Family{' '}
                <span className="bg-gradient-to-r from-emerald-700 to-blue-700 bg-clip-text text-transparent">
                  Health Tracker
                </span>
              </>
            ) : (
              <>
                দৈনিক পারিবারিক{' '}
                <span className="bg-gradient-to-r from-emerald-700 to-blue-700 bg-clip-text text-transparent">
                  স্বাস্থ্য ডায়েরি
                </span>
              </>
            )}
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
            {lang === 'en'
              ? 'No login, no server upload. Tick morning, afternoon & night medicines, log BP or blood sugar, and share a WhatsApp summary with family or your doctor.'
              : 'কোনো লগইন নেই, কোনো সার্ভারে ডেটা যায় না। সকাল-দুপুর-রাতের ওষুধ টিক দিন, বিপি বা সুগার লিখে রাখুন ও এক ট্যাপে হোয়াটসঅ্যাপে পাঠান।'}
          </p>

          {/* Install button */}
          <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              <Smartphone size={14} />
              {lang === 'en' ? 'Add to Phone Home Screen' : 'ফোনের হোম স্ক্রিনে রাখুন'}
            </button>
            <Link
              to="/healthcare/nadia"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold transition-colors"
            >
              <Stethoscope size={14} className="text-emerald-700" />
              {lang === 'en' ? 'Nadia Doctors & Labs' : 'নদীয়ার ডাক্তার ও ল্যাব'}
            </Link>
          </div>

          {installedHint && !installPrompt && (
            <p className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 inline-block max-w-md">
              {lang === 'en'
                ? 'On Android Chrome: tap ⋮ menu → "Add to Home screen". On iPhone Safari: tap Share → "Add to Home Screen".'
                : 'অ্যান্ড্রয়েড ক্রোমে: ⋮ মেনু → "Add to Home screen"। আইফোন সাফারিতে: Share → "Add to Home Screen"।'}
            </p>
          )}
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Family Member Switcher + Today Summary */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {store.members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setStore((s) => ({ ...s, activeMemberId: m.id }))}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                    m.id === activeMember.id
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {m.name}
                </button>
              ))}
              {!addingMember ? (
                <button
                  type="button"
                  onClick={() => setAddingMember(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border border-dashed border-slate-300 text-slate-600 hover:text-slate-900 hover:border-slate-400 cursor-pointer"
                >
                  <UserPlus size={12} /> {lang === 'en' ? 'Add' : 'যোগ করুন'}
                </button>
              ) : (
                <form onSubmit={handleAddMember} className="inline-flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    placeholder={lang === 'en' ? 'Name (e.g. Dida)' : 'নাম (যেমন: দিদা)'}
                    className="w-32 px-2.5 py-1 rounded-full border border-slate-300 text-xs focus:outline-none focus:border-slate-900"
                    maxLength={24}
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 rounded-full bg-slate-950 text-white text-xs font-semibold cursor-pointer"
                  >
                    {lang === 'en' ? 'Save' : 'সেভ'}
                  </button>
                </form>
              )}
            </div>

            <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
              <CalendarDays size={13} />
              {today.display} (IST)
            </span>
          </div>

          {/* Compact Progress Bar */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
            <div className="flex-1 min-w-[180px] space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-900">
                  {lang === 'en' ? `${activeMember.name} — Today's Medicines` : `${activeMember.name} — আজকের ওষুধ`}
                </span>
                <span className="tabular-nums text-emerald-700">
                  {todayProgress.done} / {todayProgress.total}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${todayProgress.pct}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-900">
              <Flame size={14} className={streakDays > 0 ? 'text-orange-500' : 'text-slate-400'} />
              <span className="tabular-nums">{streakDays}</span>
              <span className="font-medium text-slate-500">{lang === 'en' ? 'day streak' : 'দিন একটানা'}</span>
            </div>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-slate-100 border border-slate-200/80">
            {[
              { id: 'MEDS' as TrackerTab, en: 'Medicines', bn: 'ওষুধ', icon: Pill },
              { id: 'VITALS' as TrackerTab, en: 'BP & Sugar', bn: 'বিপি ও সুগার', icon: Activity },
              { id: 'CARD' as TrackerTab, en: 'Visit & SOS', bn: 'ভিজিট ও জরুরি', icon: Phone }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    tab === t.id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon size={14} />
                  <span>{lang === 'en' ? t.en : t.bn}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── TAB 1: DAILY MEDICINES ─────────────────────────────── */}
        {tab === 'MEDS' && (
          <section className="space-y-5">
            {memberMeds.length === 0 ? (
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/80 text-center space-y-2">
                <Pill size={24} className="text-emerald-700 mx-auto" />
                <h2 className="text-sm font-bold text-slate-950">
                  {lang === 'en' ? `No medicines added for ${activeMember.name} yet` : `${activeMember.name}-এর কোনো ওষুধ এখনো যোগ করা হয়নি`}
                </h2>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  {lang === 'en'
                    ? 'Add daily medicines below once. The checklist resets automatically every midnight (IST) so tomorrow is ready.'
                    : 'নিচে একবার ওষুধের নাম যোগ করুন। প্রতিদিন রাত ১২টায় তালিকা আবার নতুন করে তৈরি হবে।'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {SLOT_META.map((slot) => {
                  const slotMeds = memberMeds.filter((m) => m.slots.includes(slot.id));
                  if (slotMeds.length === 0) return null;
                  const Icon = slot.icon;
                  return (
                    <div key={slot.id} className="space-y-2">
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${slot.tone}`}>
                        <Icon size={13} />
                        {lang === 'en' ? slot.en : slot.bn}
                      </div>
                      <div className="space-y-2">
                        {slotMeds.map((med) => {
                          const checked = Boolean(store.checks[checkKey(today.iso, activeMember.id, med.id, slot.id)]);
                          return (
                            <div
                              key={`${med.id}-${slot.id}`}
                              className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
                                checked
                                  ? 'bg-emerald-50/70 border-emerald-200'
                                  : 'bg-white border-slate-200/90 hover:border-slate-300'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => handleToggleCheck(med.id, slot.id)}
                                className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                              >
                                <span
                                  className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                                    checked
                                      ? 'bg-emerald-600 border-emerald-600 text-white'
                                      : 'bg-white border-slate-300 text-transparent'
                                  }`}
                                >
                                  <Check size={16} strokeWidth={3} />
                                </span>
                                <span className="min-w-0">
                                  <span
                                    className={`block text-sm font-bold leading-snug ${
                                      checked ? 'line-through text-emerald-900/70' : 'text-slate-950'
                                    }`}
                                  >
                                    {med.name}
                                  </span>
                                  {med.note && (
                                    <span className="block text-[11px] text-slate-500 mt-0.5">{med.note}</span>
                                  )}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMed(med.id)}
                                title={lang === 'en' ? 'Remove medicine' : 'মুছে ফেলুন'}
                                aria-label={`Remove ${med.name}`}
                                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={handleShareMedsWhatsApp}
                  className="w-full py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Share2 size={15} />
                  {lang === 'en' ? "Share Today's Checklist on WhatsApp" : 'আজকের ওষুধের তালিকা হোয়াটসঅ্যাপে পাঠান'}
                </button>
              </div>
            )}

            {/* Add Medicine Form */}
            <form onSubmit={handleAddMedicine} className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-950 flex items-center gap-1.5">
                <Plus size={16} className="text-emerald-700" />
                {lang === 'en' ? `Add Medicine for ${activeMember.name}` : `${activeMember.name}-এর জন্য ওষুধ যোগ করুন`}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  placeholder={lang === 'en' ? 'Medicine name (e.g. BP tablet 40mg)' : 'ওষুধের নাম (যেমন: বিপি ট্যাবলেট)'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  required
                  maxLength={80}
                />
                <input
                  type="text"
                  value={medNote}
                  onChange={(e) => setMedNote(e.target.value)}
                  placeholder={lang === 'en' ? 'Note (e.g. After breakfast)' : 'নোট (যেমন: খাবারের পর)'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  maxLength={60}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {SLOT_META.map((slot) => {
                    const active = medSlots.includes(slot.id);
                    const Icon = slot.icon;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => toggleSlotInForm(slot.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                          active
                            ? 'bg-slate-950 text-white border-slate-950'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Icon size={12} />
                        {lang === 'en' ? slot.en : slot.bn}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  {lang === 'en' ? '+ Add' : '+ যোগ করুন'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ── TAB 2: BP & SUGAR LOG ──────────────────────────────── */}
        {tab === 'VITALS' && (
          <section className="space-y-5">
            <form onSubmit={handleAddReading} className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-950">
                  {lang === 'en' ? `Log Reading for ${activeMember.name}` : `${activeMember.name}-এর রিডিং লিখুন`}
                </h2>
                <span className="text-[11px] text-slate-500">
                  {lang === 'en' ? 'Tracking log only — not medical advice' : 'শুধু ব্যক্তিগত হিসাব — ডাক্তারি পরামর্শ নয়'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['bp', 'sugar_fasting', 'sugar_pp', 'sugar_random'] as ReadingKind[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setReadingKind(k);
                      setVitalError('');
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                      readingKind === k
                        ? 'bg-slate-950 text-white border-slate-950'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {lang === 'en' ? KIND_LABELS[k].en : KIND_LABELS[k].bn}
                  </button>
                ))}
              </div>

              {readingKind === 'bp' ? (
                <div className="grid grid-cols-3 gap-2.5">
                  <input
                    type="number"
                    inputMode="numeric"
                    value={bpSys}
                    onChange={(e) => setBpSys(e.target.value)}
                    placeholder="SYS (120)"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                    required
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    value={bpDia}
                    onChange={(e) => setBpDia(e.target.value)}
                    placeholder="DIA (80)"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                    required
                  />
                  <input
                    type="number"
                    inputMode="numeric"
                    value={bpPulse}
                    onChange={(e) => setBpPulse(e.target.value)}
                    placeholder="Pulse"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                </div>
              ) : (
                <input
                  type="number"
                  inputMode="numeric"
                  value={sugarVal}
                  onChange={(e) => setSugarVal(e.target.value)}
                  placeholder={lang === 'en' ? 'Sugar level in mg/dL (e.g. 110)' : 'সুগার (mg/dL, যেমন: 110)'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  required
                />
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={vitalNote}
                  onChange={(e) => setVitalNote(e.target.value)}
                  placeholder={lang === 'en' ? 'Optional note (e.g. before tea, mild headache)' : 'ঐচ্ছিক নোট'}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  maxLength={80}
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer transition-colors shrink-0"
                >
                  {lang === 'en' ? 'Save Reading' : 'সেভ করুন'}
                </button>
              </div>
              {vitalError && <p className="text-xs text-rose-600 font-medium">{vitalError}</p>}
            </form>

            {/* Charts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bpPoints.length >= 2 && <MiniTrendChart points={bpPoints} unit="mmHg" color="#0f766e" />}
              {sugarPoints.length >= 2 && <MiniTrendChart points={sugarPoints} unit="mg/dL" color="#1d4ed8" />}
            </div>

            {/* History */}
            {memberReadings.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 text-center text-xs text-slate-500">
                {lang === 'en'
                  ? 'No readings saved yet. Record BP or blood sugar to keep a clean doctor-ready history.'
                  : 'এখনো কোনো রিডিং সেভ করা নেই। ডাক্তারকে দেখানোর জন্য বিপি বা সুগার লিখে রাখুন।'}
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {lang === 'en' ? `Saved History (${memberReadings.length})` : `পুরনো রিডিং (${memberReadings.length})`}
                  </h3>
                  <button
                    type="button"
                    onClick={handleShareVitalsWhatsApp}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    <Share2 size={13} />
                    {lang === 'en' ? 'WhatsApp last 7' : 'শেষ ৭টি পাঠান'}
                  </button>
                </div>
                <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white overflow-hidden">
                  {memberReadings.slice(0, 30).map((r) => (
                    <div key={r.id} className="p-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-950 tabular-nums">
                            {r.kind === 'bp' ? `${r.sys} / ${r.dia} mmHg` : `${r.value} mg/dL`}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">
                            {lang === 'en' ? KIND_LABELS[r.kind].en : KIND_LABELS[r.kind].bn}
                          </span>
                          {r.pulse && (
                            <span className="text-[11px] text-slate-500 tabular-nums">Pulse {r.pulse}</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {new Date(r.recordedAt).toLocaleString('en-IN', {
                            timeZone: 'Asia/Kolkata',
                            day: 'numeric',
                            month: 'short',
                            hour: 'numeric',
                            minute: '2-digit',
                            hour12: true
                          })}
                          {r.note ? ` • ${r.note}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label="Delete reading"
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── TAB 3: VISIT & EMERGENCY CARD ──────────────────────── */}
        {tab === 'CARD' && (
          <section className="space-y-5">
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { num: '112', label: lang === 'en' ? 'Emergency' : 'জরুরি' },
                { num: '108', label: lang === 'en' ? 'Ambulance' : 'অ্যাম্বুলেন্স' },
                { num: '18003455384', label: lang === 'en' ? 'Swasthya Sathi' : 'স্বাস্থ্যসাথী' }
              ].map((h) => (
                <a
                  key={h.num}
                  href={`tel:${h.num}`}
                  className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 text-center hover:bg-rose-100/80 transition-colors"
                >
                  <div className="text-sm sm:text-base font-extrabold tabular-nums">{h.num}</div>
                  <div className="text-[10px] font-semibold mt-0.5">{h.label}</div>
                </a>
              ))}
            </div>

            <div className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-950">
                {lang === 'en' ? `Health & Visit Card — ${activeMember.name}` : `স্বাস্থ্য ও ভিজিট কার্ড — ${activeMember.name}`}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">{lang === 'en' ? 'Blood Group' : 'রক্তের গ্রুপ'}</span>
                  <input
                    type="text"
                    value={activeMember.card.bloodGroup}
                    onChange={(e) => updateCard({ bloodGroup: e.target.value })}
                    placeholder="e.g. O+"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">{lang === 'en' ? 'Next Doctor Visit Date' : 'পরবর্তী ডাক্তার দেখানোর তারিখ'}</span>
                  <input
                    type="date"
                    value={activeMember.card.nextVisitDate}
                    onChange={(e) => updateCard({ nextVisitDate: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">{lang === 'en' ? 'Doctor / Clinic Name' : 'ডাক্তার / ক্লিনিকের নাম'}</span>
                  <input
                    type="text"
                    value={activeMember.card.doctorOrClinic}
                    onChange={(e) => updateCard({ doctorOrClinic: e.target.value })}
                    placeholder="e.g. Dr. Sen, Kalyani"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-600">{lang === 'en' ? 'Clinic Phone' : 'ক্লিনিকের ফোন নম্বর'}</span>
                  <input
                    type="tel"
                    value={activeMember.card.clinicPhone}
                    onChange={(e) => updateCard({ clinicPhone: e.target.value })}
                    placeholder="+91 ..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="font-semibold text-slate-600">{lang === 'en' ? 'Known Allergies / Important Note' : 'অ্যালার্জি বা জরুরি নোট'}</span>
                  <textarea
                    rows={2}
                    value={activeMember.card.allergies}
                    onChange={(e) => updateCard({ allergies: e.target.value })}
                    placeholder={lang === 'en' ? 'Saved only on this phone.' : 'শুধু এই ফোনেই সেভ থাকবে।'}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-900"
                  />
                </label>
              </div>

              {activeMember.card.clinicPhone.trim() && (
                <a
                  href={`tel:${activeMember.card.clinicPhone.replace(/[^0-9+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-colors"
                >
                  <Phone size={14} />
                  {lang === 'en' ? `Call ${activeMember.card.doctorOrClinic || 'Clinic'}` : 'ক্লিনিকে কল করুন'}
                </a>
              )}
            </div>

            {/* Backup & Reset */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 font-semibold text-slate-800 hover:text-blue-700 cursor-pointer"
              >
                <Download size={14} />
                {lang === 'en' ? 'Download Backup (.json)' : 'ব্যাকআপ ডাউনলোড করুন'}
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex items-center gap-1.5 font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                <RotateCcw size={14} />
                {lang === 'en' ? 'Clear Phone Data' : 'সমস্ত তথ্য মুছুন'}
              </button>
            </div>
          </section>
        )}

        {/* Calm Medical Disclaimer */}
        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-[11px] text-amber-950 flex items-start gap-2.5 leading-relaxed">
          <AlertTriangle size={15} className="text-amber-600 shrink-0 mt-0.5" />
          <p>
            {lang === 'en'
              ? 'Personal tracking tool only — not a medical device, diagnosis, or prescription service. Always confirm medicine doses and abnormal readings with a qualified doctor. In an emergency, call 112 / 108 immediately.'
              : 'এটি শুধুমাত্র ব্যক্তিগত হিসাব রাখার টুল — কোনো চিকিৎসা বা প্রেসক্রিপশন পরিষেবা নয়। ওষুধের মাত্রা ও যেকোনো অস্বাভাবিক রিডিং সম্পর্কে ডাক্তারের পরামর্শ নিন। জরুরি অবস্থায় ১১২ / ১০৮ নম্বরে কল করুন।'}
          </p>
        </div>

        {/* Natural Bridge Back to Nadia Healthcare */}
        <section className="p-6 rounded-3xl bg-slate-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold tracking-[-0.02em]">
              {lang === 'en'
                ? 'Need a Blood Test, Thyroid/HbA1c, or Specialist in Nadia?'
                : 'নদীয়াতে রক্ত পরীক্ষা বা বিশেষজ্ঞ ডাক্তার খুঁজছেন?'}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-lg">
              {lang === 'en'
                ? 'Check 37 official Nadia hospitals, labs & dental clinics and 56 source-verified specialists across Kalyani, Ranaghat, Krishnanagar, Nabadwip & Chakdaha.'
                : 'কল্যাণী, রানাঘাট, কৃষ্ণনগর, নবদ্বীপ ও চাকদহের সরকারি-বেসরকারি হাসপাতাল, ল্যাব এবং ৫৬ জন যাচাইকৃত ডাক্তারের তালিকা দেখুন।'}
            </p>
          </div>
          <Link
            to="/healthcare/nadia"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-xs font-bold shrink-0 transition-colors"
          >
            <span>{lang === 'en' ? 'Open Nadia Healthcare' : 'তালিকা দেখুন'}</span>
            <ArrowRight size={14} />
          </Link>
        </section>

        {/* AdSense placed strictly below the tracker & funnel */}
        <RevenueBanner context="discover" />
      </div>
    </main>
  );
};

export default HealthTrackerPage;
