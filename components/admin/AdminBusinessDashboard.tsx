// Conflux Platform — Admin Business Management Command Center (Web-Operable CRUD, Applications Queue, Claim Audits, Moderation & Telemetry)

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  Briefcase,
  Plus,
  Search,
  Filter,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Edit3,
  Trash2,
  Globe,
  ExternalLink,
  RefreshCw,
  Phone,
  MessageSquare,
  MapPin,
  Check,
  AlertCircle,
  ArrowRight,
  X,
  Clock,
  Layers,
  BarChart3,
  TrendingUp,
  Users,
  Send,
  Eye,
  MousePointer,
  Activity,
  UserCheck,
  ShieldOff,
  FileCheck,
  ThumbsUp,
  ThumbsDown,
  Lock,
  FileText,
  HelpCircle,
  AlertTriangle,
  Star,
  Flag,
  MessageCircle,
  Image,
  Video,
  ArrowUp,
  ArrowDown,
  Upload,
  Share2,
  Loader2,
  Sparkles,
  Radio,
  Mail,
} from "lucide-react";
import { Link } from "react-router-dom";
import { AdminShell } from "./AdminSidebar";
import { businessService } from "../../lib/businessService";
import { enrichmentService } from "../../lib/enrichmentService";
import { businessOptimizationEngine } from "../../lib/seo/businessOptimizationEngine";
import {
  connectService,
  type MeasurementReport,
} from "../../lib/connectService";
import { contributionService } from "../../lib/contributionService";
import { localKnowledgeService } from "../../lib/localKnowledgeService";
import { BusinessValueModal } from "../business/BusinessValueModal";
import type {
  LocalContribution,
  BusinessDemandRequest,
  LocalJob,
  JobStatus,
  JobType,
  UserVerificationRequest,
  VerificationProposalStatus,
  LocalUserProfile,
  LocalMoment,
  ProfileMediaStatus,
  ProfileMediaProvenance
} from "../../types/localKnowledge";
import type {
  ConfluxBusiness,
  BusinessPublishStatus,
  BusinessSubmissionApplication,
  SubmissionStatus,
  BusinessMediaItem,
  BusinessSocialLink,
  BusinessSourceLink,
  MediaProvenance,
  MediaType,
  MediaStatus,
} from "../../types/business";
import type {
  UserContribution,
  ModerationStatus,
} from "../../types/contribution";
import { WEST_BENGAL_DISTRICTS } from "../../data/locationsData";
import { BUSINESS_CATEGORY_TAXONOMY } from "../../data/taxonomiesData";
import { verificationPaymentService, evaluateVerificationEvidence } from "../../lib/verificationPaymentService";
import type { VerificationOrder } from "../../types/verificationPayment";
import { emailService } from "../../lib/emailService";
import type { EmailLog } from "../../types/email";

