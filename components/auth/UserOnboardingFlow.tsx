// Conflux Platform — Conversational Citizen Onboarding Flow (/register, /onboarding)
// Split-screen editorial visual ONLY on the full-page view; clean compact card when used as modal.
// Preserves 100% of profile creation, verification request, and telemetry logic.

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Check,
  MapPin,
  Compass,
  Sparkles,
  X,
  Shield,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { localKnowledgeService } from '../../lib/localKnowledgeService';
import { connectService } from '../../lib/connectService';
import { useAuth } from '../../lib/authContext';
import { useNavigate, Link } from 'react-router-dom';
import { ProfileMedia } from '../../types/localKnowledge';

const AUTH_VISUAL = '/images/auth-editorial-storefront.jpg';

const POPULAR_LOCALITIES = [
  'Ranaghat',
  'Birnagar',
  'Santipur',
  'Krishnanagar',
  'Kalyani',
  'Habibpur'
];

const TOPIC_OPTIONS = [
  'Food & Heritage Sweets',
  'Local Shops & Markets',
  'Transit & Train Routes',
  'Healthcare & Pharmacies',
  'Festivals & Community Events'
];

interface UserOnboardingFlowProps {
  onClose?: () => void;
  onComplete?: (profileId: string) => void;
  initialLocality?: string;
  isModal?: boolean;
}

