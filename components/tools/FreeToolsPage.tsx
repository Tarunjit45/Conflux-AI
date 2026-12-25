// Conflux AI — Free Daily Tools for West Bengal Shopkeepers & Citizens (/tools)
// 100% client-side, ₹0 cost forever, zero daily manual maintenance.
// Includes: (1) WhatsApp Link & QR Generator, (2) GST / Margin / EMI Calculator,
// and (3) 2027 West Bengal Bank & Holiday Checker (IST / Asia/Kolkata).

import React, { useMemo, useState } from 'react';
import {
  MessageSquare,
  Calculator,
  CalendarDays,
  Copy,
  Check,
  ExternalLink,
  Download,
  Printer,
  CheckCircle2,
  XCircle,
  Search,
  Pill,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { RevenueBanner } from '../common/RevenueBanner';

type ToolTab = 'WHATSAPP' | 'CALCULATOR' | 'HOLIDAYS';
type CalcMode = 'GST' | 'MARGIN' | 'EMI';

interface HolidayEntry {
  date: string; // YYYY-MM-DD
  name: string;
  note?: string;
  moonDependent?: boolean;
}

const WB_BANK_HOLIDAYS_2027: HolidayEntry[] = [
  { date: '2027-01-01', name: "New Year's Day" },
  { date: '2027-01-12', name: 'Birthday of Swami Vivekananda' },
  { date: '2027-01-23', name: "Netaji's Birthday" },
  { date: '2027-01-26', name: 'Republic Day' },
  { date: '2027-02-11', name: 'Saraswati Puja' },
  { date: '2027-03-10', name: 'Eid-ul-Fitr', moonDependent: true },
  { date: '2027-03-22', name: 'Doljatra' },
  { date: '2027-03-26', name: 'Good Friday' },
  { date: '2027-04-01', name: 'Yearly Closing of Bank Accounts', note: 'Closed for public transactions' },
  { date: '2027-04-14', name: "Dr. B. R. Ambedkar's Birthday" },
  { date: '2027-04-15', name: 'Bengali New Year (Nababarsha) & Ram Navami' },
  { date: '2027-04-19', name: 'Mahavir Jayanti' },
  { date: '2027-05-01', name: 'May Day (Labour Day)' },
  { date: '2027-05-17', name: 'Id-ud-Zoha (Bakri Eid)', moonDependent: true },
  { date: '2027-05-20', name: 'Buddha Purnima' },
  { date: '2027-06-16', name: 'Muharram', moonDependent: true },
  { date: '2027-07-06', name: "Dr. Syama Prasad Mookerjee's Birthday" },
  { date: '2027-08-25', name: 'Janmashtami' },
  { date: '2027-09-29', name: 'Mahalaya' },
  { date: '2027-10-02', name: 'Gandhi Jayanti' },
  { date: '2027-10-06', name: 'Durga Puja (Maha Saptami)' },
  { date: '2027-10-07', name: 'Durga Puja (Maha Ashtami)' },
  { date: '2027-10-08', name: 'Durga Puja (Maha Nabami)' },
  { date: '2027-10-09', name: 'Durga Puja / Vijaya Dashami' },
  { date: '2027-10-15', name: 'Lakshmi Puja' },
  { date: '2027-10-28', name: 'Kali Puja / Diwali' },
  { date: '2027-11-04', name: 'Chhath Puja' },
  { date: '2027-12-25', name: 'Christmas Day' }
];

const formatInr = (num: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number.isFinite(num) ? num : 0);

const getIstDateParts = () => {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  const iso = fmt.format(new Date()); // YYYY-MM-DD
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const weekday = dt.getUTCDay(); // 0=Sun, 6=Sat
  const nthSat = weekday === 6 ? Math.ceil(d / 7) : 0;
  return { iso, y, m, d, weekday, nthSat, dt };
};

const formatDisplayDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    weekday: 'short'
  });
};