const ensureUrlProtocol = (url?: string): string | undefined => {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export const AdminBusinessDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    "ENTITIES" | "VERIFICATION_QUEUE" | "APPLICATIONS" | "CLAIMS" | "CONTRIBUTIONS" | "MEASUREMENT" | "RANAGHAT_HUB" | "EMAIL_LOGS"
  >("ENTITIES");
  const [businesses, setBusinesses] = useState<ConfluxBusiness[]>([]);
  const [applications, setApplications] = useState<
    BusinessSubmissionApplication[]
  >([]);
  const [contributions, setContributions] = useState<UserContribution[]>([]);
  const [verificationOrders, setVerificationOrders] = useState<VerificationOrder[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [selectedEmailFilter, setSelectedEmailFilter] = useState<'ALL' | 'SENT' | 'SANDBOX' | 'FAILED' | 'SKIPPED'>('ALL');
  const [emailSearchQuery, setEmailSearchQuery] = useState("");
  const [selectedVerificationFilter, setSelectedVerificationFilter] = useState<'ALL' | 'NEEDS_REVIEW' | 'MORE_EVIDENCE' | 'VERIFIED' | 'REJECTED'>('ALL');
  const [reviewNotesInput, setReviewNotesInput] = useState<{ [orderId: string]: string }>({});
  const [registrarInput, setRegistrarInput] = useState<{ [orderId: string]: string }>({});
  const [isProcessingOrder, setIsProcessingOrder] = useState<{ [orderId: string]: boolean }>({});
  const [selectedOrderDossier, setSelectedOrderDossier] = useState<VerificationOrder | null>(null);
  const [measurementReport, setMeasurementReport] =
    useState<MeasurementReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedVerStatus, setSelectedVerStatus] = useState("all");
  const [selectedAppStatus, setSelectedAppStatus] = useState("all");
  const [selectedContribStatus, setSelectedContribStatus] = useState("all");
  const [contribSubTab, setContribSubTab] = useState<"LOCAL_KNOWLEDGE" | "DEMAND_REQUESTS" | "LEGACY_REVIEWS">("LOCAL_KNOWLEDGE");
  const [localKnowledgeContribs, setLocalKnowledgeContribs] = useState<LocalContribution[]>([]);
  const [businessRequests, setBusinessRequests] = useState<BusinessDemandRequest[]>([]);

  // Ranaghat Community Hub Management State
  const [ranaghatSubTab, setRanaghatSubTab] = useState<"CITIZENS" | "JOBS" | "LIVE_LOCAL" | "METRICS">("CITIZENS");
  const [verificationRequests, setVerificationRequests] = useState<UserVerificationRequest[]>([]);
  const [ranaghatJobs, setRanaghatJobs] = useState<LocalJob[]>([]);
  const [ranaghatVoices, setRanaghatVoices] = useState<LocalUserProfile[]>([]);
  const [allLocalProfiles, setAllLocalProfiles] = useState<LocalUserProfile[]>([]);
  const [ranaghatMoments, setRanaghatMoments] = useState<LocalMoment[]>([]);
  const [citizenFilterStatus, setCitizenFilterStatus] = useState<"ALL" | VerificationProposalStatus>("ALL");
  const [jobFilterStatus, setJobFilterStatus] = useState<"ALL" | JobStatus>("ALL");
  const [adminReviewNotes, setAdminReviewNotes] = useState<string>("");

  // Modals state
  const [activityBiz, setActivityBiz] = useState<ConfluxBusiness | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingBusiness, setEditingBusiness] =
    useState<ConfluxBusiness | null>(null);
  const [verifyingBusiness, setVerifyingBusiness] =
    useState<ConfluxBusiness | null>(null);
  const [inspectingSeoBiz, setInspectingSeoBiz] =
    useState<ConfluxBusiness | null>(null);
  const [verifyClaimStatement, setVerifyClaimStatement] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Form State for Create / Edit
  const [formState, setFormState] = useState({
    name: "",
    legalName: "",
    businessType: "LOCAL_BUSINESS" as ConfluxBusiness["businessType"],
    categoryId: "retail-trade",
    description: "",
    shortSummary: "",
    district: "nadia",
    city: "ranaghat",
    landmark: "",
    services: "",
    fullAddress: "",
    phone: "",
    whatsapp: "",
    email: "",
    websiteUrl: "",
    bookingUrl: "",
    status: "PUBLISHED" as BusinessPublishStatus,
    verificationStatus: "UNVERIFIED" as ConfluxBusiness["verificationStatus"],
    evidenceSummary: "",
  });

  // Media, Social, and Source Links State for Edit Modal
  const [mediaList, setMediaList] = useState<BusinessMediaItem[]>([]);
  const [socialLinksList, setSocialLinksList] = useState<BusinessSocialLink[]>([]);
  const [sourceLinksList, setSourceLinksList] = useState<BusinessSourceLink[]>([]);

  // Media Form State
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<MediaType>("IMAGE");
  const [mediaCaption, setMediaCaption] = useState("");
  const [mediaAltText, setMediaAltText] = useState("");
  const [mediaSourceName, setMediaSourceName] = useState("");
  const [mediaAttribution, setMediaAttribution] = useState("");
  const [mediaProvenance, setMediaProvenance] = useState<MediaProvenance>("ADMIN_ADDED");
  const [editingMediaId, setEditingMediaId] = useState<string | null>(null);

  // Social Link Form State
  const [socialPlatform, setSocialPlatform] = useState<BusinessSocialLink['platform']>("facebook");
  const [socialUrl, setSocialUrl] = useState("");
  const [socialLabel, setSocialLabel] = useState("");
  const [socialProvenance, setSocialProvenance] = useState<MediaProvenance>("ADMIN_ADDED");

  // Source Link Form State
  const [sourcePlatform, setSourcePlatform] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceNotes, setSourceNotes] = useState("");
  const [sourceProvenance, setSourceProvenance] = useState<MediaProvenance>("PUBLIC_SOURCE");

  const loadData = async () => {
    setIsLoading(true);
    const [data, apps, contribs, report, lkContribs, bRequests, vRequests, allJobs, rVoices, rMoments, allProfiles, vOrders, eLogs] = await Promise.all([
      businessService.getAllBusinesses(),
      businessService.getAllApplications(),
      contributionService.getAllContributions(),
      connectService.getMeasurementReport(),
      localKnowledgeService.getContributions().catch(() => [] as LocalContribution[]),
      localKnowledgeService.getBusinessRequests().catch(() => [] as BusinessDemandRequest[]),
      localKnowledgeService.getVerificationRequests().catch(() => [] as UserVerificationRequest[]),
      localKnowledgeService.getJobs({ includeExpired: true }).catch(() => [] as LocalJob[]),
      localKnowledgeService.getLocalVoices('ranaghat', 100).catch(() => [] as LocalUserProfile[]),
      localKnowledgeService.getLocalMoments('ranaghat').catch(() => [] as LocalMoment[]),
      localKnowledgeService.getAllLocalProfiles().catch(() => [] as LocalUserProfile[]),
      verificationPaymentService.getAllApplications().catch(() => [] as VerificationOrder[]),
      emailService.getAllEmailLogs().catch(() => [] as EmailLog[])
    ]);
    setBusinesses(data);
    setApplications(apps);
    setContributions(contribs);
    setMeasurementReport(report);
    setLocalKnowledgeContribs(lkContribs);
    setBusinessRequests(bRequests);
    setVerificationRequests(vRequests);
    setRanaghatJobs(allJobs.filter(j => j.locality === 'ranaghat'));
    setRanaghatVoices(rVoices);
    setRanaghatMoments(rMoments);
    setAllLocalProfiles(allProfiles);
    setVerificationOrders(vOrders);
    setEmailLogs(eLogs);
    setIsLoading(false);
  };

  const handleApproveVerificationOrder = async (order: VerificationOrder) => {
    const notes = reviewNotesInput[order.orderId] || 'Statutory documentation verified against official registries.';
    const registrar = registrarInput[order.orderId] || order.evidence?.statutoryDocType?.replace('_', ' ') || 'Trade License & Municipal Registry';
    
    setIsProcessingOrder(prev => ({ ...prev, [order.orderId]: true }));
    try {
      await verificationPaymentService.adminApprove(order.orderId, notes, registrar, 'Conflux Admin');
      showNotification(`Verification for "${order.businessName}" APPROVED. 1-year verified badge published!`);
      await loadData();
    } catch (err: any) {
      alert(`Approval error: ${err?.message || err}`);
    } finally {
      setIsProcessingOrder(prev => ({ ...prev, [order.orderId]: false }));
    }
  };

  const handleRequestMoreEvidenceOrder = async (order: VerificationOrder) => {
    let notes = reviewNotesInput[order.orderId];
    if (!notes || !notes.trim()) {
      const promptInput = prompt('Enter specific evidence or clarification required from applicant:', 'Please supply a clear photograph of the exterior shop signboard and current Trade License certificate.');
      if (!promptInput) return;
      notes = promptInput;
    }

    setIsProcessingOrder(prev => ({ ...prev, [order.orderId]: true }));
    try {
      await verificationPaymentService.adminRequestMoreEvidence(order.orderId, notes, 'Conflux Admin');
      showNotification(`Additional evidence requested from "${order.customerName}" for ${order.businessName}.`);
      await loadData();
    } catch (err: any) {
      alert(`Error requesting evidence: ${err?.message || err}`);
    } finally {
      setIsProcessingOrder(prev => ({ ...prev, [order.orderId]: false }));
    }
  };

  const handleRejectVerificationOrder = async (order: VerificationOrder) => {
    let reason = reviewNotesInput[order.orderId];
    if (!reason || !reason.trim()) {
      const promptInput = prompt('Enter reason for verification rejection:', 'Submitted credentials could not be corroborated with official municipal or tax databases.');
      if (!promptInput) return;
      reason = promptInput;
    }

    if (!confirm(`Are you sure you want to REJECT the verification application for "${order.businessName}"?`)) {
      return;
    }

    setIsProcessingOrder(prev => ({ ...prev, [order.orderId]: true }));
    try {
      await verificationPaymentService.adminReject(order.orderId, reason, 'Conflux Admin');
      showNotification(`Verification application for "${order.businessName}" REJECTED.`);
      await loadData();
    } catch (err: any) {
      alert(`Rejection error: ${err?.message || err}`);
    } finally {
      setIsProcessingOrder(prev => ({ ...prev, [order.orderId]: false }));
    }
  };

  const handleUpdateCitizenVerification = async (
    requestId: string,
    status: VerificationProposalStatus,
    feedback?: string
  ) => {
    try {
      const updated = await localKnowledgeService.updateVerificationRequestStatus(
        requestId,
        status,
        feedback || adminReviewNotes,
        "Conflux Operations"
      );
      setVerificationRequests(prev => prev.map(r => r.id === updated.id ? updated : r));
      const [refreshedVoices, refreshedProfiles] = await Promise.all([
        localKnowledgeService.getLocalVoices('ranaghat', 100),
        localKnowledgeService.getAllLocalProfiles()
      ]);
      setRanaghatVoices(refreshedVoices);
      setAllLocalProfiles(refreshedProfiles);
      showNotification(`Citizen verification proposal marked as ${status}.`);
      setAdminReviewNotes("");
    } catch (err: any) {
      showNotification(err?.message || "Failed to update citizen verification status.");
    }
  };

  const handleApprovePhoto = async (profileId: string) => {
    try {
      const updated = await localKnowledgeService.updateProfileMediaStatus(profileId, 'VERIFIED', 'Admin photo approved', 'Admin');
      setAllLocalProfiles(prev => prev.map(p => p.id === updated.id ? updated : p));
      const refreshedVoices = await localKnowledgeService.getLocalVoices('ranaghat', 100);
      setRanaghatVoices(refreshedVoices);
      showNotification(`Profile media approved for ${updated.displayName}`);
    } catch (err: any) {
      showNotification(err?.message || "Failed to approve profile media.");
    }
  };

  const handleRemovePhoto = async (profileId: string) => {
    try {
      const updated = await localKnowledgeService.updateProfileMediaStatus(profileId, 'FLAGGED', 'Admin removed inappropriate media', 'Admin');
      setAllLocalProfiles(prev => prev.map(p => p.id === updated.id ? updated : p));
      const refreshedVoices = await localKnowledgeService.getLocalVoices('ranaghat', 100);
      setRanaghatVoices(refreshedVoices);
      showNotification(`Photo removed and flagged for ${updated.displayName}`);
    } catch (err: any) {
      showNotification(err?.message || "Failed to remove photo.");
    }
  };

  const handleRevokeResident = async (profileId: string) => {
    try {
      const updated = await localKnowledgeService.revokeResidentVerification(profileId, 'Revoked by Admin', 'Admin');
      setAllLocalProfiles(prev => prev.map(p => p.id === updated.id ? updated : p));
      const refreshedVoices = await localKnowledgeService.getLocalVoices('ranaghat', 100);
      setRanaghatVoices(refreshedVoices);
      showNotification(`Resident verification revoked for ${updated.displayName}`);
    } catch (err: any) {
      showNotification(err?.message || "Failed to revoke verification.");
    }
  };

  const handleToggleVerifyResident = async (profileId: string, verify: boolean) => {
    try {
      const updated = await localKnowledgeService.correctProfileInfo(profileId, { isVerifiedResident: verify });
      setAllLocalProfiles(prev => prev.map(p => p.id === updated.id ? updated : p));
      const refreshedVoices = await localKnowledgeService.getLocalVoices('ranaghat', 100);
      setRanaghatVoices(refreshedVoices);
      showNotification(`Resident status updated for ${updated.displayName}`);
    } catch (err: any) {
      showNotification(err?.message || "Failed to update resident status.");
    }
  };

  const handleUpdateJobStatus = async (
    jobId: string,
    status: JobStatus
  ) => {
    try {
      const updated = await localKnowledgeService.updateJobStatus(jobId, status, "Conflux Operations");
      setRanaghatJobs(prev => prev.map(j => j.id === updated.id ? updated : j));
      showNotification(`Job listing updated to ${status}.`);
    } catch (err: any) {
      showNotification(err?.message || "Failed to update job status.");
    }
  };

  const handleModerateLocalContribution = async (id: string, status: LocalContribution['status']) => {
    try {
      await localKnowledgeService.updateContributionStatus(id, status);
      setLocalKnowledgeContribs(prev => prev.map(c => c.id === id ? { ...c, status } : c));
      showNotification(`Local contribution updated to ${status}.`);
    } catch (err: any) {
      showNotification(err?.message || "Failed to update contribution status.");
    }
  };

  const handleUpdateDemandRequestStatus = async (id: string, status: BusinessDemandRequest['status']) => {
    try {
      await localKnowledgeService.updateBusinessRequestStatus(id, status);
      setBusinessRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
      showNotification(`Demand request updated to ${status}.`);
    } catch (err: any) {
      showNotification(err?.message || "Failed to update request status.");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showNotification = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3500);
  };

  const handleOpenCreate = () => {
    setFormState({
      name: "",
      legalName: "",
      businessType: "LOCAL_BUSINESS",
      categoryId: "retail-trade",
      description: "",
      shortSummary: "",
      district: "nadia",
      city: "ranaghat",
      landmark: "",
      services: "",
      fullAddress: "",
      phone: "",
      whatsapp: "",
      email: "",
      websiteUrl: "",
      bookingUrl: "",
      status: "PUBLISHED",
      verificationStatus: "UNVERIFIED",
      evidenceSummary: "",
    });
    setMediaList([]);
    setSocialLinksList([]);
    setSourceLinksList([]);
    setEditingMediaId(null);
    setMediaUrl("");
    setMediaCaption("");
    setMediaAltText("");
    setMediaSourceName("");
    setMediaAttribution("");
    setFormError(null);
    setIsSaving(false);
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (biz: ConfluxBusiness) => {
    setEditingBusiness(biz);
    setFormState({
      name: biz.name,
      legalName: biz.legalName || "",
      businessType: biz.businessType,
      categoryId: biz.categoryId,
      description: biz.description,
      shortSummary: biz.shortSummary || "",
      district: biz.location.district,
      city: biz.location.city,
      landmark: biz.landmark || "",
      services: (biz.services || []).join(", "),
      fullAddress: biz.location.fullAddress,
      phone: biz.contact.phone || "",
      whatsapp: biz.contact.whatsapp || "",
      email: biz.contact.email || "",
      websiteUrl: biz.contact.websiteUrl || "",
      bookingUrl: biz.contact.bookingUrl || "",
      status: biz.status,
      verificationStatus: biz.verificationStatus,
      evidenceSummary: biz.evidenceSummary || "",
    });
    let initialMedia = biz.media && biz.media.length > 0 ? [...biz.media] : [];
    if (initialMedia.length === 0 && biz.storefrontPhotoUrl) {
      initialMedia.push({
        id: `med_sf_${biz.id || 'biz'}`,
        url: biz.storefrontPhotoUrl,
        mediaType: 'IMAGE',
        sourceUrl: biz.storefrontPhotoUrl,
        sourceName: 'Business Storefront Asset',
        attribution: 'Supplied directly by business proprietor',
        dateAdded: new Date().toISOString().split('T')[0],
        provenance: 'BUSINESS_PROVIDED',
        status: 'ACTIVE',
        caption: `${biz.name} — Storefront & Premises`,
        altText: `Storefront photo of ${biz.name}`,
        sortOrder: 1
      });
    }
    setMediaList(initialMedia);
    setSocialLinksList(biz.socialLinks ? [...biz.socialLinks] : []);
    setSourceLinksList(biz.sourceLinks ? [...biz.sourceLinks] : []);
    setEditingMediaId(null);
    setMediaUrl("");
    setMediaCaption("");
    setMediaAltText("");
    setMediaSourceName("");
    setMediaAttribution("");
    setFormError(null);
    setIsSaving(false);
  };

  const handleAddOrUpdateMedia = () => {
    const cleanUrl = ensureUrlProtocol(mediaUrl);
    if (!cleanUrl) {
      alert("Please provide a valid media URL.");
      return;
    }

    if (editingMediaId) {
      setMediaList(prev =>
        prev.map(item =>
          item.id === editingMediaId
            ? {
                ...item,
                url: cleanUrl,
                mediaType,
                caption: mediaCaption.trim() || undefined,
                altText: mediaAltText.trim() || undefined,
                sourceName: mediaSourceName.trim() || undefined,
                attribution: mediaAttribution.trim() || undefined,
                provenance: mediaProvenance,
              }
            : item
        )
      );
      setEditingMediaId(null);
    } else {
      if (mediaList.length >= 2) {
        alert("Maximum 2 media items are permitted per business profile.");
        return;
      }
      const newItem: BusinessMediaItem = {
        id: `med_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        businessId: editingBusiness?.id,
        url: cleanUrl,
        mediaType,
        caption: mediaCaption.trim() || undefined,
        altText: mediaAltText.trim() || undefined,
        sourceName: mediaSourceName.trim() || undefined,
        attribution: mediaAttribution.trim() || undefined,
        provenance: mediaProvenance,
        status: "ACTIVE",
        sortOrder: mediaList.length + 1,
        createdAt: new Date().toISOString(),
      };
      setMediaList(prev => [...prev, newItem]);
    }

    setMediaUrl("");
    setMediaCaption("");
    setMediaAltText("");
    setMediaSourceName("");
    setMediaAttribution("");
  };

  const handleEditMediaItem = (item: BusinessMediaItem) => {
    setEditingMediaId(item.id);
    setMediaUrl(item.url);
    setMediaType(item.mediaType);
    setMediaCaption(item.caption || "");
    setMediaAltText(item.altText || "");
    setMediaSourceName(item.sourceName || "");
    setMediaAttribution(item.attribution || "");
    setMediaProvenance(item.provenance);
  };

  const handleRemoveMedia = (id: string) => {
    setMediaList(prev => prev.filter(m => m.id !== id));
    if (editingMediaId === id) {
      setEditingMediaId(null);
      setMediaUrl("");
    }
  };

  const handleMoveMedia = (index: number, direction: "UP" | "DOWN") => {
    const targetIndex = direction === "UP" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= mediaList.length) return;
    const updated = [...mediaList];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    updated.forEach((m, idx) => (m.sortOrder = idx + 1));
    setMediaList(updated);
  };

  const handleToggleMediaStatus = (id: string) => {
    setMediaList(prev =>
      prev.map(m =>
        m.id === id ? { ...m, status: m.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" } : m
      )
    );
  };

  const handleAddSocialLink = () => {
    const cleanUrl = ensureUrlProtocol(socialUrl);
    if (!cleanUrl) {
      alert("Please enter a valid URL.");
      return;
    }
    const newLink: BusinessSocialLink = {
      id: `soc_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      platform: socialPlatform,
      url: cleanUrl,
      label: socialLabel.trim() || undefined,
      provenance: socialProvenance,
      isActive: true,
    };
    setSocialLinksList(prev => [...prev, newLink]);
    setSocialUrl("");
    setSocialLabel("");
  };

  const handleRemoveSocialLink = (id: string) => {
    setSocialLinksList(prev => prev.filter(s => s.id !== id));
  };

  const handleToggleSocialStatus = (id: string) => {
    setSocialLinksList(prev =>
      prev.map(s => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  };

  const handleAddSourceLink = () => {
    const cleanUrl = ensureUrlProtocol(sourceUrl);
    if (!sourcePlatform.trim() || !cleanUrl) {
      alert("Please provide both platform name and source URL.");
      return;
    }
    const newSource: BusinessSourceLink = {
      id: `src_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      platform: sourcePlatform.trim(),
      url: cleanUrl,
      notes: sourceNotes.trim() || undefined,
      provenance: sourceProvenance,
      isActive: true,
    };
    setSourceLinksList(prev => [...prev, newSource]);
    setSourcePlatform("");
    setSourceUrl("");
    setSourceNotes("");
  };

  const handleRemoveSourceLink = (id: string) => {
    setSourceLinksList(prev => prev.filter(s => s.id !== id));
  };

  const handleToggleSourceStatus = (id: string) => {
    setSourceLinksList(prev =>
      prev.map(s => (s.id === id ? { ...s, isActive: !s.isActive } : s))
    );
  };

  const [isEnrichingMedia, setIsEnrichingMedia] = useState(false);

  const handleAutoEnrichMedia = () => {
    setIsEnrichingMedia(true);
    try {
      const currentBiz: ConfluxBusiness = editingBusiness
        ? {
            ...editingBusiness,
            name: formState.name || editingBusiness.name,
            contact: {
              ...editingBusiness.contact,
              phone: formState.phone,
              whatsapp: formState.whatsapp,
              email: formState.email,
              websiteUrl: formState.websiteUrl,
              bookingUrl: formState.bookingUrl,
            },
            location: {
              ...editingBusiness.location,
              fullAddress: formState.fullAddress || editingBusiness.location.fullAddress,
              city: formState.city || editingBusiness.location.city,
              district: formState.district || editingBusiness.location.district,
            },
            media: mediaList,
            socialLinks: socialLinksList,
            sourceLinks: sourceLinksList,
          }
        : {
            id: 'new',
            confluxBusinessId: 'NEW',
            slug: 'new',
            name: formState.name || 'New Business',
            businessType: formState.businessType,
            categoryId: formState.categoryId,
            description: formState.description,
            status: formState.status,
            claimStatus: 'UNCLAIMED_PUBLIC',
            verificationStatus: formState.verificationStatus,
            verificationLevel: 'NONE',
            confidenceScore: 0,
            isClaimed: false,
            isIndexable: true,
            location: {
              id: 'new_loc',
              businessId: 'new',
              country: 'India',
              state: 'West Bengal',
              district: formState.district,
              city: formState.city,
              fullAddress: formState.fullAddress || 'Address on file',
              isPrimary: true,
            },
            contact: {
              id: 'new_cnt',
              businessId: 'new',
              phone: formState.phone,
              whatsapp: formState.whatsapp,
              email: formState.email,
              websiteUrl: formState.websiteUrl,
              bookingUrl: formState.bookingUrl,
            },
            operatingHours: [],
            capabilities: [],
            media: mediaList,
            socialLinks: socialLinksList,
            sourceLinks: sourceLinksList,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

      const enriched = enrichmentService.refreshBusinessMedia(currentBiz);
      setMediaList(enriched.media);
      if (enriched.socialLinks.length > 0) {
        setSocialLinksList(enriched.socialLinks);
      }
      if (enriched.sourceLinks.length > 0) {
        setSourceLinksList(enriched.sourceLinks);
      }
      showNotification(
        `Auto-enriched: ${enriched.media.length} media item(s) and ${enriched.sourceLinks.length} public source(s). Click "Save Changes" to apply.`
      );
    } catch (err: any) {
      alert(`Auto-enrichment failed: ${err?.message || err}`);
    } finally {
      setIsEnrichingMedia(false);
    }
  };

  const handleSaveBusiness = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
    }
    setFormError(null);

    const name = formState.name.trim();
    const city = formState.city.trim();
    const fullAddress = formState.fullAddress.trim();
    const description = formState.description.trim();

    if (!name) {
      const msg = "Business Brand Name is required.";
      setFormError(msg);
      alert(msg);
      return;
    }
    if (!city) {
      const msg = "City / Town is required.";
      setFormError(msg);
      alert(msg);
      return;
    }
    if (!fullAddress) {
      const msg = "Full Physical Address is required.";
      setFormError(msg);
      alert(msg);
      return;
    }
    if (!description) {
      const msg = "Business Description is required.";
      setFormError(msg);
      alert(msg);
      return;
    }

    const servicesArray = formState.services
      ? formState.services
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    const catObj = BUSINESS_CATEGORY_TAXONOMY.find((c) => c.id === formState.categoryId);

    setIsSaving(true);

    try {
      const firstImage = mediaList.find((m) => m.mediaType === "IMAGE" && m.status !== "INACTIVE")?.url;

      if (editingBusiness) {
        const storefrontPhotoUrl = firstImage || editingBusiness.storefrontPhotoUrl || undefined;

        const updatedBiz = await businessService.updateBusiness(editingBusiness.id, {
          name,
          legalName: formState.legalName?.trim() || undefined,
          businessType: formState.businessType,
          categoryId: formState.categoryId,
          categoryName: catObj?.name,
          description,
          shortSummary: formState.shortSummary?.trim() || undefined,
          landmark: formState.landmark?.trim() || undefined,
          services: servicesArray,
          status: formState.status,
          verificationStatus: formState.verificationStatus,
          evidenceSummary: formState.evidenceSummary?.trim() || undefined,
          storefrontPhotoUrl,
          location: {
            ...editingBusiness.location,
            district: formState.district,
            city,
            landmark: formState.landmark?.trim() || undefined,
            fullAddress,
          },
          contact: {
            ...editingBusiness.contact,
            phone: formState.phone?.trim() || undefined,
            whatsapp: formState.whatsapp?.trim() || undefined,
            email: formState.email?.trim() || undefined,
            websiteUrl: ensureUrlProtocol(formState.websiteUrl),
            bookingUrl: ensureUrlProtocol(formState.bookingUrl),
          },
          media: mediaList,
          socialLinks: socialLinksList,
          sourceLinks: sourceLinksList,
        });

        // Immediately update state in-memory so UI updates instantly
        setBusinesses((prev) =>
          prev.map((b) => (b.id === editingBusiness.id ? { ...b, ...updatedBiz } : b))
        );
        showNotification(`Updated "${name}" successfully.`);
      } else {
        const created = await businessService.createBusiness({
          name,
          legalName: formState.legalName?.trim() || undefined,
          businessType: formState.businessType,
          categoryId: formState.categoryId,
          categoryName: catObj?.name,
          description,
          shortSummary: formState.shortSummary?.trim() || undefined,
          district: formState.district,
          city,
          landmark: formState.landmark?.trim() || undefined,
          services: servicesArray,
          fullAddress,
          phone: formState.phone?.trim() || undefined,
          whatsapp: formState.whatsapp?.trim() || undefined,
          email: formState.email?.trim() || undefined,
          websiteUrl: ensureUrlProtocol(formState.websiteUrl),
          bookingUrl: ensureUrlProtocol(formState.bookingUrl),
          storefrontPhotoUrl: firstImage,
        });
        if (mediaList.length > 0 || socialLinksList.length > 0 || sourceLinksList.length > 0) {
          await businessService.updateBusiness(created.id, {
            storefrontPhotoUrl: firstImage,
            media: mediaList,
            socialLinks: socialLinksList,
            sourceLinks: sourceLinksList,
          });
        }
        if (formState.status === "PUBLISHED") {
          await businessService.setPublishStatus(created.id, "PUBLISHED");
        }
        setBusinesses((prev) => [created, ...prev]);
        showNotification(
          `Created business ${created.confluxBusinessId} (Status: ${formState.status}).`,
        );
      }

      setIsCreateModalOpen(false);
      setEditingBusiness(null);
      setFormError(null);
      await loadData();
    } catch (err: any) {
      console.error("Error saving business:", err);
      alert(`Error saving business: ${err?.message || err}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublish = async (biz: ConfluxBusiness) => {
    const nextStatus: BusinessPublishStatus =
      biz.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    await businessService.setPublishStatus(biz.id, nextStatus);
    showNotification(`Status for ${biz.name} set to ${nextStatus}.`);
    await loadData();
  };

  const handleSuspend = async (biz: ConfluxBusiness) => {
    if (
      confirm(
        `Are you sure you want to SUSPEND "${biz.name}"? It will be removed from public discovery immediately.`,
      )
    ) {
      await businessService.suspendBusiness(biz.id);
      showNotification(`"${biz.name}" suspended successfully.`);
      await loadData();
    }
  };

  const handleApproveClaim = async (biz: ConfluxBusiness) => {
    if (
      confirm(
        `Approve ownership claim for "${biz.name}"? The verified owner will gain full management privileges.`,
      )
    ) {
      await businessService.approveClaim(biz.id);
      showNotification(`Ownership claim for "${biz.name}" APPROVED.`);
      await loadData();
    }
  };

  const handleRejectClaim = async (biz: ConfluxBusiness) => {
    if (
      confirm(
        `Reject ownership claim for "${biz.name}"? The entity will revert to publicly documented unclaimed status.`,
      )
    ) {
      await businessService.rejectClaim(biz.id);
      showNotification(`Ownership claim for "${biz.name}" REJECTED.`);
      await loadData();
    }
  };

  // ── APPLICATION ACTIONS ──────────────────────────────────────────
  const handleApproveStandardApp = async (
    app: BusinessSubmissionApplication,
  ) => {
    if (
      confirm(
        `Approve "${app.businessName}" as Standard Listing? It will be published as an owner-claimed listing.`,
      )
    ) {
      await businessService.approveApplicationAsStandard(app.id);
      showNotification(
        `Application "${app.businessName}" APPROVED as Standard Listing.`,
      );
      await loadData();
    }
  };

  const handleApproveVerifiedApp = async (
    app: BusinessSubmissionApplication,
  ) => {
    const defaultRegistrar =
      app.privateEvidence?.[0]?.documentName ||
      "Official Regulatory Registry Docket";
    const registrar = prompt(
      "Enter primary statutory registrar / license identifier to ground this verification:",
      defaultRegistrar,
    );
    if (registrar) {
      await businessService.approveApplicationAsVerified(app.id, registrar);
      showNotification(
        `Application "${app.businessName}" APPROVED as CONFLUX VERIFIED.`,
      );
      await loadData();
    }
  };

  const handleRequestChangesApp = async (
    app: BusinessSubmissionApplication,
  ) => {
    const msg = prompt(
      "Enter specific change or evidence required from applicant:",
    );
    if (msg) {
      await businessService.requestApplicationChanges(app.id, msg);
      showNotification(
        `Changes requested for application "${app.businessName}".`,
      );
      await loadData();
    }
  };

  const handleMarkInsufficientEvidenceApp = async (
    app: BusinessSubmissionApplication,
  ) => {
    const notes = prompt(
      "Enter notes detailing insufficient evidence or discrepancies for this application:",
      app.adminNotes ||
        "Public sources and submitted data are insufficient for statutory verification.",
    );
    if (notes) {
      await businessService.markApplicationInsufficientEvidence(app.id, notes);
      showNotification(
        `Application "${app.businessName}" marked as INSUFFICIENT EVIDENCE.`,
      );
      await loadData();
    }
  };

  const handleUpdateCommercialPlanApp = async (
    app: BusinessSubmissionApplication,
  ) => {
    const plan = prompt(
      "Enter Conflux Plan (FREE, STARTER, GROWTH, ENTERPRISE):",
      app.confluxPlan || "FREE",
    ) as any;
    const payment = prompt(
      "Enter Payment Status (UNPAID, PAID, WAIVED, NOT_APPLICABLE):",
      app.paymentStatus || "NOT_APPLICABLE",
    ) as any;
    if (plan && payment) {
      await businessService.updateApplicationCommercialPlan(
        app.id,
        plan,
        payment,
      );
      showNotification(
        `Commercial plan for "${app.businessName}" updated to ${plan} (${payment}). Note: Verification status remains independent.`,
      );
      await loadData();
    }
  };

  const handleRejectApp = async (app: BusinessSubmissionApplication) => {
    const reason = prompt("Enter rejection reason:");
    if (reason) {
      await businessService.rejectApplication(app.id, reason);
      showNotification(`Application "${app.businessName}" REJECTED.`);
      await loadData();
    }
  };

  const handleDeleteApp = async (app: BusinessSubmissionApplication) => {
    if (
      confirm(
        `PERMANENTLY DELETE: Are you sure you want to delete application "${app.businessName}" (${app.id})? This action cannot be undone.`,
      )
    ) {
      await businessService.deleteApplication(app.id);
      showNotification(
        `Application "${app.businessName}" deleted permanently.`,
      );
      await loadData();
    }
  };

  // ── CONTRIBUTION MODERATION ACTIONS ──────────────────────────────
  const handleApproveContribution = async (contribId: string) => {
    await contributionService.moderateContribution(contribId, "APPROVED");
    showNotification(
      "Contribution APPROVED and published to business profile.",
    );
    await loadData();
  };

  const handleRejectContribution = async (contribId: string) => {
    const notes =
      prompt("Enter rejection reason for this contribution:") ||
      "Moderated out";
    await contributionService.moderateContribution(
      contribId,
      "REJECTED",
      notes,
    );
    showNotification("Contribution REJECTED.");
    await loadData();
  };

  const handleOpenVerifyModal = (biz: ConfluxBusiness) => {
    setVerifyingBusiness(biz);
    setVerifyClaimStatement(
      `${biz.name} is an active registered enterprise operating in ${biz.location.city}, ${biz.location.district}, West Bengal.`,
    );
  };

  const handleExecuteVerification = async () => {
    if (!verifyingBusiness || !verifyClaimStatement.trim()) return;
    setIsVerifying(true);

    try {
      const updated = await businessService.verifyBusinessClaim(
        verifyingBusiness.id,
        verifyClaimStatement.trim(),
      );
      showNotification(
        `Verification evaluated. Status: ${updated.verificationStatus} (${updated.confidenceScore}% confidence)`,
      );
      setVerifyingBusiness(null);
      await loadData();
    } catch (err: any) {
      alert(`Verification error: ${err.message}`);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDelete = async (biz: ConfluxBusiness) => {
    if (
      confirm(
        `CONFIRM DELETION: Are you sure you want to permanently remove "${biz.name}" (${biz.confluxBusinessId}) from the Business Graph?`,
      )
    ) {
      await businessService.deleteBusiness(biz.id);
      showNotification(`Removed "${biz.name}" from Business Graph.`);
      await loadData();
    }
  };

  const filtered = businesses.filter((biz) => {
    if (
      selectedDistrict !== "all" &&
      biz.location.district.toLowerCase() !== selectedDistrict.toLowerCase()
    ) {
      return false;
    }
    if (selectedStatus !== "all" && biz.status !== selectedStatus) {
      return false;
    }
    if (
      selectedVerStatus !== "all" &&
      biz.verificationStatus !== selectedVerStatus
    ) {
      return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        biz.name.toLowerCase().includes(q) ||
        biz.confluxBusinessId.toLowerCase().includes(q) ||
        biz.location.city.toLowerCase().includes(q) ||
        biz.categoryId.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredApps = applications.filter((app) => {
    if (selectedAppStatus !== "all" && app.status !== selectedAppStatus) {
      return false;
    }
    return true;
  });

  const filteredContribs = contributions.filter((c) => {
    if (
      selectedContribStatus !== "all" &&
      c.moderationStatus !== selectedContribStatus
    ) {
      return false;
    }
    return true;
  });

  const pendingClaims = businesses.filter(
    (b) => b.claimStatus === "CLAIM_PENDING",
  );
  const pendingApps = applications.filter(
    (a) => a.status === "SUBMITTED" || a.status === "UNDER_REVIEW",
  );
  const pendingContribs = contributions.filter(
    (c) => c.moderationStatus === "PENDING_MODERATION",
  );
  const pendingVerificationRequests = verificationRequests.filter(
    (r) => r.status === "PENDING_REVIEW",
  );
  const pendingRanaghatJobs = ranaghatJobs.filter(
    (j) => j.status === "PENDING",
  );
  const pendingPaidVerifications = verificationOrders.filter(
    (o) => o.verificationStatus === "UNDER_REVIEW" || o.verificationStatus === "PAID"
  );
  const publishedBusinesses = businesses.filter(
    (business) => business.status === "PUBLISHED",
  ).length;
  const verifiedBusinesses = businesses.filter(
    (business) => business.verificationStatus === "SUPPORTED",
  ).length;
  const attentionCount =
    pendingPaidVerifications.length + pendingApps.length + pendingClaims.length + pendingContribs.length + pendingVerificationRequests.length + pendingRanaghatJobs.length;

  return (
    <AdminShell>
      <div className="text-slate-900 pb-20 pt-5 sm:pt-8">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Private Admin Header Bar */}
        <div className="relative overflow-hidden flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6 p-6 sm:p-8 rounded-3xl bg-white text-slate-950 border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 55% 80% at 95% 0%, rgba(29,78,216,0.07), transparent 70%), linear-gradient(to right, rgba(15,23,42,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.025) 1px, transparent 1px)",
              backgroundSize: "100% 100%, 48px 48px, 48px 48px",
            }}
          />
          <div className="relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-200/90 text-[11px] font-medium text-slate-600 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Private Operations Workspace</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-[-0.03em]">
              Business Operations
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
              Review intake, ownership claims, community signals, and verified entities from one calm workspace.
            </p>
          </div>

          <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <Link
              to="/list-business"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex justify-center items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs border border-slate-300 transition-colors"
            >
              <ExternalLink size={14} /> Public Form
            </Link>
            <button
              onClick={handleOpenCreate}
              className="inline-flex justify-center items-center gap-2 px-5 py-2.5 rounded-full bg-slate-950 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition-colors cursor-pointer"
            >
              <Plus size={15} /> Add Business
            </button>
          </div>
        </div>

        {/* Operational overview */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" aria-label="Operational overview">
          {[
            { label: "Total entities", value: businesses.length, detail: `${publishedBusinesses} published`, icon: Building2, tone: "text-blue-700 bg-blue-50 border-blue-100" },
            { label: "Verified entities", value: verifiedBusinesses, detail: `${businesses.length - verifiedBusinesses} need review`, icon: ShieldCheck, tone: "text-emerald-700 bg-emerald-50 border-emerald-100" },
            { label: "Needs attention", value: attentionCount, detail: `${pendingApps.length} apps · ${pendingVerificationRequests.length} citizens`, icon: AlertCircle, tone: "text-amber-700 bg-amber-50 border-amber-100" },
            { label: "Contributions", value: contributions.length, detail: `${pendingContribs.length} awaiting moderation`, icon: MessageCircle, tone: "text-indigo-700 bg-indigo-50 border-indigo-100" },
          ].map(({ label, value, detail, icon: Icon, tone }) => (
            <div key={label} className="min-w-0 rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-500">{label}</span>
                <span className={`rounded-xl p-2 border ${tone}`}><Icon size={15} /></span>
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-slate-950 tabular-nums">{isLoading ? "—" : value}</div>
              <div className="mt-1 text-[11px] sm:text-xs text-slate-500 truncate">{detail}</div>
            </div>
          ))}
        </section>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/70 w-full overflow-x-auto overscroll-x-contain">
          <button
            onClick={() => setActiveTab("ENTITIES")}
            className={`inline-flex shrink-0 items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "ENTITIES"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <Building2 size={14} /> Entities ({businesses.length})
          </button>

          <button
            onClick={() => setActiveTab("VERIFICATION_QUEUE")}
            className={`inline-flex shrink-0 items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "VERIFICATION_QUEUE"
                ? "bg-white text-emerald-900 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <ShieldCheck size={14} className="text-emerald-600" />
            <span>Verification Queue</span>
            {pendingPaidVerifications.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold tabular-nums">
                {pendingPaidVerifications.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("APPLICATIONS")}
            className={`inline-flex shrink-0 items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "APPLICATIONS"
                ? "bg-white text-blue-900 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <FileText size={14} /> Applications ({pendingApps.length})
          </button>

          <button
            onClick={() => setActiveTab("CLAIMS")}
            className={`inline-flex shrink-0 items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "CLAIMS"
                ? "bg-white text-amber-900 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <UserCheck size={14} /> Owner Claims ({pendingClaims.length})
          </button>

          <button
            onClick={() => setActiveTab("CONTRIBUTIONS")}
            className={`inline-flex shrink-0 items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "CONTRIBUTIONS"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <MessageCircle size={14} /> Contributions ({pendingContribs.length})
          </button>

          <button
            onClick={() => setActiveTab("RANAGHAT_HUB")}
            className={`inline-flex shrink-0 items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "RANAGHAT_HUB"
                ? "bg-white text-indigo-900 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <MapPin size={14} /> Ranaghat Hub ({pendingVerificationRequests.length + pendingRanaghatJobs.length})
          </button>

          <button
            onClick={() => setActiveTab("MEASUREMENT")}
            className={`inline-flex shrink-0 items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "MEASUREMENT"
                ? "bg-white text-blue-700 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <BarChart3 size={14} /> Metrics
          </button>

          <button
            onClick={() => setActiveTab("EMAIL_LOGS")}
            className={`inline-flex shrink-0 items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "EMAIL_LOGS"
                ? "bg-white text-indigo-900 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            <Mail size={14} className="text-indigo-600" />
            <span>Email Logs</span>
            <span className="px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold tabular-nums">
              {emailLogs.length}
            </span>
          </button>
        </div>

        {/* Status Notification Banner */}
        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-bold flex items-center gap-2"
          >
            <CheckCircle2 size={18} className="text-emerald-600" />
            {statusMessage}
          </motion.div>
        )}

        {/* ── TAB 1: ENTITIES MANAGEMENT ─────────────────────────── */}
        {activeTab === "ENTITIES" && (
          <div className="space-y-6">
            {/* Filters & Search Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, ID, city..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200/90 text-xs sm:text-sm focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 font-medium"
                />
              </div>

              <div>
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200/90 text-xs sm:text-sm font-medium focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 cursor-pointer"
                >
                  <option value="all">
                    All Districts ({WEST_BENGAL_DISTRICTS.length})
                  </option>
                  {WEST_BENGAL_DISTRICTS.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200/90 text-xs sm:text-sm font-medium focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 cursor-pointer"
                >
                  <option value="all">All Publishing Statuses</option>
                  <option value="PUBLISHED">Published Only</option>
                  <option value="DRAFT">Draft Only</option>
                  <option value="SUSPENDED">Suspended Only</option>
                </select>
              </div>

              <div>
                <select
                  value={selectedVerStatus}
                  onChange={(e) => setSelectedVerStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200/90 text-xs sm:text-sm font-medium focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 cursor-pointer"
                >
                  <option value="all">All Verification Statuses</option>
                  <option value="SUPPORTED">Verified (Supported)</option>
                  <option value="PARTIALLY_SUPPORTED">
                    Partially Supported
                  </option>
                  <option value="UNVERIFIED">Unverified</option>
                </select>
              </div>
            </div>

            {/* Business Graph Table */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-base sm:text-lg font-bold tracking-[-0.02em] text-slate-950">
                  Businesses in Graph ({filtered.length})
                </h2>
                <button
                  onClick={loadData}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:text-slate-950 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <RefreshCw size={13} /> Refresh
                </button>
              </div>

              {isLoading ? (
                <div className="p-16 text-center text-slate-400">
                  Loading Business Graph nodes...
                </div>
              ) : filtered.length === 0 ? (
                <div className="p-16 text-center text-slate-500 space-y-2">
                  <div className="font-bold text-slate-800 text-sm">
                    No businesses listed in production graph yet.
                  </div>
                  <p className="text-xs text-slate-400">
                    Add legitimate businesses manually or approve incoming
                    applications.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50 text-slate-500 font-mono text-[11px] uppercase border-b border-slate-100">
                      <tr>
                        <th className="py-4 px-6">ID &amp; Name</th>
                        <th className="py-4 px-4">Location</th>
                        <th className="py-4 px-4">Verification</th>
                        <th className="py-4 px-4">Publish Status</th>
                        <th className="py-4 px-4">Claim Status</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {filtered.map((biz) => {
                        const isVerified =
                          biz.verificationStatus === "SUPPORTED";
                        const isPublished = biz.status === "PUBLISHED";
                        const isSuspended = biz.status === "SUSPENDED";
                        const profilePath = `/business/india/west-bengal/${biz.location.district}/${biz.location.city}/${biz.slug}`;

                        return (
                          <tr
                            key={biz.id}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="py-4 px-6 space-y-1">
                              <div className="font-mono text-xs font-bold text-blue-700">
                                {biz.confluxBusinessId}
                              </div>
                              <div className="font-bold text-slate-900 text-sm">
                                {biz.name}
                              </div>
                              <div className="text-[11px] text-slate-500 capitalize">
                                {biz.categoryName || biz.categoryId}
                              </div>
                            </td>

                            <td className="py-4 px-4 space-y-0.5">
                              <div className="capitalize font-bold text-slate-800">
                                {biz.location.city}
                              </div>
                              <div className="text-[11px] text-slate-500 capitalize">
                                {biz.location.district}
                              </div>
                            </td>

                            <td className="py-4 px-4">
                              <div className="space-y-1">
                                {isVerified ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold font-mono">
                                    <ShieldCheck size={12} />{" "}
                                    {biz.confidenceScore}% VERIFIED
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold font-mono">
                                    {biz.verificationStatus}
                                  </span>
                                )}
                                <div>
                                  <button
                                    onClick={() => handleOpenVerifyModal(biz)}
                                    className="text-[11px] font-bold text-blue-600 hover:text-blue-800 underline cursor-pointer"
                                  >
                                    Run Verification
                                  </button>
                                </div>
                              </div>
                            </td>

                            <td className="py-4 px-4 space-y-1.5">
                              <div>
                                <button
                                  onClick={() => handleTogglePublish(biz)}
                                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                                    isPublished
                                      ? "bg-emerald-600 text-white shadow-sm"
                                      : isSuspended
                                        ? "bg-rose-100 text-rose-800"
                                        : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                                  }`}
                                >
                                  {biz.status}
                                </button>
                              </div>
                              {isPublished && (
                                <button
                                  onClick={() => handleSuspend(biz)}
                                  className="text-[10px] text-rose-600 hover:text-rose-800 font-bold block cursor-pointer"
                                >
                                  Suspend Listing
                                </button>
                              )}
                            </td>

                            <td className="py-4 px-4">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold font-mono ${
                                  biz.claimStatus === "VERIFIED_OWNER"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : biz.claimStatus === "CLAIM_PENDING"
                                      ? "bg-amber-50 text-amber-800 border border-amber-200 animate-pulse"
                                      : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {biz.claimStatus || "UNCLAIMED_PUBLIC"}
                              </span>
                            </td>

                            <td className="py-4 px-6 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  onClick={() => setActivityBiz(biz)}
                                  className="p-2 rounded-xl text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors cursor-pointer"
                                  title="Customer Activity, Leads & Plan Entitlements"
                                >
                                  <BarChart3 size={16} />
                                </button>

                                <Link
                                  to={profilePath}
                                  target="_blank"
                                  className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                                  title="View Public Profile"
                                >
                                  <ExternalLink size={16} />
                                </Link>

                                <button
                                  onClick={() => setInspectingSeoBiz(biz)}
                                  className="p-2 rounded-xl text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 transition-colors cursor-pointer"
                                  title="Inspect SEO & GEO Optimization"
                                >
                                  <Sparkles size={16} />
                                </button>

                                <button
                                  onClick={() => handleOpenEdit(biz)}
                                  className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                                  title="Edit Business"
                                >
                                  <Edit3 size={16} />
                                </button>

                                <button
                                  onClick={() => handleDelete(biz)}
                                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                  title="Delete Business"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB: CONFLUX VERIFIED REVIEW QUEUE (PAID APPLICATIONS) ──── */}
        {activeTab === "VERIFICATION_QUEUE" && (
          <div className="space-y-6">
            <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
              
              {/* Header & Subtitle */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold font-mono">
                      <ShieldCheck size={14} className="text-emerald-600" />
                      ₹499 Paid Verification Review
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      Launch Fee Model
                    </span>
                  </div>
                  <h3 className="text-xl font-bold tracking-[-0.02em] text-slate-900 tracking-tight">
                    Conflux Verified Review Queue ({verificationOrders.length})
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-3xl">
                    Payment covers the independent manual evaluation. Inspect submitted statutory credentials against official state, municipal, GSTIN, or trade registries before issuing the 1-year verified badge.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={loadData}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                  >
                    <RefreshCw size={13} /> Refresh Queue
                  </button>
                </div>
              </div>

              {/* Status Filters & Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {[
                    { id: 'ALL', label: 'All Orders', count: verificationOrders.length },
                    {
                      id: 'NEEDS_REVIEW',
                      label: 'Needs Review',
                      count: verificationOrders.filter(o => o.verificationStatus === 'UNDER_REVIEW' || o.verificationStatus === 'PAID').length
                    },
                    {
                      id: 'MORE_EVIDENCE',
                      label: 'More Evidence Needed',
                      count: verificationOrders.filter(o => o.verificationStatus === 'MORE_EVIDENCE_REQUIRED').length
                    },
                    {
                      id: 'VERIFIED',
                      label: 'Approved (1-Year)',
                      count: verificationOrders.filter(o => o.verificationStatus === 'VERIFIED').length
                    },
                    {
                      id: 'REJECTED',
                      label: 'Rejected',
                      count: verificationOrders.filter(o => o.verificationStatus === 'REJECTED').length
                    }
                  ].map((filterItem) => (
                    <button
                      key={filterItem.id}
                      onClick={() => setSelectedVerificationFilter(filterItem.id as any)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                        selectedVerificationFilter === filterItem.id
                          ? 'bg-blue-700 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      <span>{filterItem.label}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                        selectedVerificationFilter === filterItem.id
                          ? 'bg-blue-800 text-blue-100'
                          : 'bg-slate-200 text-slate-700'
                      }`}>
                        {filterItem.count}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[220px]">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by business, applicant, ID..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              {/* Orders List */}
              {isLoading ? (
                <div className="p-16 text-center text-slate-400 font-mono text-xs">
                  Loading verification review queue...
                </div>
              ) : verificationOrders.length === 0 ? (
                <div className="p-12 text-center bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 mx-auto flex items-center justify-center">
                    <ShieldCheck size={24} />
                  </div>
                  <h4 className="text-base font-bold text-slate-900">
                    No Verification Orders in Queue
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                    Businesses applying for paid Conflux Verified (₹499) will appear here for statutory evaluation and manual approval.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {verificationOrders
                    .filter(o => {
                      if (selectedVerificationFilter === 'NEEDS_REVIEW') {
                        return o.verificationStatus === 'UNDER_REVIEW' || o.verificationStatus === 'PAID';
                      }
                      if (selectedVerificationFilter === 'MORE_EVIDENCE') {
                        return o.verificationStatus === 'MORE_EVIDENCE_REQUIRED';
                      }
                      if (selectedVerificationFilter === 'VERIFIED') {
                        return o.verificationStatus === 'VERIFIED';
                      }
                      if (selectedVerificationFilter === 'REJECTED') {
                        return o.verificationStatus === 'REJECTED';
                      }
                      return true;
                    })
                    .filter(o => {
                      if (!searchQuery.trim()) return true;
                      const q = searchQuery.toLowerCase();
                      return (
                        o.businessName.toLowerCase().includes(q) ||
                        o.customerName.toLowerCase().includes(q) ||
                        o.orderId.toLowerCase().includes(q) ||
                        o.customerEmail.toLowerCase().includes(q) ||
                        o.customerPhone.includes(q)
                      );
                    })
                    .map((order) => {
                      const isOrderProcessing = isProcessingOrder[order.orderId] || false;
                      const isPaid = order.paymentStatus === 'PAID';
                      const isApproved = order.verificationStatus === 'VERIFIED';
                      const isRejected = order.verificationStatus === 'REJECTED';
                      const isMoreEvidence = order.verificationStatus === 'MORE_EVIDENCE_REQUIRED';

                      return (
                        <div
                          key={order.orderId}
                          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5 hover:border-slate-300 transition-all"
                        >
                          {/* Top Row: Business Name, Order ID, Badges */}
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <Link
                                  to={`/business/${order.businessSlug}`}
                                  target="_blank"
                                  className="text-base sm:text-lg font-bold text-slate-950 hover:text-blue-700 transition-colors inline-flex items-center gap-1.5"
                                >
                                  <span>{order.businessName}</span>
                                  <ExternalLink size={13} className="text-slate-400" />
                                </Link>
                                <span className="font-mono text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">
                                  {order.orderId}
                                </span>
                              </div>
                              <div className="text-xs text-slate-500">
                                Applicant: <strong>{order.customerName}</strong> &bull; Submitted: {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                              {/* Payment Badge */}
                              {isPaid ? (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold font-mono">
                                  <CheckCircle2 size={13} className="text-emerald-600" />
                                  ₹499 PAID
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold font-mono">
                                  <Clock size={13} />
                                  PAYMENT PENDING
                                </span>
                              )}

                              {/* Verification Status Badge */}
                              <span
                                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold font-mono ${
                                  isApproved
                                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                    : isRejected
                                    ? 'bg-rose-100 text-rose-900 border border-rose-200'
                                    : isMoreEvidence
                                    ? 'bg-amber-100 text-amber-900 border border-amber-200'
                                    : 'bg-blue-100 text-blue-900 border border-blue-200'
                                }`}
                              >
                                {isApproved && <ShieldCheck size={13} className="text-emerald-700" />}
                                {order.verificationStatus.replace(/_/g, ' ')}
                              </span>
                            </div>
                          </div>

                          {/* Contact & Gateway Reference Details */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                            <div>
                              <span className="text-slate-400 block text-[10px] font-mono uppercase">Notification Email</span>
                              <a href={`mailto:${order.customerEmail}`} className="font-bold text-blue-700 hover:underline">
                                {order.customerEmail}
                              </a>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px] font-mono uppercase">Contact Phone / Mobile</span>
                              <a href={`tel:${order.customerPhone}`} className="font-bold text-slate-800 hover:text-blue-700">
                                {order.customerPhone}
                              </a>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px] font-mono uppercase">Payment Gateway Reference</span>
                              <span className="font-mono font-bold text-slate-700 truncate block">
                                {order.paymentReference || 'Direct / Sandbox Ref'}
                              </span>
                            </div>
                          </div>

                          {/* Submitted Evidence Details */}
                          {order.evidence ? (
                            <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 space-y-3 text-xs">
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <span className="font-bold text-slate-900 uppercase tracking-wider font-mono text-[11px] flex items-center gap-1.5">
                                  <FileText size={14} className="text-blue-600" />
                                  Submitted Statutory Documentation &amp; Storefront Details
                                </span>
                                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-mono text-[10px] font-bold">
                                  Doc Type: {order.evidence.statutoryDocType?.replace(/_/g, ' ')}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                                <div className="space-y-1">
                                  <span className="text-slate-400 block text-[10px] uppercase font-mono">Declared Legal Name</span>
                                  <div className="font-bold text-slate-900">{order.evidence.legalName || order.businessName}</div>
                                  <span className="text-slate-400 block text-[10px] uppercase font-mono pt-1">Physical Address</span>
                                  <div className="text-slate-700">{order.evidence.fullAddress}</div>
                                  <div className="text-slate-500 font-medium">{order.evidence.city}, {order.evidence.district}</div>
                                </div>

                                <div className="space-y-1 sm:pl-3">
                                  <span className="text-slate-400 block text-[10px] uppercase font-mono">Registration / License Number</span>
                                  <div className="font-mono font-bold text-blue-800 bg-blue-50 px-2 py-1 rounded border border-blue-100 inline-block">
                                    {order.evidence.statutoryDocNumber}
                                  </div>
                                  {order.evidence.whatsapp && (
                                    <div className="pt-1">
                                      <span className="text-slate-400 block text-[10px] uppercase font-mono">WhatsApp Channel</span>
                                      <span className="font-medium text-emerald-800">{order.evidence.whatsapp}</span>
                                    </div>
                                  )}
                                </div>

                                <div className="space-y-1.5 sm:pl-3">
                                  <span className="text-slate-400 block text-[10px] uppercase font-mono">Evidence Links &amp; References</span>
                                  <div className="space-y-1">
                                    {order.evidence.evidenceDocUrl && (
                                      <a
                                        href={order.evidence.evidenceDocUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-700 hover:underline font-bold inline-flex items-center gap-1 block"
                                      >
                                        <ExternalLink size={11} /> Document Docket &rarr;
                                      </a>
                                    )}
                                    {order.evidence.storefrontPhotoUrl && (
                                      <a
                                        href={order.evidence.storefrontPhotoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-700 hover:underline font-bold inline-flex items-center gap-1 block"
                                      >
                                        <ExternalLink size={11} /> Storefront Photo &rarr;
                                      </a>
                                    )}
                                    {order.evidence.googleMapsUrl && (
                                      <a
                                        href={order.evidence.googleMapsUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-700 hover:underline font-bold inline-flex items-center gap-1 block"
                                      >
                                        <ExternalLink size={11} /> Google Maps Profile &rarr;
                                      </a>
                                    )}
                                    {order.evidence.websiteUrl && (
                                      <a
                                        href={order.evidence.websiteUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-700 hover:underline font-bold inline-flex items-center gap-1 block"
                                      >
                                        <ExternalLink size={11} /> Official Website &rarr;
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {order.evidence.applicantNotes && (
                                <div className="pt-2 border-t border-slate-200/60 text-slate-600 italic">
                                  <strong>Applicant Note:</strong> &ldquo;{order.evidence.applicantNotes}&rdquo;
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                              <AlertCircle size={15} className="text-amber-700 shrink-0" />
                              <span>Applicant has paid ₹499 fee and is currently filling the post-payment evidence onboarding form.</span>
                            </div>
                          )}

                          {/* Admin Review & Decision Controls */}
                          {!isApproved && !isRejected && (
                            <div className="p-4 rounded-xl bg-slate-100/70 border border-slate-200 space-y-3">
                              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono block">
                                Verification Officer Evaluation
                              </span>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                <div>
                                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                                    Primary Statutory Registrar Name
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Ranaghat Municipality / Trade License Register"
                                    value={registrarInput[order.orderId] ?? (order.evidence?.statutoryDocType?.replace(/_/g, ' ') || 'Trade License & Municipal Registry')}
                                    onChange={e => setRegistrarInput(prev => ({ ...prev, [order.orderId]: e.target.value }))}
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 font-medium outline-none focus:ring-2 focus:ring-blue-600/20"
                                  />
                                </div>

                                <div>
                                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                                    Evaluation Notes / Reason for Applicant
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="e.g. Validated against municipal trade licensing master roll. Active standing."
                                    value={reviewNotesInput[order.orderId] ?? ''}
                                    onChange={e => setReviewNotesInput(prev => ({ ...prev, [order.orderId]: e.target.value }))}
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 font-medium outline-none focus:ring-2 focus:ring-blue-600/20"
                                  />
                                </div>
                              </div>

                              {/* Live Derived Evidence Semantics Preview */}
                              {(() => {
                                const preview = evaluateVerificationEvidence(order.evidence, registrarInput[order.orderId]);
                                return (
                                  <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
                                    <div className="flex items-center justify-between">
                                      <span className="text-slate-500 font-medium">Evaluated Claim:</span>
                                      <span className="font-bold text-blue-800">{preview.evaluatedClaim}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span className="text-slate-500 font-medium">Verification Level:</span>
                                      <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${preview.verificationLevel === 'STATUTORY_VERIFIED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                        {preview.verificationLevel}
                                      </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span className="text-slate-500 font-medium">Derived Confidence:</span>
                                      <span className="font-mono font-bold text-slate-900">{preview.confidenceScore}% (Derived from evidence)</span>
                                    </div>
                                    <div className="flex items-center justify-between pt-0.5 text-[11px] text-slate-500">
                                      <span>Public Masked Docket:</span>
                                      <span className="font-mono font-bold text-slate-700">{preview.maskedDocumentNumber}</span>
                                    </div>
                                  </div>
                                );
                              })()}

                              <div className="pt-2 flex flex-wrap items-center gap-3">
                                <button
                                  type="button"
                                  disabled={isOrderProcessing}
                                  onClick={() => handleApproveVerificationOrder(order)}
                                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                >
                                  <ShieldCheck size={15} />
                                  <span>{isOrderProcessing ? 'Approving...' : 'Approve Conflux Verified (1-Year)'}</span>
                                </button>

                                <button
                                  type="button"
                                  disabled={isOrderProcessing}
                                  onClick={() => handleRequestMoreEvidenceOrder(order)}
                                  className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                >
                                  <HelpCircle size={15} />
                                  <span>Request More Evidence</span>
                                </button>

                                <button
                                  type="button"
                                  disabled={isOrderProcessing}
                                  onClick={() => handleRejectVerificationOrder(order)}
                                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                >
                                  <XCircle size={15} />
                                  <span>Reject Application</span>
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Historical Evaluation Record if Approved / Rejected */}
                          {(isApproved || isRejected || isMoreEvidence) && (
                            <div className={`p-4 rounded-xl text-xs space-y-1 ${
                              isApproved ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' :
                              isRejected ? 'bg-rose-50 border border-rose-200 text-rose-900' :
                              'bg-amber-50 border border-amber-200 text-amber-900'
                            }`}>
                              <div className="font-bold flex items-center gap-1.5 font-mono text-[11px] uppercase">
                                {isApproved && <CheckCircle2 size={14} className="text-emerald-700" />}
                                {isRejected && <XCircle size={14} className="text-rose-700" />}
                                {isMoreEvidence && <AlertCircle size={14} className="text-amber-700" />}
                                <span>Evaluation Docket: {order.verificationStatus.replace(/_/g, ' ')}</span>
                              </div>
                              <p className="leading-relaxed">
                                {order.reviewNotes || order.evidenceRequestedNotes || 'Evaluated by Conflux Operations.'}
                              </p>
                              <div className="flex items-center gap-4 text-[10px] text-slate-500 font-mono pt-1">
                                <span>Evaluator: {order.reviewedBy || 'Conflux Admin'}</span>
                                {order.expiresAt && (
                                  <span>&bull; Validity Expires: {new Date(order.expiresAt).toLocaleDateString()}</span>
                                )}
                              </div>
                            </div>
                          )}

                        </div>
                      );
                    })}
                </div>
              )}

            </div>
          </div>
        )}

        {/* ── TAB 2: BUSINESS APPLICATIONS QUEUE ──────────────────── */}
        {activeTab === "APPLICATIONS" && (
          <div className="space-y-6">
            <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-slate-900">
                    Business Submission Intake Queue ({applications.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Review submitted business details, evaluate private
                    statutory documents, and approve or request changes.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={selectedAppStatus}
                    onChange={(e) => setSelectedAppStatus(e.target.value)}
                    className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none"
                  >
                    <option value="all">All Application Statuses</option>
                    <option value="SUBMITTED">
                      Submitted (Pending Review)
                    </option>
                    <option value="APPROVED">Approved (Standard)</option>
                    <option value="VERIFIED">
                      Verified (Conflux Verified)
                    </option>
                    <option value="CHANGES_REQUESTED">Changes Requested</option>
                    <option value="REJECTED">Rejected</option>
                  </select>

                  <button
                    onClick={loadData}
                    className="text-xs font-bold text-slate-500 hover:text-blue-600 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw size={14} /> Refresh
                  </button>
                </div>
              </div>

              {filteredApps.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-xs">
                  No applications found matching the selected filter.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredApps.map((app) => (
                    <div
                      key={app.id}
                      className="py-6 flex flex-col lg:flex-row lg:items-start justify-between gap-6 border-b border-slate-100 last:border-0"
                    >
                      <div className="space-y-3 max-w-3xl flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200">
                            {app.id}
                          </span>
                          <span className="font-bold text-slate-900 text-base">
                            {app.businessName}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                              app.submissionType === "CONFLUX_VERIFIED"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {app.submissionType === "CONFLUX_VERIFIED"
                              ? "CONFLUX VERIFIED"
                              : "STANDARD LISTING"}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-bold font-mono">
                            {app.status}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold font-mono ${
                              app.evidenceStatus === "EVIDENCE_VERIFIED"
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : app.evidenceStatus === "INSUFFICIENT_EVIDENCE"
                                  ? "bg-rose-50 text-rose-800 border border-rose-200"
                                  : app.evidenceStatus === "CONFLICT_DETECTED"
                                    ? "bg-purple-50 text-purple-800 border border-purple-200"
                                    : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            EVIDENCE: {app.evidenceStatus || "PENDING_REVIEW"}
                          </span>
                        </div>

                        {/* Location, Description & Representative */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50/80 p-3.5 rounded-2xl border border-slate-200">
                          <div>
                            <span className="font-bold text-slate-700">
                              Location:
                            </span>{" "}
                            {app.fullAddress}, {app.city}, {app.district}
                          </div>
                          <div>
                            <span className="font-bold text-slate-700">
                              Representative:
                            </span>{" "}
                            {app.ownerName} ({app.ownerRole})
                          </div>
                          <div>
                            <span className="font-bold text-slate-700">
                              Contact Phone:
                            </span>{" "}
                            {app.phone}{" "}
                            {app.whatsapp ? `• WA: ${app.whatsapp}` : ""}
                          </div>
                          <div>
                            <span className="font-bold text-slate-700">
                              Website:
                            </span>{" "}
                            {app.websiteUrl ? (
                              <a
                                href={app.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                              >
                                {app.websiteUrl}
                              </a>
                            ) : (
                              <span className="text-slate-400 italic">
                                No website provided
                              </span>
                            )}
                          </div>
                          {app.description && (
                            <div className="col-span-1 sm:col-span-2 pt-1 border-t border-slate-200/60">
                              <span className="font-bold text-slate-700">
                                Description:
                              </span>{" "}
                              {app.description}
                            </div>
                          )}
                        </div>

                        {/* Submitted Online Sources */}
                        {app.onlineSources &&
                          Object.values(app.onlineSources).some(Boolean) && (
                            <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 text-xs space-y-1.5">
                              <span className="font-bold text-blue-900 uppercase tracking-wider text-[10px] font-mono block">
                                Submitted Online Sources (For Attributable
                                Evidence Discovery):
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {app.onlineSources.googleBusinessUrl && (
                                  <a
                                    href={app.onlineSources.googleBusinessUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-blue-600 text-[11px] font-medium"
                                  >
                                    <Globe size={12} /> Google Maps / GBP{" "}
                                    <ExternalLink size={10} />
                                  </a>
                                )}
                                {app.onlineSources.facebookUrl && (
                                  <a
                                    href={app.onlineSources.facebookUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-blue-600 text-[11px] font-medium"
                                  >
                                    Facebook <ExternalLink size={10} />
                                  </a>
                                )}
                                {app.onlineSources.instagramUrl && (
                                  <a
                                    href={app.onlineSources.instagramUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-blue-600 text-[11px] font-medium"
                                  >
                                    Instagram <ExternalLink size={10} />
                                  </a>
                                )}
                                {app.onlineSources.justdialUrl && (
                                  <a
                                    href={app.onlineSources.justdialUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-blue-600 text-[11px] font-medium"
                                  >
                                    Justdial / IndiaMART{" "}
                                    <ExternalLink size={10} />
                                  </a>
                                )}
                                {app.onlineSources.otherUrl && (
                                  <a
                                    href={app.onlineSources.otherUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-blue-600 text-[11px] font-medium"
                                  >
                                    Other Source <ExternalLink size={10} />
                                  </a>
                                )}
                              </div>
                            </div>
                          )}

                        {/* Service Interest Requests */}
                        {app.serviceInterestRequests &&
                          Object.values(app.serviceInterestRequests).some(
                            Boolean,
                          ) && (
                            <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/80 text-xs space-y-1">
                              <span className="font-bold text-amber-900 uppercase tracking-wider text-[10px] font-mono block">
                                Service Interest / Assistance Requests
                                (Non-Verification Metadata):
                              </span>
                              <div className="flex flex-wrap gap-1.5 text-[11px] text-amber-800">
                                {app.serviceInterestRequests.needWebsite && (
                                  <span className="px-2 py-0.5 rounded bg-white border border-amber-200">
                                    &bull; Website Info
                                  </span>
                                )}
                                {app.serviceInterestRequests
                                  .needGooglePresence && (
                                  <span className="px-2 py-0.5 rounded bg-white border border-amber-200">
                                    &bull; Google Presence Help
                                  </span>
                                )}
                                {app.serviceInterestRequests
                                  .needSocialPresence && (
                                  <span className="px-2 py-0.5 rounded bg-white border border-amber-200">
                                    &bull; Social Presence Help
                                  </span>
                                )}
                                {app.serviceInterestRequests
                                  .needWhatsAppSystem && (
                                  <span className="px-2 py-0.5 rounded bg-white border border-amber-200">
                                    &bull; WhatsApp Routing
                                  </span>
                                )}
                                {app.serviceInterestRequests
                                  .needBookingSystem && (
                                  <span className="px-2 py-0.5 rounded bg-white border border-amber-200">
                                    &bull; Online Booking
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                        {/* Commercial Plan & Payment Status */}
                        <div className="flex items-center gap-3 text-xs bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 w-fit">
                          <span className="font-bold text-slate-700">
                            Commercial Plan:
                          </span>
                          <span className="font-mono font-bold text-blue-600">
                            {app.confluxPlan || "FREE"}
                          </span>
                          <span className="text-slate-300">|</span>
                          <span className="font-bold text-slate-700">
                            Payment:
                          </span>
                          <span className="font-mono font-bold text-slate-700">
                            {app.paymentStatus || "NOT_APPLICABLE"}
                          </span>
                        </div>
                      </div>

                      {/* Admin Decision Actions */}
                      <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0 w-full lg:w-44">
                        {app.submissionType === "CONFLUX_VERIFIED" ? (
                          <button
                            onClick={() => handleApproveVerifiedApp(app)}
                            className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <ShieldCheck size={14} /> Approve Verified
                          </button>
                        ) : (
                          <button
                            onClick={() => handleApproveStandardApp(app)}
                            className="w-full px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Check size={14} /> Approve Standard
                          </button>
                        )}

                        <button
                          onClick={() => handleRequestChangesApp(app)}
                          className="w-full px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition-all cursor-pointer text-center"
                        >
                          Request Clarification
                        </button>

                        <button
                          onClick={() => handleMarkInsufficientEvidenceApp(app)}
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer text-center"
                        >
                          Mark Insufficient
                        </button>

                        <button
                          onClick={() => handleUpdateCommercialPlanApp(app)}
                          className="w-full px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-all cursor-pointer text-center"
                        >
                          Plan &amp; Payment
                        </button>

                        <button
                          onClick={() => handleRejectApp(app)}
                          className="w-full px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all cursor-pointer text-center"
                        >
                          Reject
                        </button>

                        <button
                          onClick={() => handleDeleteApp(app)}
                          className="w-full px-3.5 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Trash2 size={13} /> Delete Permanently
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB 3: OWNER CLAIMS REVIEW ─────────────────────────── */}
        {activeTab === "CLAIMS" && (
          <div className="space-y-6">
            <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-slate-900">
                    Pending Ownership Claims Review ({pendingClaims.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Review and corroborate ownership claims submitted by real
                    business proprietors before unlocking profile control.
                  </p>
                </div>
                <button
                  onClick={loadData}
                  className="text-xs font-bold text-slate-500 hover:text-blue-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={14} /> Refresh Claims
                </button>
              </div>

              {pendingClaims.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-xs">
                  No pending ownership claims awaiting review at this time.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {pendingClaims.map((biz) => (
                    <div
                      key={biz.id}
                      className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                            {biz.confluxBusinessId}
                          </span>
                          <span className="font-bold text-slate-900 text-sm">
                            {biz.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold font-mono">
                            CLAIM PENDING
                          </span>
                        </div>
                        <div className="text-xs text-slate-600">
                          <span className="font-semibold">Location:</span>{" "}
                          {biz.location.fullAddress}
                        </div>
                        <div className="text-xs text-slate-600">
                          <span className="font-semibold">Phone:</span>{" "}
                          {biz.contact.phone || "N/A"} •{" "}
                          <span className="font-semibold">Email:</span>{" "}
                          {biz.contact.email || "N/A"}
                        </div>
                        {biz.evidenceSummary && (
                          <div className="p-3 rounded-xl bg-slate-50 text-[11px] text-slate-700 font-mono">
                            Claim Proof: {biz.evidenceSummary}
                          </div>
                        )}
                      </div>

                      <div className="flex w-full flex-col sm:flex-row md:w-auto items-stretch sm:items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleApproveClaim(biz)}
                          className="flex-1 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ThumbsUp size={14} /> Approve Claim
                        </button>
                        <button
                          onClick={() => handleRejectClaim(biz)}
                          className="flex-1 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ThumbsDown size={14} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB 4: USER CONTRIBUTIONS & LOCAL INTELLIGENCE MODERATION ──── */}
        {activeTab === "CONTRIBUTIONS" && (
          <div className="space-y-6">
            {/* Sub-tab navigation */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
              <button
                type="button"
                onClick={() => setContribSubTab("LOCAL_KNOWLEDGE")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  contribSubTab === "LOCAL_KNOWLEDGE"
                    ? "bg-purple-600 text-white shadow-sm"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <Radio size={14} className={contribSubTab === "LOCAL_KNOWLEDGE" ? "animate-pulse" : ""} />
                <span>Local Knowledge Signals ({localKnowledgeContribs.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setContribSubTab("DEMAND_REQUESTS")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  contribSubTab === "DEMAND_REQUESTS"
                    ? "bg-amber-600 text-white shadow-sm"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <HelpCircle size={14} />
                <span>Business Demand Requests ({businessRequests.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setContribSubTab("LEGACY_REVIEWS")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  contribSubTab === "LEGACY_REVIEWS"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <MessageCircle size={14} />
                <span>User Reviews &amp; Edits ({contributions.length})</span>
              </button>

              <button
                onClick={loadData}
                className="ml-auto text-xs font-bold text-slate-500 hover:text-blue-600 flex items-center gap-1.5 cursor-pointer px-3 py-2 rounded-xl hover:bg-slate-100"
              >
                <RefreshCw size={14} /> Refresh All
              </button>
            </div>

            {/* Sub-tab 1: Local Knowledge Signals */}
            {contribSubTab === "LOCAL_KNOWLEDGE" && (
              <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-slate-900">
                    Local Ground Truth Signals ({localKnowledgeContribs.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Field updates, reviews, price notices, discoveries, and alerts from local community members.
                  </p>
                </div>

                {localKnowledgeContribs.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 text-xs">
                    No local knowledge contributions recorded yet.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {localKnowledgeContribs.map((c) => (
                      <div key={c.id} className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-2 max-w-3xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                              {c.id}
                            </span>
                            <span className="font-bold text-slate-900 text-sm">
                              {c.title}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-blue-50 text-blue-800 border border-blue-200">
                              {c.type}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono bg-slate-100 text-slate-700">
                              📍 {c.locality}
                            </span>
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold font-mono ${
                              c.status === 'PUBLISHED'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : c.status === 'FLAGGED'
                                  ? 'bg-rose-50 text-rose-800 border border-rose-200'
                                  : 'bg-slate-100 text-slate-600'
                            }`}>
                              {c.status}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono bg-amber-50 text-amber-800">
                              {c.verificationState.replace(/_/g, ' ')}
                            </span>
                          </div>

                          <p className="text-xs text-slate-700 leading-relaxed">
                            {c.content}
                          </p>

                          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-mono">
                            <span>By: <strong>{c.author.displayName}</strong></span>
                            {c.businessRef && <span>Entity: <strong>{c.businessRef.name}</strong></span>}
                            <span>✓ {c.confirmationsCount} confirmations</span>
                            <span>⚠️ {c.disputesCount} disputes</span>
                            <span>★ {c.averageRating} ({c.ratingsCount} ratings)</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {c.status !== 'PUBLISHED' && (
                            <button
                              type="button"
                              onClick={() => handleModerateLocalContribution(c.id, 'PUBLISHED')}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer"
                            >
                              Publish
                            </button>
                          )}
                          {c.status !== 'FLAGGED' && (
                            <button
                              type="button"
                              onClick={() => handleModerateLocalContribution(c.id, 'FLAGGED')}
                              className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all cursor-pointer"
                            >
                              Flag
                            </button>
                          )}
                          {c.status !== 'ARCHIVED' && (
                            <button
                              type="button"
                              onClick={() => handleModerateLocalContribution(c.id, 'ARCHIVED')}
                              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                            >
                              Archive
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Sub-tab 2: Business Demand Requests */}
            {contribSubTab === "DEMAND_REQUESTS" && (
              <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-slate-900">
                    Business Demand Requests ("Can't Find This Business") ({businessRequests.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Unindexed businesses, artisans, doctors, and shops requested by residents for listing and verification.
                  </p>
                </div>

                {businessRequests.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 text-xs">
                    No business demand requests recorded.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {businessRequests.map((r) => (
                      <div key={r.id} className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5 max-w-3xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                              {r.id}
                            </span>
                            <span className="font-bold text-slate-900 text-base">
                              {r.businessName}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono bg-slate-100 text-slate-700">
                              📍 {r.locality}
                            </span>
                            {r.category && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold font-mono bg-blue-50 text-blue-700 border border-blue-200">
                                {r.category}
                              </span>
                            )}
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold font-mono ${
                              r.status === 'FULFILLED'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : r.status === 'IN_PROGRESS'
                                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                  : r.status === 'REJECTED'
                                    ? 'bg-slate-100 text-slate-600'
                                    : 'bg-amber-50 text-amber-800 border border-amber-200 animate-pulse'
                            }`}>
                              {r.status.replace(/_/g, ' ')}
                            </span>
                          </div>

                          {r.addressHint && (
                            <p className="text-xs text-slate-600">
                              <strong>Location / Landmark:</strong> {r.addressHint}
                            </p>
                          )}
                          {r.reason && (
                            <p className="text-xs text-slate-700 italic">
                              &ldquo;{r.reason}&rdquo;
                            </p>
                          )}
                          {r.sourceUrl && (
                            <div className="text-xs text-blue-600">
                              <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:underline inline-flex items-center gap-1">
                                {r.sourceUrl} <ExternalLink size={12} />
                              </a>
                            </div>
                          )}

                          <div className="text-xs text-slate-400 font-mono pt-1">
                            Requested by: {r.requestedBy.displayName} ({r.requestedBy.email || 'No email'}) • {new Date(r.createdAt).toLocaleDateString()}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {r.status !== 'IN_PROGRESS' && r.status !== 'FULFILLED' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateDemandRequestStatus(r.id, 'IN_PROGRESS')}
                              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all cursor-pointer"
                            >
                              In Progress
                            </button>
                          )}
                          {r.status !== 'FULFILLED' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateDemandRequestStatus(r.id, 'FULFILLED')}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer"
                            >
                              Mark Fulfilled
                            </button>
                          )}
                          {r.status !== 'REJECTED' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateDemandRequestStatus(r.id, 'REJECTED')}
                              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                            >
                              Dismiss
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Sub-tab 3: Legacy User Reviews & Edits */}
            {contribSubTab === "LEGACY_REVIEWS" && (
              <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-bold tracking-[-0.02em] text-slate-900">
                      Community Reviews &amp; Knowledge Contributions (
                      {contributions.length})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Moderate customer reviews, verify suggested edits, and audit
                      inaccuracy reports from authenticated users.
                    </p>
                  </div>

                  <div className="flex w-full flex-col sm:flex-row sm:w-auto items-stretch sm:items-center gap-3">
                    <select
                      value={selectedContribStatus}
                      onChange={(e) => setSelectedContribStatus(e.target.value)}
                      className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold focus:outline-none"
                    >
                      <option value="all">All Moderation Statuses</option>
                      <option value="PENDING_MODERATION">
                        Pending Moderation ({pendingContribs.length})
                      </option>
                      <option value="APPROVED">Approved</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </div>
                </div>

                {filteredContribs.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 text-xs">
                    No contributions found matching the selected filter.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {filteredContribs.map((c) => (
                      <div
                        key={c.id}
                        className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5 max-w-2xl">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                              {c.id}
                            </span>
                            <span className="font-bold text-slate-900 text-sm">
                              {c.businessName || `Business ID: ${c.businessId}`}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                                c.contributionType === "REVIEW_RATING"
                                  ? "bg-amber-100 text-amber-900"
                                  : c.contributionType === "SUGGESTED_EDIT"
                                    ? "bg-blue-100 text-blue-900"
                                    : "bg-rose-100 text-rose-900"
                              }`}
                            >
                              {c.contributionType.replace(/_/g, " ")}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold font-mono ${
                                c.moderationStatus === "APPROVED"
                                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                  : c.moderationStatus === "PENDING_MODERATION"
                                    ? "bg-amber-50 text-amber-900 border border-amber-200 animate-pulse"
                                    : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {c.moderationStatus}
                            </span>
                          </div>

                          <div className="text-xs text-slate-600">
                            <span className="font-semibold">Contributor:</span>{" "}
                            {c.userDisplayName} ({c.userEmail}) •{" "}
                            <span className="font-mono text-[11px] text-slate-400">
                              {new Date(c.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          {c.contributionType === "REVIEW_RATING" && (
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 space-y-1">
                              <div className="flex items-center gap-1 text-amber-500 font-bold">
                                ★ {c.rating} / 5 Stars
                              </div>
                              <p className="leading-relaxed">
                                &ldquo;{c.reviewText}&rdquo;
                              </p>
                            </div>
                          )}

                          {c.contributionType === "SUGGESTED_EDIT" && (
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 space-y-1">
                              <div>
                                <span className="font-bold text-slate-700">
                                  Field:
                                </span>{" "}
                                {c.fieldName} &rarr;{" "}
                                <span className="font-bold text-blue-700">
                                  {c.suggestedValue}
                                </span>
                              </div>
                              <div className="text-slate-600">
                                <span className="font-semibold">Rationale:</span>{" "}
                                {c.rationale}
                              </div>
                            </div>
                          )}

                          {c.contributionType === "INACCURACY_REPORT" && (
                            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
                              <div>
                                <span className="font-bold">Issue Type:</span>{" "}
                                {c.issueType}
                              </div>
                              <div>
                                <span className="font-semibold">Details:</span>{" "}
                                {c.details}
                              </div>
                            </div>
                          )}
                        </div>

                        {c.moderationStatus === "PENDING_MODERATION" && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => handleApproveContribution(c.id)}
                              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <ThumbsUp size={14} /> Approve
                            </button>
                            <button
                              onClick={() => handleRejectContribution(c.id)}
                              className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <ThumbsDown size={14} /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── TAB 5: REVENUE VALIDATION & MEASUREMENT ─────────────── */}
        {activeTab === "MEASUREMENT" && measurementReport && (
          <div className="space-y-8">
            {/* Individual Business Customer Value Inspector */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold tracking-[-0.02em] text-slate-900 flex items-center gap-2">
                  <BarChart3 size={16} className="text-blue-600" /> Individual Business Activity &amp; Leads Docket
                </h3>
                <p className="text-xs text-slate-500">
                  Select any business entity to inspect profile views, WhatsApp clicks, phone calls, and customer leads.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  onChange={(e) => {
                    const found = businesses.find(b => b.id === e.target.value);
                    if (found) setActivityBiz(found);
                  }}
                  defaultValue=""
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-slate-50 text-slate-700"
                >
                  <option value="" disabled>Select Business to Inspect...</option>
                  {businesses.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.location.city})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Top Scorecard Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Card 1: Onboarded */}
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold font-mono uppercase">
                  <span>Onboarded</span>
                  <Building2 size={16} className="text-blue-600" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-slate-900">
                  {measurementReport.businessesOnboarded.total}
                </div>
                <div className="text-[11px] text-slate-500 flex gap-1.5 flex-wrap">
                  <span className="text-emerald-700 font-bold">
                    {measurementReport.businessesOnboarded.published} Published
                  </span>
                  <span>•</span>
                  <span className="text-amber-700 font-bold">
                    {measurementReport.businessesOnboarded.draft} Draft
                  </span>
                </div>
              </div>

              {/* Card 2: Verified */}
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold font-mono uppercase">
                  <span>Verified</span>
                  <ShieldCheck size={16} className="text-emerald-600" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-slate-900">
                  {measurementReport.verifiedBusinesses.totalVerified}
                </div>
                <div className="text-[11px] text-slate-500 flex gap-1.5 flex-wrap">
                  <span className="text-emerald-700 font-bold">
                    {measurementReport.verifiedBusinesses.supported} Supported
                  </span>
                  <span>•</span>
                  <span>
                    {measurementReport.verifiedBusinesses.unverified} Unverified
                  </span>
                </div>
              </div>

              {/* Card 3: Claims Audited */}
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold font-mono uppercase">
                  <span>Owner Claims</span>
                  <UserCheck size={16} className="text-amber-600" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-slate-900">
                  {measurementReport.claims?.total || 0}
                </div>
                <div className="text-[11px] text-slate-500 flex gap-1.5 flex-wrap">
                  <span className="text-amber-700 font-bold">
                    {measurementReport.claims?.pending || 0} Pending
                  </span>
                  <span>•</span>
                  <span className="text-emerald-700 font-bold">
                    {measurementReport.claims?.verifiedOwners || 0} Verified
                  </span>
                </div>
              </div>

              {/* Card 4: Connect Actions */}
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold font-mono uppercase">
                  <span>Connects</span>
                  <MousePointer size={16} className="text-purple-600" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-slate-900">
                  {measurementReport.connectActions.total}
                </div>
                <div className="text-[11px] text-slate-500">
                  {measurementReport.connectActions.whatsapp} WA •{" "}
                  {measurementReport.connectActions.calls} Calls •{" "}
                  {measurementReport.connectActions.bookings} Book
                </div>
              </div>

              {/* Card 5: Inbound Leads */}
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500 text-xs font-bold font-mono uppercase">
                  <span>Inbound Leads</span>
                  <Send size={16} className="text-indigo-600" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-slate-900">
                  {measurementReport.leads.total}
                </div>
                <div className="text-[11px] text-emerald-700 font-bold">
                  Dispatched via Resend
                </div>
              </div>
            </div>

            {/* Real Recorded Telemetry Events Stream */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-base font-bold tracking-[-0.02em] text-slate-900 flex items-center gap-2">
                  <Activity size={18} className="text-blue-600" /> Real
                  Telemetry Event Stream (
                  {measurementReport.recentEvents.length})
                </h3>
                <span className="text-xs font-mono text-slate-400">
                  Zero Synthetic Traffic
                </span>
              </div>

              {measurementReport.recentEvents.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-xs">
                  No interaction events recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-xs font-mono">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] border-b border-slate-100">
                      <tr>
                        <th className="py-3 px-6">Timestamp</th>
                        <th className="py-3 px-4">Event Type</th>
                        <th className="py-3 px-4">Channel</th>
                        <th className="py-3 px-4">Business ID / Intent</th>
                        <th className="py-3 px-6">Session ID</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {measurementReport.recentEvents.map((evt) => (
                        <tr key={evt.id} className="hover:bg-slate-50/80">
                          <td className="py-3 px-6 text-slate-500">
                            {new Date(evt.createdAt).toLocaleTimeString()}
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">
                              {evt.eventType}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            {evt.channel}
                          </td>
                          <td className="py-3 px-4 text-slate-900 font-bold">
                            {evt.intentId || evt.businessId}
                          </td>
                          <td className="py-3 px-6 text-slate-400">
                            {evt.sessionPseudonym}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB 6: RANAGHAT COMMUNITY HUB COMMAND CENTER ───────────── */}
        {activeTab === "RANAGHAT_HUB" && (
          <div className="space-y-6">
            {/* Header and overview */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-indigo-900 via-slate-900 to-blue-950 text-white shadow-lg">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                    <MapPin size={16} />
                  </span>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-300">
                    Ranaghat Central Operations
                  </span>
                </div>
                <h2 className="text-2xl font-bold tracking-[-0.02em]">
                  Ranaghat Community Hub Command Center
                </h2>
                <p className="text-xs text-slate-300 max-w-2xl mt-1">
                  Human-reviewed resident identity verification, local job opportunity moderation, live ground truth stream, and authentic community telemetry.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <a
                  href="/locations/west-bengal/nadia/ranaghat"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 border border-white/20"
                >
                  <ExternalLink size={14} /> View Live Ranaghat Hub
                </a>
                <button
                  type="button"
                  onClick={loadData}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <RefreshCw size={14} /> Refresh Data
                </button>
              </div>
            </div>

            {/* Ranaghat Hub Stat Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block font-bold">Verified Residents</span>
                <span className="text-2xl font-black tracking-[-0.02em] text-blue-600 mt-1 block">
                  {ranaghatVoices.filter(v => v.isVerifiedResident).length}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 block">{ranaghatVoices.length} total contributors</span>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block font-bold">Resident Requests</span>
                <span className="text-2xl font-black tracking-[-0.02em] text-amber-600 mt-1 block">
                  {pendingVerificationRequests.length}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 block">awaiting human review</span>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block font-bold">Active / Verified Jobs</span>
                <span className="text-2xl font-black tracking-[-0.02em] text-emerald-600 mt-1 block">
                  {ranaghatJobs.filter(j => j.status === 'VERIFIED' || j.status === 'ACTIVE').length}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 block">{ranaghatJobs.length} total vacancies</span>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block font-bold">Pending Job Review</span>
                <span className="text-2xl font-black tracking-[-0.02em] text-purple-600 mt-1 block">
                  {pendingRanaghatJobs.length}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 block">need verification</span>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block font-bold">Live Local Signals</span>
                <span className="text-2xl font-black tracking-[-0.02em] text-slate-900 mt-1 block">
                  {localKnowledgeContribs.filter(c => c.locality === 'ranaghat').length}
                </span>
                <span className="text-[10px] text-emerald-600 font-bold mt-0.5 block">
                  {localKnowledgeContribs.filter(c => c.locality === 'ranaghat').reduce((acc, c) => acc + (c.confirmationsCount || 0), 0)} confirmations
                </span>
              </div>
            </div>

            {/* Ranaghat Sub-Tab Switcher */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
              <button
                type="button"
                onClick={() => setRanaghatSubTab("CITIZENS")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer min-h-[40px] ${
                  ranaghatSubTab === "CITIZENS"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <UserCheck size={14} />
                <span>Citizen Verification ({pendingVerificationRequests.length} Pending)</span>
              </button>

              <button
                type="button"
                onClick={() => setRanaghatSubTab("JOBS")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer min-h-[40px] ${
                  ranaghatSubTab === "JOBS"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <Briefcase size={14} />
                <span>Job Moderation ({pendingRanaghatJobs.length} Pending)</span>
              </button>

              <button
                type="button"
                onClick={() => setRanaghatSubTab("LIVE_LOCAL")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer min-h-[40px] ${
                  ranaghatSubTab === "LIVE_LOCAL"
                    ? "bg-purple-600 text-white shadow-sm"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <Radio size={14} />
                <span>Live Local Ground Truth ({localKnowledgeContribs.filter(c => c.locality === 'ranaghat').length})</span>
              </button>

              <button
                type="button"
                onClick={() => setRanaghatSubTab("METRICS")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer min-h-[40px] ${
                  ranaghatSubTab === "METRICS"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <BarChart3 size={14} />
                <span>Ranaghat Telemetry &amp; Impact</span>
              </button>
            </div>

            {/* SUB-TAB 1: CITIZEN RESIDENT VERIFICATION PIPELINE */}
            {ranaghatSubTab === "CITIZENS" && (
              <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-bold tracking-[-0.02em] text-slate-900">
                      Resident Verification Queue ({verificationRequests.length})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Human review pipeline for Ranaghat residents requesting verification to publish live alerts.
                    </p>
                  </div>

                  {/* Filter Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(['ALL', 'PENDING_REVIEW', 'CONTACTED', 'VERIFIED', 'REJECTED', 'BLOCKED'] as const).map(st => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setCitizenFilterStatus(st)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          citizenFilterStatus === st
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Queue list */}
                {verificationRequests
                  .filter(r => citizenFilterStatus === 'ALL' || r.status === citizenFilterStatus)
                  .length === 0 ? (
                  <div className="p-10 text-center text-slate-400 text-xs font-medium">
                    No citizen verification requests match this filter.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {verificationRequests
                      .filter(r => citizenFilterStatus === 'ALL' || r.status === citizenFilterStatus)
                      .map(req => (
                        <div
                          key={req.id}
                          className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-200 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-2 max-w-xl">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-sm">
                                {req.displayName}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                                req.status === 'VERIFIED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : req.status === 'PENDING_REVIEW'
                                  ? 'bg-amber-100 text-amber-800'
                                  : req.status === 'CONTACTED'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {req.status}
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono">
                                Locality: {req.locality}
                              </span>
                            </div>

                            {req.bio && (
                              <p className="text-xs text-slate-600 italic">
                                &ldquo;{req.bio}&rdquo;
                              </p>
                            )}

                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-mono">
                              <span>Method: <strong>{req.contactMethod}</strong></span>
                              <span>Contact: <strong className="text-slate-900">{req.contactValue}</strong></span>
                              <span>Submitted: {new Date(req.submittedAt).toLocaleString()}</span>
                            </div>

                            {req.adminFeedback && (
                              <p className="text-[11px] text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-lg">
                                <strong>Admin Note:</strong> {req.adminFeedback}
                              </p>
                            )}
                          </div>

                          {/* Actions */}
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {req.contactValue && (
                              <a
                                href={req.contactMethod === 'WHATSAPP' || req.contactMethod === 'PHONE' ? `https://wa.me/${req.contactValue.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(req.displayName)},%20this%20is%20Conflux%20AI%20verifying%20your%20Ranaghat%20resident%20status.` : `mailto:${req.contactValue}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors min-h-[38px]"
                              >
                                <MessageSquare size={13} /> Message
                              </a>
                            )}

                            {req.status === 'PENDING_REVIEW' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCitizenVerification(req.id, 'CONTACTED')}
                                  className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-colors cursor-pointer min-h-[38px]"
                                >
                                  Mark Contacted
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCitizenVerification(req.id, 'VERIFIED')}
                                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm min-h-[38px]"
                                >
                                  Verify Resident
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCitizenVerification(req.id, 'REJECTED')}
                                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 text-xs font-bold transition-colors cursor-pointer min-h-[38px]"
                                >
                                  Reject
                                </button>
                              </>
                            )}

                            {req.status === 'CONTACTED' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCitizenVerification(req.id, 'VERIFIED')}
                                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm min-h-[38px]"
                                >
                                  Confirm &amp; Verify
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateCitizenVerification(req.id, 'REJECTED')}
                                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 text-xs font-bold transition-colors cursor-pointer min-h-[38px]"
                                >
                                  Reject
                                </button>
                              </>
                            )}

                            {req.status === 'VERIFIED' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateCitizenVerification(req.id, 'REJECTED', 'Verification revoked')}
                                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-700 text-xs font-bold transition-colors cursor-pointer min-h-[38px]"
                              >
                                Revoke Status
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                {/* Contributor Profiles & Media Provenance Moderation */}
                <div className="pt-6 border-t border-slate-200 space-y-4">
                  <div>
                    <h3 className="text-lg font-bold tracking-[-0.02em] text-slate-900">
                      Local Contributor Profiles &amp; Media Provenance ({allLocalProfiles.length})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Truth-first community profiles. Conflux never fabricates contributors. Review media provenance, approve/remove photos, and moderate verification status.
                    </p>
                  </div>

                  {allLocalProfiles.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs font-medium bg-slate-50 rounded-2xl border border-slate-100">
                      No registered contributor profiles found.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {allLocalProfiles.map(p => {
                        const mediaProv = p.profileMedia?.provenance || 'NONE';
                        const mediaStatus = p.profileMedia?.status || (p.avatarUrl ? 'VERIFIED' : 'MISSING');
                        return (
                          <div
                            key={p.id}
                            className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-200 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                          >
                            <div className="flex items-start gap-3.5">
                              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-white flex items-center justify-center font-black text-base shadow-sm shrink-0 overflow-hidden">
                                {p.avatarUrl ? (
                                  <img
                                    src={p.avatarUrl}
                                    alt={p.displayName}
                                    className="w-full h-full object-cover rounded-2xl"
                                    onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                                  />
                                ) : (
                                  p.displayName.charAt(0).toUpperCase()
                                )}
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-slate-900 text-sm">{p.displayName}</span>
                                  <span className="text-[11px] text-slate-400 font-mono">@{p.handle}</span>
                                  {p.isVerifiedResident ? (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                                      <CheckCircle2 size={11} /> Verified Resident
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                                      Unverified Contributor
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-purple-50 text-purple-700 border border-purple-200">
                                    Trust Score: {p.reputationScore}
                                  </span>
                                </div>
                                {p.bio && <p className="text-xs text-slate-600 italic line-clamp-1">&ldquo;{p.bio}&rdquo;</p>}
                                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 font-mono">
                                  <span>Locality: <strong>{p.locality || 'General'}</strong></span>
                                  <span>•</span>
                                  <span>Contributions: <strong>{p.stats.contributionsCount}</strong></span>
                                  <span>•</span>
                                  <span>Helped: <strong>{p.stats.peopleHelpedCount || 0}</strong></span>
                                  <span>•</span>
                                  <span>Media: <strong className={mediaStatus === 'VERIFIED' ? 'text-emerald-700' : mediaStatus === 'PENDING_REVIEW' ? 'text-amber-700' : 'text-slate-500'}>{mediaProv} ({mediaStatus})</strong></span>
                                </div>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {mediaStatus === 'PENDING_REVIEW' && (
                                <button
                                  type="button"
                                  onClick={() => handleApprovePhoto(p.id)}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer min-h-[36px]"
                                >
                                  Approve Photo
                                </button>
                              )}
                              {(p.avatarUrl || mediaStatus === 'VERIFIED') && (
                                <button
                                  type="button"
                                  onClick={() => handleRemovePhoto(p.id)}
                                  className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-colors cursor-pointer min-h-[36px]"
                                >
                                  Remove Photo
                                </button>
                              )}
                              {p.isVerifiedResident ? (
                                <button
                                  type="button"
                                  onClick={() => handleRevokeResident(p.id)}
                                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-800 text-xs font-bold transition-colors cursor-pointer min-h-[36px]"
                                >
                                  Revoke Verification
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleToggleVerifyResident(p.id, true)}
                                  className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-colors cursor-pointer min-h-[36px]"
                                >
                                  Verify Resident
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUB-TAB 2: LOCAL JOBS & OPPORTUNITIES MODERATION */}
            {ranaghatSubTab === "JOBS" && (
              <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-bold tracking-[-0.02em] text-slate-900">
                      Ranaghat Employment Postings ({ranaghatJobs.length})
                    </h3>
                    <p className="text-xs text-slate-500">
                      Manage job lifecycle: PENDING &rarr; VERIFIED &rarr; ACTIVE &rarr; EXPIRED / REJECTED.
                    </p>
                  </div>

                  {/* Filter Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(['ALL', 'PENDING', 'VERIFIED', 'ACTIVE', 'EXPIRED', 'REJECTED'] as const).map(st => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setJobFilterStatus(st)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          jobFilterStatus === st
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {ranaghatJobs
                  .filter(j => jobFilterStatus === 'ALL' || j.status === jobFilterStatus)
                  .length === 0 ? (
                  <div className="p-10 text-center text-slate-400 text-xs font-medium">
                    No job listings match this filter.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {ranaghatJobs
                      .filter(j => jobFilterStatus === 'ALL' || j.status === jobFilterStatus)
                      .map(job => (
                        <div
                          key={job.id}
                          className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-emerald-200 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-2 max-w-xl">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-sm">
                                {job.title}
                              </span>
                              <span className="text-xs text-slate-600 font-medium">
                                at {job.companyName}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                                job.status === 'VERIFIED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : job.status === 'PENDING'
                                  ? 'bg-amber-100 text-amber-800'
                                  : job.status === 'ACTIVE'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-slate-200 text-slate-700'
                              }`}>
                                {job.status}
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 line-clamp-2">
                              {job.description}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-mono">
                              <span>Area: <strong>{job.area || 'Ranaghat'}</strong></span>
                              <span>Type: <strong>{job.jobType}</strong></span>
                              <span>Salary: <strong>{job.salaryRange || 'Not disclosed'}</strong></span>
                              <span>Contact: <strong className="text-slate-900">{job.contactValue}</strong></span>
                              <span>Expires: {new Date(job.expiresAt).toLocaleDateString()}</span>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {job.status === 'PENDING' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateJobStatus(job.id, 'VERIFIED')}
                                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm min-h-[38px]"
                              >
                                Approve &amp; Verify
                              </button>
                            )}

                            {job.status !== 'EXPIRED' && job.status !== 'REJECTED' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateJobStatus(job.id, 'EXPIRED')}
                                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition-colors cursor-pointer min-h-[38px]"
                              >
                                Expire
                              </button>
                            )}

                            {job.status !== 'REJECTED' && (
                              <button
                                type="button"
                                onClick={() => handleUpdateJobStatus(job.id, 'REJECTED')}
                                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 text-xs font-bold transition-colors cursor-pointer min-h-[38px]"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* SUB-TAB 3: LIVE LOCAL GROUND TRUTH NOTICES */}
            {ranaghatSubTab === "LIVE_LOCAL" && (
              <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
                <div className="pb-3 border-b border-slate-100">
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-slate-900">
                    Live Ground Truth Signals in Ranaghat ({localKnowledgeContribs.filter(c => c.locality === 'ranaghat').length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Real-time notices and citizen signals posted on the Ranaghat hub.
                  </p>
                </div>

                {localKnowledgeContribs.filter(c => c.locality === 'ranaghat').length === 0 ? (
                  <div className="p-10 text-center text-slate-400 text-xs font-medium">
                    No contributions recorded specifically for Ranaghat yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {localKnowledgeContribs
                      .filter(c => c.locality === 'ranaghat')
                      .map(contrib => (
                        <div
                          key={contrib.id}
                          className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5 max-w-xl">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-sm">
                                {contrib.title}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">
                                {contrib.type}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                contrib.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {contrib.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 line-clamp-2">
                              {contrib.content}
                            </p>
                            <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                              <span>By: {contrib.author.displayName}</span>
                              <span>✓ {contrib.confirmationsCount} confirmations</span>
                              <span>Date: {new Date(contrib.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {contrib.status !== 'PUBLISHED' && (
                              <button
                                type="button"
                                onClick={() => handleModerateLocalContribution(contrib.id, 'PUBLISHED')}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                              >
                                Publish
                              </button>
                            )}
                            {contrib.status !== 'FLAGGED' && (
                              <button
                                type="button"
                                onClick={() => handleModerateLocalContribution(contrib.id, 'FLAGGED')}
                                className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-bold cursor-pointer"
                              >
                                Flag
                              </button>
                            )}
                            {contrib.status !== 'ARCHIVED' && (
                              <button
                                type="button"
                                onClick={() => handleModerateLocalContribution(contrib.id, 'ARCHIVED')}
                                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                              >
                                Archive
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* SUB-TAB 4: AUTHENTIC COMMUNITY TELEMETRY */}
            {ranaghatSubTab === "METRICS" && (
              <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-bold tracking-[-0.02em] text-slate-900">
                      Ranaghat Community Telemetry &amp; Interaction Stream
                    </h3>
                    <p className="text-xs text-slate-500">
                      Real recorded telemetry events only. Zero synthetic activity.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-mono font-bold">
                    Zero Fabrication Guarantee
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                    <span className="text-xs text-slate-500 font-medium block">Total Contributors</span>
                    <span className="text-2xl font-black tracking-[-0.02em] text-slate-900 mt-1 block">
                      {ranaghatVoices.length}
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                    <span className="text-xs text-slate-500 font-medium block">Community Confirmations</span>
                    <span className="text-2xl font-black tracking-[-0.02em] text-emerald-600 mt-1 block">
                      {localKnowledgeContribs.filter(c => c.locality === 'ranaghat').reduce((acc, c) => acc + (c.confirmationsCount || 0), 0)}
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                    <span className="text-xs text-slate-500 font-medium block">Neighbors Helped</span>
                    <span className="text-2xl font-black tracking-[-0.02em] text-blue-600 mt-1 block">
                      {ranaghatVoices.reduce((acc, v) => acc + (v.stats.peopleHelpedCount || 0), 0)}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Recent Identity &amp; Community Events
                  </h4>
                  {measurementReport?.recentEvents && measurementReport.recentEvents.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] border-b border-slate-100">
                          <tr>
                            <th className="py-2.5 px-4">Time</th>
                            <th className="py-2.5 px-4">Event</th>
                            <th className="py-2.5 px-4">Channel</th>
                            <th className="py-2.5 px-4">Target / Entity</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {measurementReport.recentEvents.slice(0, 15).map(evt => (
                            <tr key={evt.id} className="hover:bg-slate-50/80">
                              <td className="py-2 px-4 text-slate-500">{new Date(evt.createdAt).toLocaleTimeString()}</td>
                              <td className="py-2 px-4">
                                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">
                                  {evt.eventType}
                                </span>
                              </td>
                              <td className="py-2 px-4 text-slate-600">{evt.channel}</td>
                              <td className="py-2 px-4 text-slate-900 font-bold">{evt.intentId || evt.businessId}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-8 text-center text-slate-400 text-xs">
                      No interaction events recorded yet.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 7: TRANSACTIONAL EMAIL & NOTIFICATION AUDIT LOGS ───────── */}
        {activeTab === "EMAIL_LOGS" && (
          <div className="space-y-6">
            {/* Header & Overview Card */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 text-white shadow-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-400/30">
                    <Mail size={16} />
                  </span>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-indigo-400">
                    Centralized Event Stream
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                  Transactional Email &amp; Notification Audit Logs
                </h2>
                <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                  Cryptographically trackable delivery records for verification receipts, review queue evidence requests, badge determinations, and admin alerts. Strictly confidential.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadData}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
                  <span>Refresh Logs</span>
                </button>
              </div>
            </div>

            {/* Metric KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                <span className="block text-[11px] font-bold uppercase text-slate-400">Total Dispatched</span>
                <span className="text-xl font-black text-slate-900 font-mono mt-1 block">{emailLogs.length}</span>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 shadow-2xs">
                <span className="block text-[11px] font-bold uppercase text-emerald-800">Delivered (Sent)</span>
                <span className="text-xl font-black text-emerald-700 font-mono mt-1 block">
                  {emailLogs.filter(l => l.status === 'SENT').length}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200/80 shadow-2xs">
                <span className="block text-[11px] font-bold uppercase text-sky-800">Sandbox / Dev</span>
                <span className="text-xl font-black text-sky-700 font-mono mt-1 block">
                  {emailLogs.filter(l => l.status === 'SANDBOX').length}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 shadow-2xs">
                <span className="block text-[11px] font-bold uppercase text-amber-800">Deduplicated</span>
                <span className="text-xl font-black text-amber-700 font-mono mt-1 block">
                  {emailLogs.filter(l => l.status === 'SKIPPED_DUPLICATE' || l.status === 'SKIPPED_PREFERENCE').length}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200 shadow-2xs">
                <span className="block text-[11px] font-bold uppercase text-rose-800">Failed / Retried</span>
                <span className="text-xl font-black text-rose-700 font-mono mt-1 block">
                  {emailLogs.filter(l => l.status === 'FAILED').length}
                </span>
              </div>
            </div>

            {/* DPDP Compliance Notice */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-3">
              <ShieldCheck size={18} className="text-indigo-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong className="text-slate-900 block mb-0.5">Admin Security &amp; DPDP Notice:</strong>
                All dispatched emails in this log are strictly transactional notifications necessary for order fulfillment, evidence collection, and security alerts. Marketing emails are separate and require prior consent. This log is accessible only by authenticated administrators.
              </div>
            </div>

            {/* Filter and Search Controls */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Status Filter Buttons */}
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {(['ALL', 'SENT', 'SANDBOX', 'FAILED', 'SKIPPED'] as const).map(filter => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setSelectedEmailFilter(filter)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedEmailFilter === filter
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                {/* Search Box */}
                <div className="relative w-full sm:w-72">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={emailSearchQuery}
                    onChange={e => setEmailSearchQuery(e.target.value)}
                    placeholder="Search recipient or order ID..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Email Audit Log Table */}
              <div className="overflow-x-auto border-t border-slate-100 pt-3">
                {(() => {
                  const filteredLogs = emailLogs.filter(log => {
                    if (selectedEmailFilter === 'SENT' && log.status !== 'SENT') return false;
                    if (selectedEmailFilter === 'SANDBOX' && log.status !== 'SANDBOX') return false;
                    if (selectedEmailFilter === 'FAILED' && log.status !== 'FAILED') return false;
                    if (selectedEmailFilter === 'SKIPPED' && !log.status.startsWith('SKIPPED')) return false;

                    if (emailSearchQuery.trim()) {
                      const q = emailSearchQuery.toLowerCase();
                      const matchRecip = log.recipient.toLowerCase().includes(q);
                      const matchEntity = log.entityId?.toLowerCase().includes(q);
                      const matchEvent = log.eventType.toLowerCase().includes(q);
                      const matchSub = log.subject.toLowerCase().includes(q);
                      if (!matchRecip && !matchEntity && !matchEvent && !matchSub) return false;
                    }
                    return true;
                  });

                  if (filteredLogs.length === 0) {
                    return (
                      <div className="p-12 text-center text-slate-400 text-xs">
                        <Mail size={32} className="mx-auto text-slate-300 mb-2 opacity-50" />
                        <p>No email logs found matching current filter/query.</p>
                      </div>
                    );
                  }

                  return (
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-mono border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3">Event Type</th>
                          <th className="py-2.5 px-3">Recipient &amp; Entity</th>
                          <th className="py-2.5 px-3">Subject</th>
                          <th className="py-2.5 px-3">Provider / Message ID</th>
                          <th className="py-2.5 px-3">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredLogs.map(log => {
                          const statusColor =
                            log.status === 'SENT'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : log.status === 'SANDBOX'
                              ? 'bg-cyan-50 text-sky-800 border-cyan-200'
                              : log.status === 'FAILED'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200';

                          return (
                            <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="py-3 px-3">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusColor}`}>
                                  {log.status}
                                </span>
                              </td>
                              <td className="py-3 px-3">
                                <span className="font-mono text-[11px] font-semibold text-slate-900 block">
                                  {log.eventType}
                                </span>
                                <span className="text-[10px] text-slate-400 uppercase font-mono">
                                  {log.category}
                                </span>
                              </td>
                              <td className="py-3 px-3">
                                <span className="font-bold text-slate-900 block truncate max-w-[200px]" title={log.recipient}>
                                  {log.recipient}
                                </span>
                                {log.entityId && (
                                  <span className="font-mono text-[10px] text-slate-500 block truncate max-w-[200px]" title={log.entityId}>
                                    ID: {log.entityId}
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3">
                                <span className="text-slate-700 block truncate max-w-[220px]" title={log.subject}>
                                  {log.subject}
                                </span>
                                {log.errorMessage && (
                                  <span className="text-rose-600 text-[10px] block truncate max-w-[220px]" title={log.errorMessage}>
                                    Error: {log.errorMessage}
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3">
                                <span className="text-[10px] font-mono text-slate-600 block">
                                  {log.provider}
                                </span>
                                <span className="text-[10px] font-mono text-slate-400 block truncate max-w-[140px]" title={log.providerMessageId || 'N/A'}>
                                  {log.providerMessageId || 'N/A'}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                                {new Date(log.createdAt).toLocaleString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      <AnimatePresence>
        {(isCreateModalOpen || editingBusiness) && (
          <div className="fixed inset-0 z-[300] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full p-5 sm:p-8 my-8 max-h-[90vh] overflow-y-auto space-y-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <h3 className="text-xl font-bold tracking-[-0.02em] text-slate-900">
                  {editingBusiness
                    ? `Edit Business (${editingBusiness.confluxBusinessId})`
                    : "Register New Business"}
                </h3>
                <button
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setEditingBusiness(null);
                  }}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveBusiness} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Business Brand Name *
                    </label>
                    <input
                      type="text"
                      value={formState.name}
                      onChange={(e) =>
                        setFormState({ ...formState, name: e.target.value })
                      }
                      placeholder="e.g. Ranaghat Apex Diagnostic Centre"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Legal Registered Name
                    </label>
                    <input
                      type="text"
                      value={formState.legalName}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          legalName: e.target.value,
                        })
                      }
                      placeholder="e.g. Apex Health Diagnostic LLP"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      District *
                    </label>
                    <select
                      value={formState.district}
                      onChange={(e) =>
                        setFormState({ ...formState, district: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none"
                    >
                      {WEST_BENGAL_DISTRICTS.map((d) => (
                        <option key={d.slug} value={d.slug}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      City / Town *
                    </label>
                    <input
                      type="text"
                      value={formState.city}
                      onChange={(e) =>
                        setFormState({ ...formState, city: e.target.value })
                      }
                      placeholder="e.g. ranaghat"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Landmark (e.g. Near Station, Court More)
                  </label>
                  <input
                    type="text"
                    value={formState.landmark}
                    onChange={(e) =>
                      setFormState({ ...formState, landmark: e.target.value })
                    }
                    placeholder="e.g. Near Sub-Divisional Hospital Gate"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Full Physical Address *
                  </label>
                  <input
                    type="text"
                    value={formState.fullAddress}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        fullAddress: e.target.value,
                      })
                    }
                    placeholder="e.g. College Road, Near Sub-Divisional Hospital, Ranaghat, Nadia 741201"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Category *
                  </label>
                  <select
                    value={formState.categoryId}
                    onChange={(e) =>
                      setFormState({ ...formState, categoryId: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none"
                  >
                    {BUSINESS_CATEGORY_TAXONOMY.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Services Offered (Comma Separated)
                  </label>
                  <input
                    type="text"
                    value={formState.services}
                    onChange={(e) =>
                      setFormState({ ...formState, services: e.target.value })
                    }
                    placeholder="e.g. Ultrasound (USG), Digital X-Ray, Pathology Blood Tests, Doctor Chamber"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    value={formState.description}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        description: e.target.value,
                      })
                    }
                    placeholder="Comprehensive description of operations, products, and specialties..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Direct Phone
                    </label>
                    <input
                      type="tel"
                      value={formState.phone}
                      onChange={(e) =>
                        setFormState({ ...formState, phone: e.target.value })
                      }
                      placeholder="+919830000000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      WhatsApp Number
                    </label>
                    <input
                      type="tel"
                      value={formState.whatsapp}
                      onChange={(e) =>
                        setFormState({ ...formState, whatsapp: e.target.value })
                      }
                      placeholder="+919830000000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Website URL
                    </label>
                    <input
                      type="text"
                      value={formState.websiteUrl}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          websiteUrl: e.target.value,
                        })
                      }
                      placeholder="https://example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Booking / Ordering URL
                    </label>
                    <input
                      type="text"
                      value={formState.bookingUrl}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          bookingUrl: e.target.value,
                        })
                      }
                      placeholder="https://example.com/book"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>

                {/* ── SECTION: REAL BUSINESS MEDIA (IMAGES & VIDEOS) ── */}
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h4 className="text-sm font-bold tracking-[-0.02em] text-slate-900 flex items-center gap-2">
                        <Image size={16} className="text-blue-600" /> Real Business Media (Photos &amp; Videos)
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Authentic proprietor photos or permitted video embeds. No fake or stock media.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAutoEnrichMedia}
                        disabled={isEnrichingMedia}
                        className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                        title="Automatically extract and link permitted media from submitted sources"
                      >
                        <Sparkles size={13} className={isEnrichingMedia ? "animate-spin text-blue-600" : "text-blue-600"} />
                        {isEnrichingMedia ? "Enriching..." : "Auto-Enrich Media"}
                      </button>
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                        {mediaList.length} / 3 Media Items
                      </span>
                    </div>
                  </div>

                  {/* Media Items List */}
                  {mediaList.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-xs text-slate-500 space-y-1">
                      <p className="font-semibold text-slate-700">No media uploaded yet for this business.</p>
                      <p className="text-[11px]">Add authentic proprietor-submitted or admin-verified business photos below.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {mediaList.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-14 h-14 rounded-lg bg-slate-200 border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center">
                              {item.mediaType === "IMAGE" ? (
                                <img
                                  src={item.url}
                                  alt={item.altText || item.caption || "Business media preview"}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLElement).style.display = "none";
                                  }}
                                />
                              ) : (
                                <Video size={20} className="text-purple-600" />
                              )}
                            </div>
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-slate-900 truncate max-w-xs">
                                  {item.caption || item.altText || "Untitled Media Item"}
                                </span>
                                <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                                  item.mediaType === "IMAGE" ? "bg-blue-100 text-blue-800" : "bg-purple-100 text-purple-800"
                                }`}>
                                  {item.mediaType}
                                </span>
                                <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                                  item.status === "ACTIVE" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"
                                }`}>
                                  {item.status}
                                </span>
                                <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200">
                                  {item.provenance}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 truncate max-w-md">
                                <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:underline text-blue-600">
                                  {item.url}
                                </a>
                              </div>
                              {(item.sourceName || item.attribution) && (
                                <div className="text-[10px] text-slate-500 font-mono">
                                  Source: {item.sourceName || "Direct"} | Attribution: {item.attribution || "N/A"}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Media Actions */}
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveMedia(idx, "UP")}
                              title="Move Up"
                              className={`p-1.5 rounded-lg border text-slate-600 ${idx === 0 ? "opacity-30 cursor-not-allowed" : "hover:bg-white cursor-pointer"}`}
                            >
                              <ArrowUp size={13} />
                            </button>
                            <button
                              type="button"
                              disabled={idx === mediaList.length - 1}
                              onClick={() => handleMoveMedia(idx, "DOWN")}
                              title="Move Down"
                              className={`p-1.5 rounded-lg border text-slate-600 ${idx === mediaList.length - 1 ? "opacity-30 cursor-not-allowed" : "hover:bg-white cursor-pointer"}`}
                            >
                              <ArrowDown size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleMediaStatus(item.id)}
                              title={item.status === "ACTIVE" ? "Deactivate" : "Activate"}
                              className={`px-2 py-1 rounded-lg border font-mono text-[10px] font-bold cursor-pointer ${
                                item.status === "ACTIVE" ? "bg-amber-50 text-amber-800 border-amber-200" : "bg-emerald-50 text-emerald-800 border-emerald-200"
                              }`}
                            >
                              {item.status === "ACTIVE" ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditMediaItem(item)}
                              title="Edit / Replace Media"
                              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveMedia(item.id)}
                              title="Remove Media"
                              className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add / Replace Media Sub-form */}
                  <div className="p-4 rounded-2xl bg-blue-50/40 border border-blue-100 space-y-3">
                    <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                      <span>{editingMediaId ? "Replace / Edit Media Item" : "Upload / Add Real Business Media"}</span>
                      {editingMediaId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMediaId(null);
                            setMediaUrl("");
                            setMediaCaption("");
                            setMediaAltText("");
                            setMediaSourceName("");
                            setMediaAttribution("");
                          }}
                          className="text-[11px] text-slate-500 hover:text-slate-800 underline cursor-pointer"
                        >
                          Cancel Editing
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-[11px] font-bold text-slate-700">Media URL *</label>
                        <input
                          type="text"
                          value={mediaUrl}
                          onChange={(e) => setMediaUrl(e.target.value)}
                          placeholder="https://example.com/storefront.jpg or video embed URL"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700">Media Type</label>
                        <select
                          value={mediaType}
                          onChange={(e) => setMediaType(e.target.value as MediaType)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none"
                        >
                          <option value="IMAGE">IMAGE</option>
                          <option value="VIDEO">VIDEO</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700">Caption</label>
                        <input
                          type="text"
                          value={mediaCaption}
                          onChange={(e) => setMediaCaption(e.target.value)}
                          placeholder="e.g. Physical storefront entrance on Library Para"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700">Alt Text (Accessibility)</label>
                        <input
                          type="text"
                          value={mediaAltText}
                          onChange={(e) => setMediaAltText(e.target.value)}
                          placeholder="e.g. Front sign and supplement display shelves"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700">Source Name / Platform</label>
                        <input
                          type="text"
                          value={mediaSourceName}
                          onChange={(e) => setMediaSourceName(e.target.value)}
                          placeholder="e.g. Direct Proprietor WhatsApp / Verified Listing"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700">Attribution</label>
                        <input
                          type="text"
                          value={mediaAttribution}
                          onChange={(e) => setMediaAttribution(e.target.value)}
                          placeholder="e.g. Photo provided by A2Z Supplements"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700">Provenance</label>
                        <select
                          value={mediaProvenance}
                          onChange={(e) => setMediaProvenance(e.target.value as MediaProvenance)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none"
                        >
                          <option value="ADMIN_ADDED">ADMIN_ADDED</option>
                          <option value="BUSINESS_PROVIDED">BUSINESS_PROVIDED</option>
                          <option value="PUBLIC_SOURCE">PUBLIC_SOURCE</option>
                          <option value="CONFLUX_VERIFIED">CONFLUX_VERIFIED</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={handleAddOrUpdateMedia}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        {editingMediaId ? <Check size={13} /> : <Plus size={13} />}
                        {editingMediaId ? "Save Media Changes" : "Add Media Item"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* ── SECTION: SOCIAL & WEBSITE PROFILES ── */}
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold tracking-[-0.02em] text-slate-900 flex items-center gap-2">
                        <Share2 size={16} className="text-indigo-600" /> Social &amp; Official Profile Links
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Official business social handles (Facebook, Instagram, LinkedIn, etc.)
                      </p>
                    </div>
                  </div>

                  {socialLinksList.length > 0 && (
                    <div className="space-y-2">
                      {socialLinksList.map((soc) => (
                        <div
                          key={soc.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-bold uppercase tracking-wider text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                              {soc.platform}
                            </span>
                            <a
                              href={soc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline truncate max-w-sm font-mono text-[11px]"
                            >
                              {soc.label ? `${soc.label} (${soc.url})` : soc.url}
                            </a>
                            <span className="text-[10px] font-mono text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded">
                              {soc.provenance}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleSocialStatus(soc.id)}
                              className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold cursor-pointer ${
                                soc.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {soc.isActive ? "Active" : "Inactive"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveSocialLink(soc.id)}
                              className="p-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Social Link Form */}
                  <div className="p-3.5 rounded-2xl bg-indigo-50/40 border border-indigo-100 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700">Platform</label>
                      <select
                        value={socialPlatform}
                        onChange={(e) => setSocialPlatform(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none"
                      >
                        <option value="facebook">Facebook</option>
                        <option value="instagram">Instagram</option>
                        <option value="linkedin">LinkedIn</option>
                        <option value="youtube">YouTube</option>
                        <option value="twitter">Twitter / X</option>
                        <option value="website">Official Website</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-[11px] font-bold text-slate-700">Profile URL</label>
                      <input
                        type="text"
                        value={socialUrl}
                        onChange={(e) => setSocialUrl(e.target.value)}
                        placeholder="https://facebook.com/example"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={handleAddSocialLink}
                        className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Plus size={13} /> Add Social Link
                      </button>
                    </div>
                  </div>
                </div>

                {/* ── SECTION: PUBLIC SOURCES & DIRECTORY AUDITS ── */}
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold tracking-[-0.02em] text-slate-900 flex items-center gap-2">
                        <Globe size={16} className="text-emerald-600" /> Public Source Links &amp; Evidence References
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        External public directory pages, Google Maps listings, or regulatory records audited for this business.
                      </p>
                    </div>
                  </div>

                  {sourceLinksList.length > 0 && (
                    <div className="space-y-2">
                      {sourceLinksList.map((src) => (
                        <div
                          key={src.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-bold text-[11px] text-slate-900">
                              {src.platform}
                            </span>
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline truncate max-w-sm font-mono text-[11px]"
                            >
                              {src.url}
                            </a>
                            {src.notes && (
                              <span className="text-[10px] text-slate-500 italic truncate max-w-xs">
                                ({src.notes})
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleToggleSourceStatus(src.id)}
                              className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold cursor-pointer ${
                                src.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {src.isActive ? "Active" : "Inactive"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveSourceLink(src.id)}
                              className="p-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Public Source Form */}
                  <div className="p-3.5 rounded-2xl bg-emerald-50/40 border border-emerald-100 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700">Platform Name</label>
                      <input
                        type="text"
                        value={sourcePlatform}
                        onChange={(e) => setSourcePlatform(e.target.value)}
                        placeholder="e.g. Google Business Profile"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-[11px] font-bold text-slate-700">Public Source URL</label>
                      <input
                        type="text"
                        value={sourceUrl}
                        onChange={(e) => setSourceUrl(e.target.value)}
                        placeholder="https://maps.google.com/..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={handleAddSourceLink}
                        className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Plus size={13} /> Add Source Link
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Publishing Status
                    </label>
                    <select
                      value={formState.status}
                      onChange={(e) =>
                        setFormState({ ...formState, status: e.target.value as BusinessPublishStatus })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none"
                    >
                      <option value="PUBLISHED">PUBLISHED (Active on Directory)</option>
                      <option value="DRAFT">DRAFT (Hidden from Public)</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">
                      Verification Status
                    </label>
                    <select
                      value={formState.verificationStatus}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          verificationStatus: e.target.value as ConfluxBusiness["verificationStatus"],
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none"
                    >
                      <option value="UNVERIFIED">UNVERIFIED (Not yet verified)</option>
                      <option value="SUPPORTED">SUPPORTED (Verified Listing)</option>
                      <option value="PARTIALLY_SUPPORTED">PARTIALLY SUPPORTED</option>
                      <option value="INSUFFICIENT_EVIDENCE">INSUFFICIENT EVIDENCE</option>
                      <option value="DISPUTED">DISPUTED</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Verification Notes / Evidence Summary
                  </label>
                  <input
                    type="text"
                    value={formState.evidenceSummary}
                    onChange={(e) =>
                      setFormState({ ...formState, evidenceSummary: e.target.value })
                    }
                    placeholder="e.g. Identity supported by submission; trade license verified"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                {formError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2.5 shadow-sm">
                    <AlertCircle size={16} className="text-rose-600 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => {
                      setIsCreateModalOpen(false);
                      setEditingBusiness(null);
                      setFormError(null);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveBusiness}
                    disabled={isSaving}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-bold shadow-md shadow-blue-500/20 cursor-pointer transition-all flex items-center gap-2"
                  >
                    {isSaving && <Loader2 size={14} className="animate-spin" />}
                    {isSaving ? "Saving Details..." : editingBusiness ? "Save Changes" : "Register Business"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VERIFICATION MODAL */}
      <AnimatePresence>
        {verifyingBusiness && (
          <div className="fixed inset-0 z-[300] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full p-5 sm:p-8 space-y-6"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-lg tracking-[-0.02em]">
                  <ShieldCheck size={22} className="text-blue-600" /> Verify
                  Claim via Conflux Verify
                </div>
                <button
                  onClick={() => setVerifyingBusiness(null)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 text-xs space-y-1">
                  <div className="font-bold text-blue-900">
                    Target Entity: {verifyingBusiness.name}
                  </div>
                  <div className="font-mono text-blue-700">
                    {verifyingBusiness.confluxBusinessId}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Verification Claim Statement *
                  </label>
                  <textarea
                    rows={4}
                    value={verifyClaimStatement}
                    onChange={(e) => setVerifyClaimStatement(e.target.value)}
                    placeholder="Specify the factual claim to corroborate against statutory registers..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    required
                  />
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Conflux Verify deterministically assesses this claim against
                  primary statutory repositories (MCA, GSTIN, FSSAI, Clinical
                  Establishments, IAF CertSearch) and generates an authoritative
                  confidence score.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setVerifyingBusiness(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteVerification}
                  disabled={isVerifying}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2 cursor-pointer"
                >
                  {isVerifying
                    ? "Running Verify Engine..."
                    : "Corroborate & Ground"}{" "}
                  <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
        {/* ── SEO / GEO OPTIMIZATION INSPECTION MODAL ──────────── */}
        {inspectingSeoBiz && (() => {
          const opt = businessOptimizationEngine.optimizeBusiness(inspectingSeoBiz);
          const isIndexable = opt.indexability.isIndexable;
          const score = opt.indexability.indexabilityScore;

          return (
            <div className="fixed inset-0 z-[300] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full p-6 sm:p-8 space-y-6 my-8 max-h-[90vh] overflow-y-auto"
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
                        <Sparkles size={20} />
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold tracking-[-0.02em] text-slate-900">
                        SEO + GEO Optimization Dossier
                      </h3>
                    </div>
                    <div className="text-xs text-slate-500 font-mono flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-blue-700">{inspectingSeoBiz.name}</span>
                      <span>•</span>
                      <span>ID: {inspectingSeoBiz.confluxBusinessId}</span>
                      <span>•</span>
                      <span className="capitalize">{opt.geographicHierarchy.city}, {opt.geographicHierarchy.district}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setInspectingSeoBiz(null)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Indexability & Quality Score Banner */}
                <div className={`p-5 rounded-2xl border ${
                  isIndexable ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950' : 'bg-amber-50/80 border-amber-200 text-amber-950'
                } space-y-3`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {isIndexable ? (
                        <CheckCircle2 size={24} className="text-emerald-600 shrink-0" />
                      ) : (
                        <AlertCircle size={24} className="text-amber-600 shrink-0" />
                      )}
                      <div>
                        <div className="font-bold text-sm tracking-[-0.02em]">
                          {isIndexable ? 'Search & AI Indexable (Verified Authority)' : 'Quality Guardrail Active (Non-Indexable)'}
                        </div>
                        <div className="text-xs opacity-90">
                          {isIndexable
                            ? 'Entity data meets all authenticity, location completeness, and direct connect criteria.'
                            : 'Requires additional verified identity, physical address, or contact completeness before search indexing.'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <span className="px-3.5 py-1.5 rounded-xl font-mono font-black text-sm bg-white shadow-sm border border-slate-200">
                        Score: {score}/100
                      </span>
                    </div>
                  </div>

                  {opt.indexability.reasons.length > 0 && (
                    <div className="pt-2 border-t border-emerald-200/60 text-xs space-y-1">
                      <div className="font-bold font-mono text-[11px] uppercase tracking-wider text-emerald-800">
                        Indexability Drivers:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-emerald-900">
                        {opt.indexability.reasons.map((r, i) => (
                          <div key={i} className="flex items-center gap-1.5">
                            <Check size={12} className="text-emerald-600 shrink-0" /> {r}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {opt.indexability.issues.length > 0 && (
                    <div className="pt-2 border-t border-amber-200 text-xs space-y-1">
                      <div className="font-bold font-mono text-[11px] uppercase tracking-wider text-amber-800">
                        Quality Issues / Missing Requirements:
                      </div>
                      <div className="space-y-1 text-[11px] text-amber-900">
                        {opt.indexability.issues.map((issue, i) => (
                          <div key={i} className="flex items-center gap-1.5">
                            <AlertCircle size={12} className="text-amber-600 shrink-0" /> {issue}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Core Search & GEO Metadata */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold tracking-[-0.02em] uppercase text-slate-700 tracking-wider flex items-center gap-2">
                    <Globe size={14} className="text-blue-600" /> Core Search Engine & AI Retrieval Metadata
                  </h4>

                  <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                    <div>
                      <div className="flex justify-between text-slate-500 font-medium mb-1">
                        <span>Page Title (H1 Entity Target)</span>
                        <span className="font-mono">{opt.seoTitle.length} chars (Target: 50-70)</span>
                      </div>
                      <div className="font-bold text-slate-900 bg-white p-2.5 rounded-xl border border-slate-200">
                        {opt.seoTitle}
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-500 font-medium mb-1">
                        <span>Meta Description (Factual Summary)</span>
                        <span className="font-mono">{opt.metaDescription.length} chars (Target: 140-160)</span>
                      </div>
                      <div className="text-slate-800 bg-white p-2.5 rounded-xl border border-slate-200 leading-relaxed">
                        {opt.metaDescription}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <span className="text-slate-500 font-medium block mb-1">Canonical URL</span>
                        <a
                          href={opt.canonicalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline font-mono text-[11px] break-all block bg-white p-2 rounded-lg border border-slate-200"
                        >
                          {opt.canonicalUrl}
                        </a>
                      </div>

                      <div>
                        <span className="text-slate-500 font-medium block mb-1">Schema.org Subtype</span>
                        <div className="bg-white p-2 rounded-lg border border-slate-200 font-mono font-bold text-indigo-700">
                          {opt.schemaSubtype} (LocalBusiness)
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Query & Search Intent Mapping */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold tracking-[-0.02em] uppercase text-slate-700 tracking-wider flex items-center gap-2">
                    <Search size={14} className="text-blue-600" /> Grounded Search Intent & AI Query Mapping ({opt.queryIntents.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {opt.queryIntents.map((q, idx) => (
                      <span
                        key={idx}
                        className={`text-xs px-3 py-1.5 rounded-xl font-medium border flex items-center gap-1.5 ${
                          q.targetAudience === 'AI_AGENT'
                            ? 'bg-purple-50 text-purple-900 border-purple-200'
                            : 'bg-slate-50 text-slate-800 border-slate-200'
                        }`}
                      >
                        <span className="font-mono text-[10px] font-bold opacity-60">[{q.intentType}]</span>
                        &ldquo;{q.query}&rdquo;
                      </span>
                    ))}
                  </div>
                </div>

                {/* Factual Direct Answers (FAQs) Parity */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold tracking-[-0.02em] uppercase text-slate-700 tracking-wider flex items-center gap-2">
                      <HelpCircle size={14} className="text-blue-600" /> Factual FAQs & Direct Answers ({opt.faqItems.length})
                    </h4>
                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold">
                      100% Schema.org Parity
                    </span>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {opt.faqItems.map((faq) => (
                      <div key={faq.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                        <div className="font-bold text-slate-900 flex items-center justify-between">
                          <span>{faq.question}</span>
                          {faq.evidenceSource && (
                            <span className="text-[10px] font-mono font-medium text-slate-400">
                              {faq.evidenceSource}
                            </span>
                          )}
                        </div>
                        <p className="text-slate-600 leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Geographic Corridor & Internal Links */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold tracking-[-0.02em] uppercase text-slate-700 tracking-wider flex items-center gap-2">
                    <MapPin size={14} className="text-blue-600" /> Geographic Hierarchy & Internal Links
                  </h4>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <div className="font-mono text-[11px] text-slate-600">
                      Hierarchy: India &rarr; West Bengal &rarr; {opt.geographicHierarchy.district} &rarr; {opt.geographicHierarchy.city}
                      {opt.geographicHierarchy.postalCode ? ` (${opt.geographicHierarchy.postalCode})` : ''}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {opt.internalLinks.map((link, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-blue-700">
                          {link.anchorText}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Source Discrepancies (if any) */}
                {opt.sourceProvenanceConflicts.length > 0 && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                    <div className="font-bold flex items-center gap-1.5 uppercase font-mono text-[11px]">
                      <AlertCircle size={14} className="text-amber-700" /> Source Discrepancies Recorded:
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-[11px]">
                      {opt.sourceProvenanceConflicts.map((c, i) => (
                        <li key={i}><strong>{c.field}:</strong> {c.explanation}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Footer Controls */}
                <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 text-xs">
                  <div className="text-slate-400 font-mono text-[11px]">
                    Last Engine Optimization: {new Date(opt.lastOptimizedAt).toLocaleString()}
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/business/india/west-bengal/${opt.geographicHierarchy.district}/${opt.geographicHierarchy.city}/${inspectingSeoBiz.slug}`}
                      target="_blank"
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5 shadow-sm transition-all"
                    >
                      <ExternalLink size={14} /> Open Live Profile
                    </Link>
                    <button
                      onClick={() => setInspectingSeoBiz(null)}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

      {/* Business Customer Activity, Leads & Plan Entitlements Modal */}
      <BusinessValueModal
        business={activityBiz}
        isOpen={Boolean(activityBiz)}
        onClose={() => setActivityBiz(null)}
        isAdmin={true}
      />
      </div>
    </AdminShell>
  );
};