export const UserOnboardingFlow: React.FC<UserOnboardingFlowProps> = ({
  onClose,
  onComplete,
  initialLocality = 'Ranaghat',
  isModal = false
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<number>(1);
  const totalSteps = 4;

  // Form State
  const [displayName, setDisplayName] = useState(user?.fullName || '');
  const [locality, setLocality] = useState(initialLocality);
  const [customLocality, setCustomLocality] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [bio, setBio] = useState(`Helping people find useful information around ${initialLocality}.`);
  const [selectedAvatar, setSelectedAvatar] = useState<string>('');
  const [contactValue, setContactValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Track ONBOARDING_STARTED on mount (fail-safe)
  useEffect(() => {
    try {
      connectService.logEvent({
        businessId: 'conflux_identity',
        eventType: 'ONBOARDING_STARTED',
        channel: 'HUMAN_WEB'
      });
    } catch {
      // Telemetry fail-open
    }
  }, []);

  // Update bio placeholder when locality changes
  useEffect(() => {
    const loc = customLocality.trim() || locality;
    if (loc && (!bio || bio.startsWith('Helping people find useful information'))) {
      setBio(`Helping people find useful information around ${loc}.`);
    }
  }, [locality, customLocality]);

  const handleNextStep = (stepNumber: number) => {
    try {
      connectService.logEvent({
        businessId: 'conflux_identity',
        eventType: 'ONBOARDING_STEP_COMPLETED',
        channel: 'HUMAN_WEB'
      });
    } catch {
      // Telemetry fail-open
    }
    setStep(stepNumber + 1);
  };

  const toggleTopic = (topic: string) => {
    setSelectedTopics(prev =>
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    );
  };

  const handleFinish = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const finalLocality = customLocality.trim() || locality.trim() || 'Ranaghat';
    const finalDisplayName = displayName.trim() || 'Local Resident';
    const finalBio = bio.trim() || `Helping people find useful information around ${finalLocality}.`;
    const userId =
      user?.id ||
      (typeof localStorage !== 'undefined' && localStorage.getItem('conflux_local_user_id')) ||
      `usr_resident_${Date.now()}`;

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('conflux_local_user_id', userId);
    }

    try {
      // Telemetry: Locality Selected
      connectService.logEvent({
        businessId: 'conflux_identity',
        eventType: 'LOCALITY_SELECTED',
        channel: 'HUMAN_WEB'
      });

      if (selectedAvatar) {
        connectService.logEvent({
          businessId: 'conflux_identity',
          eventType: 'PROFILE_PHOTO_ADDED',
          channel: 'HUMAN_WEB'
        });
      }

      const hasPhoto = Boolean(selectedAvatar && selectedAvatar.trim().length > 0);
      const profileMedia: ProfileMedia = hasPhoto
        ? {
            url: selectedAvatar.trim(),
            sourceUrl: selectedAvatar.trim(),
            provenance: 'USER_URL',
            status: 'PENDING_REVIEW',
            updatedAt: new Date().toISOString()
          }
        : {
            provenance: 'NONE',
            status: 'MISSING'
          };

      // Upsert profile in local knowledge service
      const savedProfile = await localKnowledgeService.upsertLocalProfile({
        id: userId,
        displayName: finalDisplayName,
        locality: finalLocality,
        bio: finalBio,
        avatarUrl: hasPhoto ? selectedAvatar.trim() : undefined,
        profileMedia
      });

      // Submit verification proposal if contact is provided
      if (contactValue.trim().length >= 5) {
        await localKnowledgeService.createVerificationRequest({
          userId,
          displayName: finalDisplayName,
          locality: finalLocality,
          bio: finalBio,
          avatarUrl: hasPhoto ? selectedAvatar.trim() : undefined,
          contactMethod: 'WHATSAPP',
          contactValue: contactValue.trim(),
          notes: 'Submitted during conversational citizen onboarding.'
        });
      }

      // Telemetry: Profile Created & Onboarding Completed
      connectService.logEvent({
        businessId: 'conflux_identity',
        eventType: 'PROFILE_CREATED',
        channel: 'HUMAN_WEB'
      });

      connectService.logEvent({
        businessId: 'conflux_identity',
        eventType: 'ONBOARDING_COMPLETED',
        channel: 'HUMAN_WEB'
      });

      if (onComplete) {
        onComplete(savedProfile.id);
      } else {
        navigate('/my-local');
      }

      if (onClose) {
        onClose();
      }
    } catch (err) {
      console.error('[UserOnboardingFlow] Completion error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full min-h-[48px] px-4 py-3 rounded-xl border border-slate-200/90 bg-slate-50/50 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 font-medium';

  const formContent = (
    <div className="relative flex flex-col justify-center h-full">
      {/* Modal Close Button */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-0 right-0 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X size={18} />
        </button>
      )}

      {/* Progress Bar & Header */}
      <div className="mb-6 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
          <span className="text-slate-900 font-semibold">
            Step {step} of {totalSteps}
          </span>
          <span>
            {step === 1
              ? 'Your Name'
              : step === 2
              ? 'Your Locality'
              : step === 3
              ? 'Local Focus'
              : 'Profile'}
          </span>
        </div>
        <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-700 to-indigo-600 transition-all duration-300 rounded-full"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Dynamic Step Content: ONE QUESTION AT A TIME */}
      <AnimatePresence mode="wait">
        {/* STEP 1: What is your name? */}
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-slate-950">
                What is your name?
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                How neighbors and local businesses will recognize your helpful updates.
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="onboarding-name" className="text-xs font-semibold text-slate-800 block">
                Full or Display Name
              </label>
              <input
                id="onboarding-name"
                type="text"
                autoFocus
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Rahul Debnath"
                className={inputClass}
              />
            </div>

            <button
              type="button"
              disabled={!displayName.trim()}
              onClick={() => handleNextStep(1)}
              className="w-full min-h-[46px] py-3 rounded-full bg-slate-950 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight size={15} />
            </button>
          </motion.div>
        )}

        {/* STEP 2: Where do you live? */}
        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-slate-950">
                Where do you live?
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Connect with updates, trusted people, and real businesses around your locality.
              </p>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-800 block">
                Select your town or neighborhood
              </label>
              <div className="grid grid-cols-2 gap-2">
                {POPULAR_LOCALITIES.map((loc) => {
                  const isSelected = locality === loc && !customLocality;
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        setLocality(loc);
                        setCustomLocality('');
                      }}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all text-left flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-slate-950 text-white border-slate-950 shadow-sm'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <MapPin size={13} className={isSelected ? 'text-blue-300' : 'text-slate-400'} />
                        {loc}
                      </span>
                      {isSelected && <Check size={13} className="text-emerald-400" />}
                    </button>
                  );
                })}
              </div>

              <div className="pt-1">
                <input
                  type="text"
                  placeholder="Or type another locality / town..."
                  value={customLocality}
                  onChange={(e) => setCustomLocality(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[44px] px-4 py-2.5 rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} /> Back
              </button>
              <button
                type="button"
                onClick={() => handleNextStep(2)}
                className="flex-1 min-h-[44px] py-3 rounded-full bg-slate-950 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: What kind of local information do you know best? (Optional) */}
        {step === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-2xl font-bold tracking-[-0.025em] text-slate-950">
                  What do you know best?
                </h2>
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                  Optional
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Select topics you frequently share tips or updates about in {customLocality || locality}.
              </p>
            </div>

            <div className="space-y-2">
              {TOPIC_OPTIONS.map((topic) => {
                const isChecked = selectedTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    className={`w-full min-h-[44px] px-4 py-3 rounded-xl border text-xs font-semibold transition-all text-left flex items-center justify-between cursor-pointer ${
                      isChecked
                        ? 'bg-blue-50 text-blue-900 border-blue-200 ring-1 ring-blue-600/20'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Compass size={14} className={isChecked ? 'text-blue-700' : 'text-slate-400'} />
                      {topic}
                    </span>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                        isChecked
                          ? 'bg-slate-950 border-slate-950 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isChecked && <Check size={11} strokeWidth={3} />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[44px] px-4 py-2.5 rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} /> Back
              </button>
              <button
                type="button"
                onClick={() => handleNextStep(3)}
                className="flex-1 min-h-[44px] py-3 rounded-full bg-slate-950 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>{selectedTopics.length > 0 ? 'Continue' : 'Skip & Continue'}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 4: Bio & Avatar (Optional) */}
        {step === 4 && (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="space-y-5"
          >
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-slate-950">
                Ready to join {customLocality || locality}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Add a short note explaining how you help your community.
              </p>
            </div>

            {/* Profile Photo (Optional) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="onboarding-avatar" className="text-xs font-semibold text-slate-800 block">
                  Profile Photo URL (Optional)
                </label>
                <span className="text-[10px] text-slate-400">
                  {selectedAvatar ? 'Review pending' : 'Initials shown'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-900 to-blue-800 text-white flex items-center justify-center font-bold text-lg shadow-sm shrink-0 overflow-hidden">
                  {selectedAvatar ? (
                    <img
                      src={selectedAvatar}
                      alt={displayName}
                      className="w-full h-full object-cover"
                      onError={() => setSelectedAvatar('')}
                    />
                  ) : (
                    displayName.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <input
                  id="onboarding-avatar"
                  type="url"
                  value={selectedAvatar}
                  onChange={(e) => setSelectedAvatar(e.target.value)}
                  placeholder="https://... or leave blank"
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200/90 bg-slate-50/50 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 font-medium"
                />
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                Conflux never fabricates profile photos — leave blank to display your initials.
              </p>
            </div>

            {/* Bio / Motivation */}
            <div className="space-y-1.5">
              <label htmlFor="onboarding-bio" className="text-xs font-semibold text-slate-800 block">
                Your Local Focus
              </label>
              <textarea
                id="onboarding-bio"
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={`Helping people find useful information around ${customLocality || locality}.`}
                className="w-full px-4 py-3 rounded-xl border border-slate-200/90 bg-slate-50/50 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 font-medium resize-none"
              />
            </div>

            {/* Verification Contact (Optional) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="onboarding-contact" className="text-xs font-semibold text-slate-800 block">
                  WhatsApp or Phone (Optional)
                </label>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                  Resident Verification
                </span>
              </div>
              <input
                id="onboarding-contact"
                type="tel"
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200/90 bg-slate-50/50 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 font-medium"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="min-h-[44px] px-4 py-2.5 rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} /> Back
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleFinish}
                className="flex-1 min-h-[44px] py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Sparkles size={15} />
                <span>{isSubmitting ? 'Saving Profile...' : 'Complete My Profile'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isModal && (
        <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-700 hover:text-blue-800 underline underline-offset-2">
            Sign in
          </Link>
        </div>
      )}
    </div>
  );

  // Clean compact modal layout (no image inside modal popup)
  if (isModal) {
    return (
      <div className="w-full max-w-md mx-auto bg-white rounded-3xl border border-slate-200/80 shadow-xl p-6 sm:p-8 font-inter text-slate-900">
        {formContent}
      </div>
    );
  }

  // Full-page split-screen layout with curated storefront photo
  return (
    <main className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-4 sm:px-6 lg:px-10 bg-white font-inter text-slate-950 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(29,78,216,0.07), transparent 70%), linear-gradient(to right, rgba(15,23,42,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.025) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 56px 56px, 56px 56px',
          maskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)'
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-5xl bg-white rounded-3xl border border-slate-200/80 shadow-[0_24px_64px_rgba(15,23,42,0.08)] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Visual Editorial Panel */}
        <div className="relative lg:col-span-6 h-44 sm:h-56 lg:h-auto lg:min-h-[600px] bg-slate-900 overflow-hidden">
          <img
            src={AUTH_VISUAL}
            alt="Sunlit modern local storefront along a tree-lined avenue in West Bengal"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/20"
          />

          <div className="relative z-10 flex flex-col justify-between h-full p-5 sm:p-8 lg:p-10 text-white">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-medium tracking-wide">
              <Shield size={13} className="text-blue-200" />
              <span>Join Conflux AI</span>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <h1 className="text-lg sm:text-2xl lg:text-[1.75rem] font-bold tracking-[-0.025em] leading-[1.15]">
                  Build a more trustworthy local web.
                </h1>
                <p className="hidden sm:block text-xs lg:text-sm text-slate-200/90 leading-relaxed max-w-sm">
                  Set up your resident profile in under a minute to share accurate local updates across your town.
                </p>
              </div>

              <div className="hidden lg:flex flex-col gap-2 pt-2 border-t border-white/15 text-xs text-slate-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
                  <span>Authentic local contributor identity</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-blue-300 shrink-0" />
                  <span>Connect directly with your locality</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span>Free forever — no spam or fake reviews</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          {formContent}
        </div>
      </motion.div>
    </main>
  );
};
