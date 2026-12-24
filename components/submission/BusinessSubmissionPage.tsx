// Conflux Platform — Guided 7-Step Business Onboarding Pipeline (/list-business)
// Calm, editorial UI aligned with /, /discover, /blog, /business/audit, and /pricing.
// Strict Production Rules preserved:
// - All core fields are MANDATORY (Business Name, Legal Name, Entity Type, Phone, WhatsApp, Email,
//   Owner Name & Role, Location Hierarchy, Street Address, Website URL, Google Maps Link, Category, Description)
// - ONLY Social Media (Facebook, Instagram, LinkedIn, IndiaMART) is OPTIONAL
// - ONLY Statutory GST / Trade License Number is OPTIONAL
// - Location is 100% selectable via dropdowns: Country -> State -> District -> City -> Locality

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2, MapPin, Globe, Phone, Layers, FileText, ClipboardCheck,
  CheckCircle2, Check, ArrowRight, ArrowLeft, ShieldCheck,
  AlertCircle, HelpCircle, Lock, CreditCard, Pencil
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { businessService } from '../../lib/businessService';
import { VerificationCheckoutModal } from '../verification/VerificationCheckoutModal';
import type { SubmittedOnlineSources, ServiceInterestRequests, BusinessType } from '../../types/business';
import {
  getCountries,
  getStatesForCountry,
  getDistrictsForState,
  getCitiesForDistrict,
  getLocalitiesForCity
} from '../../data/hierarchicalLocations';

const BUSINESS_TYPE_OPTIONS: { id: BusinessType; label: string }[] = [
  { id: 'LOCAL_BUSINESS', label: 'Sole Proprietorship (Individual / Family Owned)' },
  { id: 'ENTERPRISE', label: 'Private Limited Company (Pvt Ltd)' },
  { id: 'REGIONAL_BRANCH', label: 'Partnership Firm' },
  { id: 'INSTITUTION', label: 'Limited Liability Partnership (LLP)' },
  { id: 'COOPERATIVE', label: 'Public Limited Company (Ltd)' }
];

const OWNER_ROLES = [
  'Proprietor / Sole Owner',
  'Managing Director / Founder',
  'Managing Partner',
  'General Manager / Authorized Officer',
  'Authorized Representative'
];

const CATEGORY_OPTIONS = [
  { id: 'healthcare', label: 'Healthcare, Clinics & Diagnostic Centres' },
  { id: 'food-hospitality', label: 'Restaurants, Cafes & Dining' },
  { id: 'services-repairs', label: 'AC, Electronics & Home Repairs' },
  { id: 'handloom-textiles', label: 'Handloom Sarees, Textiles & Weaving' },
  { id: 'retail-shops', label: 'Retail Stores & Supermarkets' },
  { id: 'fitness-wellness', label: 'Gyms, Fitness & Wellness Centres' },
  { id: 'tourism-hospitality', label: 'Hotels, Lodging & Homestays' },
  { id: 'salons-beauty', label: 'Salons, Spa & Personal Grooming' },
  { id: 'agriculture-farming', label: 'Agro-Processing, Cold Storage & Dairy' },
  { id: 'manufacturing-industrial', label: 'Manufacturing & Industrial Engineering' },
  { id: 'it-software', label: 'IT, Software & Digital Services' }
];

const STEPS = [
  { id: 1, label: 'Identity', icon: Building2 },
  { id: 2, label: 'Location', icon: MapPin },
  { id: 3, label: 'Online', icon: Globe },
  { id: 4, label: 'Contact', icon: Phone },
  { id: 5, label: 'Category', icon: Layers },
  { id: 6, label: 'License', icon: FileText },
  { id: 7, label: 'Review', icon: ClipboardCheck }
];

const inputClass =
  'w-full px-4 py-3 rounded-xl border border-slate-200/90 bg-slate-50/50 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15';

const optionalInputClass =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200/80 bg-slate-50/40 text-xs font-medium text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15';

const selectClass =
  'w-full px-4 py-3 rounded-xl border border-slate-200/90 bg-slate-50/50 text-sm font-medium text-slate-900 transition-colors focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 cursor-pointer';

const labelClass = 'text-xs font-semibold text-slate-800 block mb-1.5';
const hintClass = 'text-[11px] text-slate-500 mt-1.5 block leading-relaxed';