export const FreeToolsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ToolTab>('WHATSAPP');

  // ── Tool 1: WhatsApp Link & QR Generator ──
  const [shopName, setShopName] = useState('');
  const [countryCode, setCountryCode] = useState('91');
  const [waPhone, setWaPhone] = useState('');
  const [waMessage, setWaMessage] = useState('Namaskar! I found your shop on Google and want to ask about price/availability.');
  const [copied, setCopied] = useState(false);

  const cleanDigits = useMemo(() => waPhone.replace(/[^0-9]/g, ''), [waPhone]);
  const cleanCode = useMemo(() => countryCode.replace(/[^0-9]/g, '') || '91', [countryCode]);
  const waLink = useMemo(() => {
    if (cleanDigits.length < 6) return '';
    const fullNumber = cleanDigits.startsWith(cleanCode) && cleanDigits.length > 10 ? cleanDigits : `${cleanCode}${cleanDigits}`;
    const q = waMessage.trim() ? `?text=${encodeURIComponent(waMessage.trim())}` : '';
    return `https://wa.me/${fullNumber}${q}`;
  }, [cleanDigits, cleanCode, waMessage]);

  const qrUrl = waLink
    ? `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=${encodeURIComponent(waLink)}`
    : '';

  const handleCopyLink = () => {
    if (!waLink) return;
    navigator.clipboard.writeText(waLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  };

  // ── Tool 2: GST / Margin / EMI Calculator ──
  const [calcMode, setCalcMode] = useState<CalcMode>('GST');
  const [gstAmount, setGstAmount] = useState('1000');
  const [gstRate, setGstRate] = useState(18);
  const [gstType, setGstType] = useState<'EXCLUSIVE' | 'INCLUSIVE'>('EXCLUSIVE');

  const gstResult = useMemo(() => {
    const amt = Math.max(0, parseFloat(gstAmount) || 0);
    const rate = Math.max(0, Number(gstRate) || 0);
    if (gstType === 'EXCLUSIVE') {
      const tax = (amt * rate) / 100;
      return { base: amt, tax, total: amt + tax, halfTax: tax / 2 };
    }
    const base = amt / (1 + rate / 100);
    const tax = amt - base;
    return { base, tax, total: amt, halfTax: tax / 2 };
  }, [gstAmount, gstRate, gstType]);

  const [costPrice, setCostPrice] = useState('500');
  const [sellPrice, setSellPrice] = useState('650');
  const marginResult = useMemo(() => {
    const cp = Math.max(0, parseFloat(costPrice) || 0);
    const sp = Math.max(0, parseFloat(sellPrice) || 0);
    const profit = sp - cp;
    const marginPct = sp > 0 ? (profit / sp) * 100 : 0;
    const markupPct = cp > 0 ? (profit / cp) * 100 : 0;
    return { profit, marginPct, markupPct };
  }, [costPrice, sellPrice]);

  const [loanPrincipal, setLoanPrincipal] = useState('200000');
  const [annualRate, setAnnualRate] = useState('11');
  const [tenureMonths, setTenureMonths] = useState('24');
  const emiResult = useMemo(() => {
    const p = Math.max(0, parseFloat(loanPrincipal) || 0);
    const r = Math.max(0, parseFloat(annualRate) || 0) / 12 / 100;
    const n = Math.max(1, Math.round(parseFloat(tenureMonths) || 1));
    if (r === 0) {
      return { emi: p / n, totalInterest: 0, totalPayment: p };
    }
    const pow = Math.pow(1 + r, n);
    const emi = (p * r * pow) / (pow - 1);
    const totalPayment = emi * n;
    return { emi, totalInterest: totalPayment - p, totalPayment };
  }, [loanPrincipal, annualRate, tenureMonths]);

  // ── Tool 3: 2027 West Bengal Bank & Holiday Checker ──
  const [holidaySearch, setHolidaySearch] = useState('');
  const ist = useMemo(() => getIstDateParts(), []);

  const todayStatus = useMemo(() => {
    const matched = WB_BANK_HOLIDAYS_2027.find((h) => h.date === ist.iso);
    if (matched) return { isOpen: false, reason: `${matched.name}${matched.moonDependent ? ' *' : ''}` };
    if (ist.iso.endsWith('-12-25')) return { isOpen: false, reason: 'Christmas Day' };
    if (ist.weekday === 0) return { isOpen: false, reason: 'Sunday (Regular Weekly Closure)' };
    if (ist.nthSat === 2 || ist.nthSat === 4) {
      return { isOpen: false, reason: `${ist.nthSat === 2 ? '2nd' : '4th'} Saturday (Regular Bank Closure)` };
    }
    if (ist.y < 2027) {
      return { isOpen: true, reason: 'Verify year-end branch schedule (full calendar below covers 2027)' };
    }
    return { isOpen: true, reason: 'Normal Working Day (Verify branch timings locally)' };
  }, [ist]);

  const nextHoliday = useMemo(() => {
    const upcoming = WB_BANK_HOLIDAYS_2027.find((h) => h.date >= ist.iso) || WB_BANK_HOLIDAYS_2027[0];
    const [y, m, d] = upcoming.date.split('-').map(Number);
    const target = new Date(Date.UTC(y, m - 1, d));
    const diffDays = Math.ceil((target.getTime() - ist.dt.getTime()) / 86400000);
    return { ...upcoming, diffDays };
  }, [ist]);

  const filteredHolidays = useMemo(() => {
    const q = holidaySearch.trim().toLowerCase();
    if (!q) return WB_BANK_HOLIDAYS_2027;
    return WB_BANK_HOLIDAYS_2027.filter(
      (h) => h.name.toLowerCase().includes(q) || h.date.includes(q) || formatDisplayDate(h.date).toLowerCase().includes(q)
    );
  }, [holidaySearch]);

  const inputClass =
    'w-full px-4 py-3 rounded-xl border border-slate-200/90 bg-slate-50/50 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15';

  return (
    <main className="min-h-screen bg-white text-slate-950 font-inter pb-24">
      {/* Calm Editorial Header */}
      <section className="relative pt-28 sm:pt-32 pb-10 sm:pb-12 px-4 sm:px-6 lg:px-10 border-b border-slate-200/70 overflow-hidden">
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
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200/90 text-slate-700 text-xs font-medium mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>100% Free &bull; No Login Required</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-slate-950">
            Free Daily{' '}
            <span className="bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
              Local Tools
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Fast, ad-light utilities for West Bengal shopkeepers and everyday citizens — WhatsApp QR generator, GST/Margin/EMI calculator, and the 2027 bank holiday checker.
          </p>

          {/* Tool Tab Switcher */}
          <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-slate-100 border border-slate-200/80">
            {[
              { id: 'WHATSAPP' as ToolTab, label: 'WhatsApp Link & QR', icon: MessageSquare },
              { id: 'CALCULATOR' as ToolTab, label: 'GST / Margin / EMI', icon: Calculator },
              { id: 'HOLIDAYS' as ToolTab, label: '2027 WB Bank Holidays', icon: CalendarDays }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === id
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <Icon size={14} className={activeTab === id ? 'text-blue-700' : 'text-slate-400'} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="mt-4">
            <Link
              to="/health-tracker"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-semibold transition-colors"
            >
              <Pill size={13} />
              <span>New: Free Daily Medicine &amp; BP/Sugar Tracker (বাংলা / EN)</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">
        {/* ── TOOL 1: WHATSAPP LINK & QR GENERATOR ── */}
        {activeTab === 'WHATSAPP' && (
          <section className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_12px_36px_rgba(15,23,42,0.06)] p-6 sm:p-10 space-y-6">
            <div className="space-y-1.5 border-b border-slate-100 pb-5">
              <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-slate-950">
                WhatsApp Direct Link &amp; Counter QR Generator
              </h2>
              <p className="text-sm text-slate-600">
                Let customers message your shop on WhatsApp without saving your number first. Print the QR for your counter or bill desk.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-800 block mb-1.5">
                    Shop / Business Name <span className="text-slate-400 font-normal">(optional, shown on print)</span>
                  </label>
                  <input
                    type="text"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="e.g. Subhas Medical Store"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-12 gap-3">
                  <div className="col-span-4 sm:col-span-3">
                    <label className="text-xs font-semibold text-slate-800 block mb-1.5">Code</label>
                    <input
                      type="text"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      placeholder="91"
                      className={inputClass}
                    />
                  </div>
                  <div className="col-span-8 sm:col-span-9">
                    <label className="text-xs font-semibold text-slate-800 block mb-1.5">
                      WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      value={waPhone}
                      onChange={(e) => setWaPhone(e.target.value)}
                      placeholder="e.g. 9830012345"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-800 block mb-1.5">
                    Pre-filled Welcome Message
                  </label>
                  <textarea
                    rows={3}
                    value={waMessage}
                    onChange={(e) => setWaMessage(e.target.value)}
                    className={`${inputClass} resize-none leading-relaxed`}
                  />
                </div>

                {waLink ? (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Your Direct WhatsApp Link
                    </div>
                    <div className="text-xs font-mono text-slate-800 break-all bg-white p-3 rounded-xl border border-slate-200">
                      {waLink}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-950 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                        <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                      </button>
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                      >
                        <ExternalLink size={14} />
                        <span>Test on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Enter your 10-digit WhatsApp number above to generate your instant link and printable QR code.
                  </p>
                )}
              </div>

              {/* QR Preview Card */}
              <div className="lg:col-span-5">
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {shopName.trim() ? shopName.trim() : 'Counter QR Preview'}
                  </div>

                  <div className="w-52 h-52 mx-auto rounded-2xl bg-white border border-slate-200 flex items-center justify-center p-3 shadow-sm">
                    {qrUrl ? (
                      <img
                        src={qrUrl}
                        alt={`WhatsApp QR code for ${shopName || 'your business'}`}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="text-xs text-slate-400 px-4 leading-relaxed">
                        Your WhatsApp QR code will appear here once you enter a phone number.
                      </div>
                    )}
                  </div>

                  {qrUrl && (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <a
                        href={qrUrl}
                        download={`${(shopName || 'whatsapp').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-qr.png`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold transition-colors"
                      >
                        <Download size={13} /> Download QR
                      </a>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Printer size={13} /> Print
                      </button>
                    </div>
                  )}

                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    QR image generated from your public WhatsApp link via api.qrserver.com.{' '}
                    <Link to="/list-business" className="text-blue-700 hover:underline font-medium">
                      Add your shop free on Conflux &rarr;
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── TOOL 2: GST, MARGIN & EMI CALCULATOR ── */}
        {activeTab === 'CALCULATOR' && (
          <section className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_12px_36px_rgba(15,23,42,0.06)] p-6 sm:p-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="space-y-1">
                <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-slate-950">
                  GST, Profit Margin &amp; EMI Calculator
                </h2>
                <p className="text-sm text-slate-600">
                  Instant calculations in INR — runs 100% inside your browser.
                </p>
              </div>
              <div className="inline-flex rounded-full bg-slate-100 p-1 self-start">
                {(['GST', 'MARGIN', 'EMI'] as CalcMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCalcMode(m)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      calcMode === m ? 'bg-slate-950 text-white' : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {m === 'GST' ? 'GST' : m === 'MARGIN' ? 'Margin' : 'Loan EMI'}
                  </button>
                ))}
              </div>
            </div>

            {calcMode === 'GST' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-800 block mb-1.5">Amount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={gstAmount}
                      onChange={(e) => setGstAmount(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-800 block mb-1.5">GST Rate (%)</label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {[5, 12, 18, 28].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setGstRate(r)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                            gstRate === r
                              ? 'bg-slate-950 text-white border-slate-950'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {r}%
                        </button>
                      ))}
                    </div>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={gstRate}
                      onChange={(e) => setGstRate(parseFloat(e.target.value) || 0)}
                      className={inputClass}
                    />
                  </div>
                  <div className="flex gap-2">
                    {(['EXCLUSIVE', 'INCLUSIVE'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setGstType(type)}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                          gstType === type
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {type === 'EXCLUSIVE' ? 'Add GST (+)' : 'Remove GST (Incl.)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Base Amount</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{formatInr(gstResult.base)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>CGST ({gstRate / 2}%)</span>
                    <span className="font-medium text-slate-800 tabular-nums">{formatInr(gstResult.halfTax)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>SGST ({gstRate / 2}%)</span>
                    <span className="font-medium text-slate-800 tabular-nums">{formatInr(gstResult.halfTax)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Total GST ({gstRate}%)</span>
                    <span className="font-semibold text-blue-700 tabular-nums">{formatInr(gstResult.tax)}</span>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex justify-between text-base font-bold text-slate-950">
                    <span>Final Total</span>
                    <span className="tabular-nums">{formatInr(gstResult.total)}</span>
                  </div>
                </div>
              </div>
            )}

            {calcMode === 'MARGIN' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-800 block mb-1.5">Cost Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={costPrice}
                      onChange={(e) => setCostPrice(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-800 block mb-1.5">Selling Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={sellPrice}
                      onChange={(e) => setSellPrice(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Net Profit / Loss</span>
                    <span className={`font-bold tabular-nums ${marginResult.profit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {formatInr(marginResult.profit)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Profit Margin (% of Selling)</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{marginResult.marginPct.toFixed(2)}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Markup (% over Cost)</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{marginResult.markupPct.toFixed(2)}%</span>
                  </div>
                </div>
              </div>
            )}

            {calcMode === 'EMI' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-800 block mb-1.5">Loan Amount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={loanPrincipal}
                      onChange={(e) => setLoanPrincipal(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-800 block mb-1.5">Interest (% p.a.)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        value={annualRate}
                        onChange={(e) => setAnnualRate(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-800 block mb-1.5">Tenure (Months)</label>
                      <input
                        type="number"
                        min="1"
                        value={tenureMonths}
                        onChange={(e) => setTenureMonths(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex justify-between text-base font-bold text-slate-950">
                    <span>Monthly EMI</span>
                    <span className="text-blue-700 tabular-nums">{formatInr(emiResult.emi)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600 pt-2 border-t border-slate-200">
                    <span>Total Interest</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{formatInr(emiResult.totalInterest)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-600">
                    <span>Total Repayment</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{formatInr(emiResult.totalPayment)}</span>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── TOOL 3: 2027 WEST BENGAL BANK & HOLIDAY CHECKER ── */}
        {activeTab === 'HOLIDAYS' && (
          <section className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_12px_36px_rgba(15,23,42,0.06)] p-6 sm:p-10 space-y-6">
            {/* Live Status Banner */}
            <div
              className={`p-5 sm:p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                todayStatus.isOpen
                  ? 'bg-emerald-50/70 border-emerald-200/80 text-emerald-950'
                  : 'bg-amber-50/80 border-amber-200/80 text-amber-950'
              }`}
            >
              <div className="flex items-start gap-3">
                {todayStatus.isOpen ? (
                  <CheckCircle2 size={22} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={22} className="text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-xs font-medium opacity-75">
                    Today in West Bengal ({formatDisplayDate(ist.iso)})
                  </div>
                  <div className="text-lg font-bold tracking-tight">
                    {todayStatus.isOpen ? 'Banks are likely OPEN today' : 'Banks are CLOSED today'}
                  </div>
                  <div className="text-xs opacity-85 mt-0.5">{todayStatus.reason}</div>
                </div>
              </div>

              {nextHoliday.diffDays >= 0 && (
                <div className="bg-white/80 rounded-xl px-4 py-3 border border-slate-200/70 shrink-0 text-left sm:text-right">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Next 2027 Holiday
                  </div>
                  <div className="text-xs font-bold text-slate-900">{nextHoliday.name}</div>
                  <div className="text-[11px] text-blue-700 font-medium">
                    {formatDisplayDate(nextHoliday.date)} ({nextHoliday.diffDays === 0 ? 'Today' : `in ${nextHoliday.diffDays} days`})
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xl font-bold tracking-[-0.02em] text-slate-950">
                West Bengal Bank Holidays 2027 ({filteredHolidays.length})
              </h2>
              <div className="relative w-full sm:w-64">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={holidaySearch}
                  onChange={(e) => setHolidaySearch(e.target.value)}
                  placeholder="Search festival or month..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-full border border-slate-200 bg-slate-50/60 text-xs focus:outline-none focus:bg-white focus:border-blue-600"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wider border-b border-slate-200/80">
                  <tr>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Holiday</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHolidays.map((h) => (
                    <tr key={h.date} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-medium text-slate-700 whitespace-nowrap">
                        {formatDisplayDate(h.date)}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-950">
                        {h.name}
                        {h.moonDependent && (
                          <span className="ml-1.5 text-[10px] font-medium text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-full">
                            Moon sighting *
                          </span>
                        )}
                        {h.note && <span className="block text-[11px] font-normal text-slate-500">{h.note}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Regular closures: all Sundays plus the <strong>2nd &amp; 4th Saturdays</strong> of every month. Dates marked with <strong>*</strong> depend on moon sighting. Always confirm with the official RBI or West Bengal Finance Department notification before banking or travel.
            </p>
          </section>
        )}

        {/* Live AdSense + Free Business Listing Funnel */}
        <RevenueBanner context="discover" />

        {/* Short FAQ for Google Rich Snippets */}
        <section className="p-6 sm:p-8 rounded-3xl bg-slate-50/70 border border-slate-200/80 space-y-4">
          <h2 className="text-lg font-bold tracking-[-0.02em] text-slate-950">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-1">
              <h3 className="font-semibold text-slate-950">Are these tools free to use?</h3>
              <p className="text-slate-600 leading-relaxed">
                Yes — completely free with no signup, no daily limits, and no hidden fees.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-1">
              <h3 className="font-semibold text-slate-950">Are bank holiday dates guaranteed final?</h3>
              <p className="text-slate-600 leading-relaxed">
                The 2027 list follows public West Bengal NI Act notifications; moon-dependent festivals may shift by 1 day. Always double-check RBI notices.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default FreeToolsPage;