export const BusinessSubmissionPage: React.FC = () => {
  // 1 to 6 = Questions, 7 = Review & Submit, 8 = Success Screen
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [submissionResult, setSubmissionResult] = useState<{
    applicationId: string;
    confluxBusinessId?: string;
    businessName: string;
  } | null>(null);

  // ── STEP 1: BUSINESS IDENTITY (ALL MANDATORY) ──
  const [businessName, setBusinessName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [businessType, setBusinessType] = useState<BusinessType>('LOCAL_BUSINESS');

  // ── STEP 2: LOCATION HIERARCHY (100% SELECTABLE OPTIONS, NO MANUAL WRITING FOR REGIONS) ──
  const [country, setCountry] = useState('india');
  const [state, setState] = useState('west-bengal');
  const [district, setDistrict] = useState('nadia');
  const [city, setCity] = useState('ranaghat');
  const [locality, setLocality] = useState('ranaghat-subhas-avenue');
  const [fullAddress, setFullAddress] = useState('');

  // ── STEP 3: ONLINE PRESENCE & WEB CHANNELS ──
  // Mandatory: Website URL & Google Business Profile
  // Optional: Facebook, Instagram, LinkedIn, IndiaMART
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [googleBusinessUrl, setGoogleBusinessUrl] = useState('');
  const [onlineSources, setOnlineSources] = useState<SubmittedOnlineSources>({
    googleBusinessUrl: '',
    facebookUrl: '',
    instagramUrl: '',
    linkedinUrl: '',
    justdialUrl: '',
    indiamartUrl: '',
    otherUrl: ''
  });

  // ── STEP 4: CONTACT & PROPRIETOR VERIFICATION (ALL MANDATORY) ──
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerRole, setOwnerRole] = useState(OWNER_ROLES[0]);

  // ── STEP 5: CATEGORY & SERVICES (ALL MANDATORY) ──
  const [category, setCategoryId] = useState('healthcare');
  const [description, setDescription] = useState('');

  // ── STEP 6: STATUTORY EVIDENCE (OPTIONAL) ──
  const [statutoryDocNumber, setStatutoryDocNumber] = useState('');

  // ── STEP 7: DECLARATION ──
  const [declarationConfirmed, setDeclarationConfirmed] = useState(true);

  // Dynamic Hierarchical Dropdown Lists
  const countries = useMemo(() => getCountries(), []);
  const states = useMemo(() => getStatesForCountry(country), [country]);
  const districts = useMemo(() => getDistrictsForState(country, state), [country, state]);
  const cities = useMemo(() => getCitiesForDistrict(country, state, district), [country, state, district]);
  const localities = useMemo(() => getLocalitiesForCity(country, state, district, city), [country, state, district, city]);

  // Hierarchical Handlers
  const handleCountryChange = (newCountry: string) => {
    setCountry(newCountry);
    const availableStates = getStatesForCountry(newCountry);
    const defaultState = availableStates[0]?.id || '';
    setState(defaultState);

    const availableDistricts = getDistrictsForState(newCountry, defaultState);
    const defaultDistrict = availableDistricts[0]?.id || '';
    setDistrict(defaultDistrict);

    const availableCities = getCitiesForDistrict(newCountry, defaultState, defaultDistrict);
    const defaultCity = availableCities[0]?.id || '';
    setCity(defaultCity);

    const availableLocs = getLocalitiesForCity(newCountry, defaultState, defaultDistrict, defaultCity);
    setLocality(availableLocs[0]?.id || '');
  };

  const handleStateChange = (newState: string) => {
    setState(newState);
    const availableDistricts = getDistrictsForState(country, newState);
    const defaultDistrict = availableDistricts[0]?.id || '';
    setDistrict(defaultDistrict);

    const availableCities = getCitiesForDistrict(country, newState, defaultDistrict);
    const defaultCity = availableCities[0]?.id || '';
    setCity(defaultCity);

    const availableLocs = getLocalitiesForCity(country, newState, defaultDistrict, defaultCity);
    setLocality(availableLocs[0]?.id || '');
  };

  const handleDistrictChange = (newDistrict: string) => {
    setDistrict(newDistrict);
    const availableCities = getCitiesForDistrict(country, state, newDistrict);
    const defaultCity = availableCities[0]?.id || '';
    setCity(defaultCity);

    const availableLocs = getLocalitiesForCity(country, state, newDistrict, defaultCity);
    setLocality(availableLocs[0]?.id || '');
  };

  const handleCityChange = (newCity: string) => {
    setCity(newCity);
    const availableLocs = getLocalitiesForCity(country, state, district, newCity);
    setLocality(availableLocs[0]?.id || '');
  };

  // Human Readable Names for Summary
  const countryName = countries.find(c => c.id === country)?.name || country;
  const stateName = states.find(s => s.id === state)?.name || state;
  const districtName = districts.find(d => d.id === district)?.name || district;
  const cityName = cities.find(c => c.id === city)?.name || city;
  const localityName = localities.find(l => l.id === locality)?.name || locality;
  const categoryLabel = CATEGORY_OPTIONS.find(c => c.id === category)?.label || category;
  const businessTypeLabel = BUSINESS_TYPE_OPTIONS.find(opt => opt.id === businessType)?.label || businessType;

  // Conflux Verified Fast-Track Payment State
  const [isVerificationCheckoutOpen, setIsVerificationCheckoutOpen] = useState(false);

  const submittedBusinessObj = useMemo(() => {
    return {
      id: submissionResult?.confluxBusinessId || submissionResult?.applicationId || `biz_${Date.now()}`,
      name: businessName || 'Local Business',
      slug: (businessName || 'local-business').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      ownerName: ownerName,
      contact: {
        phone: phone,
        whatsapp: whatsapp,
        email: email
      },
      location: {
        locality: localityName,
        city: cityName,
        district: districtName,
        state: stateName,
        country: countryName,
        fullAddress: fullAddress
      }
    };
  }, [submissionResult, businessName, ownerName, phone, whatsapp, email, localityName, cityName, districtName, stateName, countryName, fullAddress]);

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToStep = (step: number) => {
    setErrorMessage(null);
    setCurrentStep(step);
    scrollToTop();
  };

  // Validation per step
  const handleNextStep = () => {
    setErrorMessage(null);

    // ── STEP 1 VALIDATION ──
    if (currentStep === 1) {
      if (!businessName || businessName.trim().length < 2) {
        setErrorMessage('Business Trade Name is mandatory (minimum 2 characters).');
        return;
      }
      if (!legalName || legalName.trim().length < 2) {
        setErrorMessage('Legal Registered Entity Name is mandatory (minimum 2 characters).');
        return;
      }
    }

    // ── STEP 2 VALIDATION ──
    else if (currentStep === 2) {
      if (!country) {
        setErrorMessage('Country selection is mandatory.');
        return;
      }
      if (!state) {
        setErrorMessage('State / Province selection is mandatory.');
        return;
      }
      if (!district) {
        setErrorMessage('District / County selection is mandatory.');
        return;
      }
      if (!city) {
        setErrorMessage('City / Town selection is mandatory.');
        return;
      }
      if (!locality) {
        setErrorMessage('Locality / Ward selection is mandatory.');
        return;
      }
      if (!fullAddress || fullAddress.trim().length < 5) {
        setErrorMessage('Street Address, Shop Number, or Premises Landmark is mandatory (minimum 5 characters).');
        return;
      }
    }

    // ── STEP 3 VALIDATION ──
    else if (currentStep === 3) {
      if (!websiteUrl || websiteUrl.trim().length < 4 || !websiteUrl.includes('.')) {
        setErrorMessage('Official Website URL or Primary Online Storefront link is mandatory.');
        return;
      }
      if (!googleBusinessUrl || googleBusinessUrl.trim().length < 5) {
        setErrorMessage('Google Business Profile or Google Maps location link is mandatory for local verification.');
        return;
      }
    }

    // ── STEP 4 VALIDATION ──
    else if (currentStep === 4) {
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      if (!phone || cleanPhone.length < 10) {
        setErrorMessage('Official Business Contact Telephone is mandatory (valid 10-digit number).');
        return;
      }
      const cleanWhatsapp = whatsapp.replace(/[^0-9]/g, '');
      if (!whatsapp || cleanWhatsapp.length < 10) {
        setErrorMessage('Direct WhatsApp Line is mandatory (valid 10-digit number for customer inquiries).');
        return;
      }
      if (!email || !email.includes('@') || !email.includes('.')) {
        setErrorMessage('Official Business Email Address is mandatory.');
        return;
      }
      if (!ownerName || ownerName.trim().length < 2) {
        setErrorMessage('Proprietor or Responsible Manager Name is mandatory.');
        return;
      }
    }

    // ── STEP 5 VALIDATION ──
    else if (currentStep === 5) {
      if (!category) {
        setErrorMessage('Category selection is mandatory.');
        return;
      }
      if (!description || description.trim().length < 20) {
        setErrorMessage('Business Description is mandatory (minimum 20 characters detailing products and services).');
        return;
      }
    }

    // ── STEP 6: OPTIONAL STATUTORY REGISTRATION ──
    // No mandatory requirements; GST / Trade license is optional.

    setCurrentStep(prev => prev + 1);
    scrollToTop();
  };

  const handlePrevStep = () => {
    setErrorMessage(null);
    setCurrentStep(prev => Math.max(1, prev - 1));
    scrollToTop();
  };

  // Final Submission Handler
  const handleSubmitApplication = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const serviceInterestRequests: ServiceInterestRequests = {
        needWebsite: false,
        needGooglePresence: false,
        needSocialPresence: false,
        needWhatsAppSystem: false,
        needBookingSystem: false
      };

      const normalizedSources: SubmittedOnlineSources = {
        ...onlineSources,
        googleBusinessUrl: googleBusinessUrl.trim()
      };

      const cleanFullAddress = `${fullAddress.trim()}, ${localityName}, ${cityName}, ${districtName}, ${stateName}, ${countryName}`;

      const result = await businessService.submitApplication({
        submissionType: 'CONFLUX_VERIFIED',
        businessName: businessName.trim(),
        legalName: legalName.trim(),
        businessType,
        categoryId: category,
        categoryName: CATEGORY_OPTIONS.find(c => c.id === category)?.label || category.toUpperCase(),
        description: description.trim(),
        country,
        state,
        district,
        city: cityName,
        locality: localityName,
        fullAddress: cleanFullAddress,
        phone: phone.trim(),
        whatsapp: whatsapp.trim(),
        email: email.trim(),
        websiteUrl: websiteUrl.trim(),
        hasWebsite: true,
        bookingUrl: undefined,
        ownerName: ownerName.trim(),
        ownerRole,
        ownerPhone: phone.trim(),
        ownerEmail: email.trim(),
        onlineSources: normalizedSources,
        serviceInterestRequests,
        services: [category.replace(/-/g, ' ')],
        privateEvidence: statutoryDocNumber.trim() ? [{
          id: `DOC-${Date.now()}`,
          documentType: 'TRADE_LICENSE',
          documentNumber: statutoryDocNumber.trim(),
          fileUrl: '',
          uploadedAt: new Date().toISOString(),
          verificationStatus: 'PENDING'
        }] : [],
        declarationConfirmed: true,
        noStockImagesConfirmed: true,
        evidenceStatus: 'PENDING_REVIEW',
        confluxPlan: 'FREE',
        paymentStatus: 'NOT_APPLICABLE'
      });

      setSubmissionResult({
        applicationId: result.id,
        confluxBusinessId: result.confluxBusinessId,
        businessName: result.businessName
      });
      setCurrentStep(8); // Success screen
      scrollToTop();
    } catch (err: any) {
      setErrorMessage(err.message || 'Submission failed. Please check your information and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStepMeta = STEPS.find(s => s.id === currentStep);
  const descriptionLength = description.trim().length;
  const socialCount = [
    onlineSources.facebookUrl,
    onlineSources.instagramUrl,
    onlineSources.linkedinUrl,
    onlineSources.indiamartUrl
  ].filter(Boolean).length;

  return (
    <main className="min-h-screen bg-white text-slate-950 font-inter pb-24">
      {/* 1. Calm Architectural Header */}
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
            <span>Free Listing &bull; 2&ndash;3 Min Setup</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.03em] leading-[1.08] text-slate-950">
            List your business on{' '}
            <span className="bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
              Conflux AI
            </span>
          </h1>

          <p className="mt-3.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto">
            Publish your verified location, direct call &amp; WhatsApp links, and official profiles so local customers and AI search can trust you.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-600" />
              Free to submit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-blue-700" />
              Human-reviewed records
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock size={14} className="text-slate-500" />
              Zero hidden fees
            </span>
          </div>
        </div>
      </section>

      {/* 2. Guided Stepper + Elevated Form Card */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 space-y-6">
        {/* Step Indicator (Shown only during steps 1 to 7) */}
        {currentStep <= 7 && (
          <div className="space-y-4">
            {/* Desktop 7-Step Rail */}
            <nav aria-label="Submission progress" className="hidden sm:grid grid-cols-7 gap-2">
              {STEPS.map((step) => {
                const Icon = step.icon;
                const isCompleted = currentStep > step.id;
                const isActive = currentStep === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    disabled={!isCompleted}
                    onClick={() => isCompleted && goToStep(step.id)}
                    className={`group flex flex-col items-center gap-2 text-center transition-all ${
                      isCompleted ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                        isCompleted
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm group-hover:bg-emerald-700'
                          : isActive
                          ? 'bg-slate-950 border-slate-950 text-white shadow-[0_4px_14px_rgba(15,23,42,0.18)] ring-4 ring-blue-600/10'
                          : 'bg-white border-slate-200 text-slate-400'
                      }`}
                    >
                      {isCompleted ? <Check size={15} strokeWidth={2.5} /> : <Icon size={15} />}
                    </div>
                    <span
                      className={`text-[11px] font-medium tracking-tight transition-colors ${
                        isActive
                          ? 'text-slate-950 font-semibold'
                          : isCompleted
                          ? 'text-emerald-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Mobile Compact Progress Header */}
            <div className="flex sm:hidden items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">
                Step {currentStep} of 7
                {activeStepMeta ? ` · ${activeStepMeta.label}` : ''}
              </span>
              <span className="font-medium text-slate-500">
                {Math.round((currentStep / 7) * 100)}%
              </span>
            </div>

            {/* Thin Progress Track */}
            <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-700 to-indigo-600 transition-all duration-300 ease-out rounded-full"
                style={{ width: `${(currentStep / 7) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Main Card Container */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_12px_36px_rgba(15,23,42,0.06)] p-6 sm:p-10 space-y-6">
          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-rose-50/90 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2.5"
            >
              <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMessage}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* ── STEP 1: BUSINESS IDENTITY (MANDATORY) ──────────────── */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1.5 border-b border-slate-100 pb-5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 uppercase tracking-wider">
                    <Building2 size={13} />
                    <span>Step 1 of 7 &bull; Business Identity</span>
                  </div>
                  <h2 className="text-2xl sm:text-[1.75rem] font-bold text-slate-950 tracking-[-0.02em]">
                    Add your business
                  </h2>
                  <p className="text-sm text-slate-600">
                    Enter your official business name and legal registration classification.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>
                      Business Trade Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={e => setBusinessName(e.target.value)}
                      placeholder="e.g. TEETH IN TRUST Dental Clinic"
                      className={inputClass}
                      autoFocus
                    />
                    <span className={hintClass}>
                      The public commercial name customers recognize on signs and bills.
                    </span>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Legal Registered Entity Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={legalName}
                      onChange={e => setLegalName(e.target.value)}
                      placeholder="e.g. TEETH IN TRUST Healthcare Pvt Ltd / Dr. Subir Biswas Clinic"
                      className={inputClass}
                    />
                    <span className={hintClass}>
                      Official legal name registered on municipal, tax, or corporate records.
                    </span>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Business Structure / Legal Type <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={businessType}
                      onChange={e => setBusinessType(e.target.value as BusinessType)}
                      className={selectClass}
                    >
                      {BUSINESS_TYPE_OPTIONS.map(opt => (
                        <option key={opt.id} value={opt.id}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 2: LOCATION HIERARCHY (100% SELECTABLE OPTIONS) ── */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1.5 border-b border-slate-100 pb-5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 uppercase tracking-wider">
                    <MapPin size={13} />
                    <span>Step 2 of 7 &bull; Location Hierarchy</span>
                  </div>
                  <h2 className="text-2xl sm:text-[1.75rem] font-bold text-slate-950 tracking-[-0.02em]">
                    Where is your business located?
                  </h2>
                  <p className="text-sm text-slate-600">
                    Choose your exact Country, State, District, City, and Locality from the verified lists below.
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Country Selection */}
                  <div>
                    <label className={labelClass}>
                      Country <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={country}
                      onChange={e => handleCountryChange(e.target.value)}
                      className={selectClass}
                    >
                      {countries.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.phoneCode})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* State and District Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>
                        State / Province <span className="text-rose-600">*</span>
                      </label>
                      <select
                        value={state}
                        onChange={e => handleStateChange(e.target.value)}
                        className={selectClass}
                      >
                        {states.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>
                        District / County <span className="text-rose-600">*</span>
                      </label>
                      <select
                        value={district}
                        onChange={e => handleDistrictChange(e.target.value)}
                        className={selectClass}
                      >
                        {districts.map(d => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* City and Locality Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>
                        City / Town / Municipality <span className="text-rose-600">*</span>
                      </label>
                      <select
                        value={city}
                        onChange={e => handleCityChange(e.target.value)}
                        className={selectClass}
                      >
                        {cities.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Locality / Commercial Zone / Ward <span className="text-rose-600">*</span>
                      </label>
                      <select
                        value={locality}
                        onChange={e => setLocality(e.target.value)}
                        className={selectClass}
                      >
                        {localities.map(l => (
                          <option key={l.id} value={l.id}>{l.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Specific Street Address / Premise Building */}
                  <div>
                    <label className={labelClass}>
                      Street Address / Premises / Shop No / Landmark <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={fullAddress}
                      onChange={e => setFullAddress(e.target.value)}
                      placeholder="e.g. Shop No. 12, Subhas Avenue, Near Ranaghat Sub-Divisional Hospital"
                      className={inputClass}
                    />
                    <span className={hintClass}>
                      Specific door/shop number and landmark for customers visiting your physical premises.
                    </span>
                  </div>

                  {/* Selected Location Preview Pill */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 flex items-start gap-2.5">
                    <MapPin size={15} className="text-blue-700 shrink-0 mt-0.5" />
                    <div className="leading-relaxed">
                      <span className="font-semibold text-slate-900">Selected route:</span>{' '}
                      {countryName} &rarr; {stateName} &rarr; {districtName} &rarr; {cityName} &rarr; {localityName}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 3: ONLINE PRESENCE & CHANNELS ──────────────────── */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1.5 border-b border-slate-100 pb-5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 uppercase tracking-wider">
                    <Globe size={13} />
                    <span>Step 3 of 7 &bull; Online Presence</span>
                  </div>
                  <h2 className="text-2xl sm:text-[1.75rem] font-bold text-slate-950 tracking-[-0.02em]">
                    Online presence &amp; profiles
                  </h2>
                  <p className="text-sm text-slate-600">
                    Website and Google Maps are mandatory for trust verification. Social media links are optional.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>
                      Official Website or Primary Online Catalog <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="url"
                      required
                      value={websiteUrl}
                      onChange={e => setWebsiteUrl(e.target.value)}
                      placeholder="https://yourbusiness.in or official catalog URL"
                      className={inputClass}
                    />
                    <span className={hintClass}>
                      Your business website, web catalog, or primary digital domain.
                    </span>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Google Business Profile / Maps Link <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="url"
                      required
                      value={googleBusinessUrl}
                      onChange={e => {
                        setGoogleBusinessUrl(e.target.value);
                        setOnlineSources({ ...onlineSources, googleBusinessUrl: e.target.value });
                      }}
                      placeholder="https://maps.google.com/?cid=... or Google Maps link"
                      className={inputClass}
                    />
                    <span className={hintClass}>
                      Required to verify your physical business location against Google Maps.
                    </span>
                  </div>

                  <div className="pt-5 border-t border-slate-100 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Optional social &amp; directory profiles
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-medium">
                        Optional
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-xs font-medium text-slate-700 block mb-1.5">
                          Facebook Page
                        </label>
                        <input
                          type="url"
                          value={onlineSources.facebookUrl}
                          onChange={e => setOnlineSources({ ...onlineSources, facebookUrl: e.target.value })}
                          placeholder="https://facebook.com/yourpage"
                          className={optionalInputClass}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-700 block mb-1.5">
                          Instagram Profile
                        </label>
                        <input
                          type="url"
                          value={onlineSources.instagramUrl}
                          onChange={e => setOnlineSources({ ...onlineSources, instagramUrl: e.target.value })}
                          placeholder="https://instagram.com/yourhandle"
                          className={optionalInputClass}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-700 block mb-1.5">
                          LinkedIn Page
                        </label>
                        <input
                          type="url"
                          value={onlineSources.linkedinUrl}
                          onChange={e => setOnlineSources({ ...onlineSources, linkedinUrl: e.target.value })}
                          placeholder="https://linkedin.com/company/yourbiz"
                          className={optionalInputClass}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-700 block mb-1.5">
                          IndiaMART / Trade Directory
                        </label>
                        <input
                          type="url"
                          value={onlineSources.indiamartUrl}
                          onChange={e => setOnlineSources({ ...onlineSources, indiamartUrl: e.target.value })}
                          placeholder="https://indiamart.com/company"
                          className={optionalInputClass}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 4: CONTACT & PROPRIETOR (MANDATORY) ───────────── */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1.5 border-b border-slate-100 pb-5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 uppercase tracking-wider">
                    <Phone size={13} />
                    <span>Step 4 of 7 &bull; Contact &amp; Owner</span>
                  </div>
                  <h2 className="text-2xl sm:text-[1.75rem] font-bold text-slate-950 tracking-[-0.02em]">
                    Contact &amp; owner details
                  </h2>
                  <p className="text-sm text-slate-600">
                    All contact details are mandatory so customers and reviewers can reach authentic decision-makers.
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>
                        Calling Telephone / Mobile <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="e.g. +91 98300 XXXXX"
                        className={inputClass}
                        autoFocus
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Direct WhatsApp Number <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={e => setWhatsapp(e.target.value)}
                        placeholder="e.g. +91 98300 XXXXX"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Official Business Email Address <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="e.g. contact@business.in or owner@gmail.com"
                      className={inputClass}
                    />
                    <span className={hintClass}>
                      Verification audit notices and customer inquiries will be dispatched here.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-slate-100">
                    <div>
                      <label className={labelClass}>
                        Proprietor / Manager Full Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={ownerName}
                        onChange={e => setOwnerName(e.target.value)}
                        placeholder="e.g. Dr. Subir Biswas"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Designation / Role <span className="text-rose-600">*</span>
                      </label>
                      <select
                        value={ownerRole}
                        onChange={e => setOwnerRole(e.target.value)}
                        className={selectClass}
                      >
                        {OWNER_ROLES.map(role => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 5: CATEGORY & DESCRIPTION (MANDATORY) ─────────── */}
            {currentStep === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1.5 border-b border-slate-100 pb-5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 uppercase tracking-wider">
                    <Layers size={13} />
                    <span>Step 5 of 7 &bull; Category &amp; Offerings</span>
                  </div>
                  <h2 className="text-2xl sm:text-[1.75rem] font-bold text-slate-950 tracking-[-0.02em]">
                    Business offerings
                  </h2>
                  <p className="text-sm text-slate-600">
                    Select your primary sector and describe your specific services for local consumers.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>
                      Primary Industry Category <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={category}
                      onChange={e => setCategoryId(e.target.value)}
                      className={selectClass}
                    >
                      {CATEGORY_OPTIONS.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-slate-800">
                        Detailed Business Description <span className="text-rose-600">*</span>
                      </label>
                      <span
                        className={`text-[11px] font-medium tabular-nums ${
                          descriptionLength >= 20 ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      >
                        {descriptionLength} / 20 min
                      </span>
                    </div>
                    <textarea
                      rows={5}
                      required
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      placeholder="e.g. Advanced dental care and oral surgery clinic in Ranaghat providing orthodontic alignments, dental implants, root canal treatments, and digital X-ray diagnostics. Operating 7 days a week."
                      className={`${inputClass} resize-y leading-relaxed`}
                    />
                    <span className={hintClass}>
                      Explain what makes your business reliable and what local customers can expect.
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 6: STATUTORY EVIDENCE (OPTIONAL) ───────────────── */}
            {currentStep === 6 && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1.5 border-b border-slate-100 pb-5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">
                    <FileText size={13} />
                    <span>Step 6 of 7 &bull; Statutory Registration (Optional)</span>
                  </div>
                  <h2 className="text-2xl sm:text-[1.75rem] font-bold text-slate-950 tracking-[-0.02em]">
                    Government registration number
                  </h2>
                  <p className="text-sm text-slate-600">
                    This step is optional. Unregistered micro-enterprises and small shops can leave it blank and continue.
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed space-y-1.5">
                    <div className="font-semibold flex items-center gap-1.5 text-slate-900">
                      <HelpCircle size={15} className="text-blue-700 shrink-0" />
                      <span>Why provide this?</span>
                    </div>
                    <p>
                      Entering an active <strong>GSTIN (15-digit)</strong>, <strong>Municipal Trade License No.</strong>, <strong>FSSAI Food License</strong>, or <strong>MCA Corporate CIN</strong> speeds up manual verification.
                    </p>
                    <p className="text-[11px] text-slate-500">
                      If you are an unregistered local establishment, you may skip this step without penalty.
                    </p>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Trade License / GSTIN / MCA CIN / Registration No.{' '}
                      <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={statutoryDocNumber}
                      onChange={e => setStatutoryDocNumber(e.target.value)}
                      placeholder="e.g. GSTIN: 19AAAAA0000A1Z5 or Municipal Trade License No."
                      className={`${inputClass} font-mono text-[13px]`}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 7: REVIEW & SUBMIT ───────────────────────────── */}
            {currentStep === 7 && (
              <motion.div
                key="step7"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="space-y-1.5 border-b border-slate-100 pb-5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 uppercase tracking-wider">
                    <ClipboardCheck size={13} />
                    <span>Step 7 of 7 &bull; Review &amp; Submit</span>
                  </div>
                  <h2 className="text-2xl sm:text-[1.75rem] font-bold text-slate-950 tracking-[-0.02em]">
                    Review your application
                  </h2>
                  <p className="text-sm text-slate-600">
                    Double-check your details below before submitting for Conflux manual review.
                  </p>
                </div>

                {/* Structured Review Sections */}
                <div className="space-y-3">
                  {/* Identity */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Business Identity
                      </span>
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                      >
                        <Pencil size={11} /> Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                      <div>
                        <span className="text-[11px] text-slate-500 block">Trade Name</span>
                        <span className="font-semibold text-slate-950">{businessName}</span>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-500 block">Legal Name</span>
                        <span className="font-medium text-slate-800">{legalName}</span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-[11px] text-slate-500 block">Structure</span>
                        <span className="text-slate-700">{businessTypeLabel}</span>
                      </div>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Location
                      </span>
                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                      >
                        <Pencil size={11} /> Edit
                      </button>
                    </div>
                    <div className="text-xs sm:text-sm space-y-1">
                      <div className="font-medium text-slate-900">{fullAddress}</div>
                      <div className="text-slate-600">
                        {localityName}, {cityName}, {districtName}, {stateName}, {countryName}
                      </div>
                    </div>
                  </div>

                  {/* Online Presence */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Online Presence
                      </span>
                      <button
                        type="button"
                        onClick={() => goToStep(3)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                      >
                        <Pencil size={11} /> Edit
                      </button>
                    </div>
                    <div className="space-y-1 text-xs sm:text-sm">
                      <div className="truncate">
                        <span className="text-slate-500">Web: </span>
                        <a href={websiteUrl} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline font-medium">
                          {websiteUrl}
                        </a>
                      </div>
                      <div className="truncate">
                        <span className="text-slate-500">Maps: </span>
                        <a href={googleBusinessUrl} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline font-medium">
                          {googleBusinessUrl}
                        </a>
                      </div>
                      {socialCount > 0 && (
                        <div className="text-[11px] text-slate-500 pt-0.5">
                          + {socialCount} optional social {socialCount === 1 ? 'profile' : 'profiles'} attached
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Contact & Owner */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Contact &amp; Owner
                      </span>
                      <button
                        type="button"
                        onClick={() => goToStep(4)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                      >
                        <Pencil size={11} /> Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                      <div>
                        <span className="text-[11px] text-slate-500 block">Phone &amp; WhatsApp</span>
                        <span className="text-slate-900 font-medium">{phone} &bull; {whatsapp}</span>
                      </div>
                      <div>
                        <span className="text-[11px] text-slate-500 block">Official Email</span>
                        <span className="text-slate-900 font-medium break-all">{email}</span>
                      </div>
                      <div className="sm:col-span-2">
                        <span className="text-[11px] text-slate-500 block">Owner / Authorized Representative</span>
                        <span className="text-slate-800">{ownerName} ({ownerRole})</span>
                      </div>
                    </div>
                  </div>

                  {/* Category & License */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Category
                        </span>
                        <button
                          type="button"
                          onClick={() => goToStep(5)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                        >
                          <Pencil size={11} /> Edit
                        </button>
                      </div>
                      <div className="text-xs sm:text-sm font-medium text-slate-900">{categoryLabel}</div>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{description}</p>
                    </div>

                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          Statutory License
                        </span>
                        <button
                          type="button"
                          onClick={() => goToStep(6)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                        >
                          <Pencil size={11} /> Edit
                        </button>
                      </div>
                      <div className="text-xs sm:text-sm font-mono text-slate-900 break-all">
                        {statutoryDocNumber ? statutoryDocNumber : 'Unregistered / Exempt'}
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {statutoryDocNumber ? 'Included for faster verification.' : 'Optional — can be added later.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Mandatory Declaration Checkbox */}
                <label
                  htmlFor="declaration"
                  className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/70 text-xs text-slate-800 leading-relaxed flex items-start gap-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    id="declaration"
                    checked={declarationConfirmed}
                    onChange={e => setDeclarationConfirmed(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-blue-700 focus:ring-blue-600 h-4 w-4 shrink-0"
                  />
                  <span>
                    I declare that all stated business, location, and contact information is authentic and accurate. I understand that Conflux conducts manual verification against official records.
                  </span>
                </label>
              </motion.div>
            )}

            {/* ── STEP 8: SUCCESS SCREEN ────────────────────────────── */}
            {currentStep === 8 && submissionResult && (
              <motion.div
                key="step8"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="space-y-7 text-center py-2"
              >
                <div className="space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200/80 shadow-sm">
                    <CheckCircle2 size={28} />
                  </div>

                  <div className="space-y-1.5">
                    <span className="inline-block text-[11px] font-mono font-semibold text-slate-500 uppercase tracking-wider">
                      Reference #{submissionResult.applicationId}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-[-0.025em]">
                      Your business has been submitted
                    </h2>
                    <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                      Our audit team will evaluate your location ({localityName}, {cityName}) and direct contact details.
                    </p>
                  </div>

                  <div className="pt-1">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 text-xs font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      <span>Status: Under manual review</span>
                    </span>
                  </div>
                </div>

                {/* Next Steps Explanation */}
                <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200/80 max-w-lg mx-auto text-left space-y-3 text-xs sm:text-sm">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/80 pb-2">
                    What happens next
                  </div>
                  <div className="flex items-start gap-2.5 text-slate-600 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-white border border-slate-200 text-slate-800 font-semibold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <p>
                      <strong className="text-slate-900">Location corroboration:</strong> We confirm your presence in {cityName}, {districtName}.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5 text-slate-600 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-white border border-slate-200 text-slate-800 font-semibold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <p>
                      <strong className="text-slate-900">Direct channel check:</strong> We verify your WhatsApp and telephone reachability.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5 text-slate-600 leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-white border border-slate-200 text-slate-800 font-semibold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <p>
                      <strong className="text-slate-900">Public directory listing:</strong> Once verified, your profile goes live with authoritative contact links.
                    </p>
                  </div>
                </div>

                {/* ── DARK OBSIDIAN FAST-TRACK CONFLUX VERIFIED UPGRADE CARD ── */}
                <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-slate-950 via-[#0b132b] to-slate-950 text-white max-w-xl mx-auto text-left space-y-5 shadow-[0_20px_50px_rgba(15,23,42,0.25)] border border-slate-800 relative overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-600/20 blur-3xl"
                  />

                  <div className="flex items-start justify-between gap-4 relative z-10">
                    <div className="space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-blue-200 border border-white/15 text-[10px] font-semibold uppercase tracking-wider">
                        <ShieldCheck size={12} className="text-blue-400" />
                        <span>Optional Fast-Track</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white">
                        Conflux Verified Trust Badge
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-2xl sm:text-3xl font-bold tracking-tight text-white">₹499</div>
                      <div className="text-[11px] text-slate-400">1st year review</div>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed relative z-10">
                    Fast-track your listing with priority manual evidence review against municipal Trade Licenses, GSTIN, FSSAI, or MCA records. Displays the official <strong className="text-white">✓ Conflux Verified</strong> seal.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-200 relative z-10">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                      <span>Priority 24&ndash;48h manual audit</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                      <span>1-year official verified badge</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                      <span>Cashfree UPI, Cards &amp; NetBanking</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                      <span>14-day free evidence cure window</span>
                    </div>
                  </div>

                  <div className="pt-2 space-y-3 relative z-10">
                    <button
                      type="button"
                      onClick={() => setIsVerificationCheckoutOpen(true)}
                      className="w-full py-3.5 px-5 rounded-xl bg-white hover:bg-blue-50 active:scale-[0.99] text-slate-950 font-semibold text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CreditCard size={16} />
                      <span>Proceed to Pay ₹499 via Cashfree</span>
                      <ArrowRight size={15} />
                    </button>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-400 inline-flex items-center gap-1">
                        <Lock size={11} /> 256-bit Cashfree PG secured
                      </span>
                      <Link
                        to="/pricing"
                        className="text-blue-300 hover:text-white font-medium underline underline-offset-2 transition-colors"
                      >
                        View all plans &rarr;
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <Link
                    to="/discover"
                    className="px-6 py-2.5 rounded-full bg-slate-950 hover:bg-blue-700 text-white font-semibold text-xs transition-all"
                  >
                    Browse Directory
                  </Link>
                  <Link
                    to="/"
                    className="px-6 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs transition-all border border-slate-300"
                  >
                    Return Home
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Footer (Only during steps 1 to 7) */}
          {currentStep <= 7 && (
            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer min-h-[44px]"
                >
                  <ArrowLeft size={14} /> Back
                </button>
              ) : (
                <Link
                  to="/"
                  className="px-3 py-2 text-xs text-slate-500 hover:text-slate-900 font-medium transition-colors"
                >
                  Cancel
                </Link>
              )}

              {currentStep < 7 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-6 py-2.5 rounded-full bg-slate-950 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm flex items-center gap-2 transition-colors cursor-pointer min-h-[44px]"
                >
                  <span>{currentStep === 6 && !statutoryDocNumber.trim() ? 'Skip & Review' : 'Continue'}</span>
                  <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitApplication}
                  disabled={isSubmitting || !declarationConfirmed}
                  className="px-7 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs shadow-sm flex items-center gap-2 transition-colors cursor-pointer min-h-[44px]"
                >
                  {isSubmitting ? (
                    <span>Submitting...</span>
                  ) : (
                    <>
                      <ShieldCheck size={15} />
                      <span>Submit for Verification</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {currentStep <= 7 && (
          <p className="text-center text-[11px] text-slate-400">
            Questions? Read our{' '}
            <Link to="/pricing" className="text-slate-600 hover:text-slate-950 underline underline-offset-2">
              Verification &amp; Pricing Guide
            </Link>{' '}
            or{' '}
            <Link to="/privacy-policy" className="text-slate-600 hover:text-slate-950 underline underline-offset-2">
              Privacy Policy
            </Link>
            .
          </p>
        )}
      </div>

      {/* Cashfree PG Verification Checkout Modal */}
      {isVerificationCheckoutOpen && (
        <VerificationCheckoutModal
          isOpen={isVerificationCheckoutOpen}
          onClose={() => setIsVerificationCheckoutOpen(false)}
          business={submittedBusinessObj}
        />
      )}
    </main>
  );
};

export default BusinessSubmissionPage;
