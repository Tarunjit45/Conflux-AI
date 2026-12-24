// Conflux Platform — Protected Admin / Owner Business Entity Update API
// Security Invariant: Strictly requires verified ADMIN JWT, CONFLUX_ADMIN_API_KEY, or matching business owner JWT.

import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  setCorsHeaders,
  getSupabaseServiceClient,
  verifyBearerUser,
  verifyInternalApiKey
} from '../../lib/serverAuth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'POST,OPTIONS', 'Content-Type, Authorization, X-Api-Key');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Use POST.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { id, updates } = body || {};

    if (!id || typeof id !== 'string' || id.length > 120) {
      return res.status(400).json({ success: false, error: 'Missing or invalid business id.' });
    }

    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({ success: false, error: 'Missing updates object.' });
    }

    // 1. Authenticate caller (API key OR Supabase JWT)
    const isInternalKey = verifyInternalApiKey(req);
    const authUser = isInternalKey ? null : await verifyBearerUser(req);
    const isAdmin = isInternalKey || Boolean(authUser && authUser.role === 'ADMIN');

    if (!isAdmin && !authUser) {
      return res.status(401).json({ success: false, error: 'Authentication required.' });
    }

    const supabase = getSupabaseServiceClient();
    if (!supabase) {
      return res.status(500).json({ success: false, error: 'Server service role key is not configured.' });
    }

    // 2. Locate target business safely using parameterized exact matching (no raw .or() interpolation)
    const cleanId = id.trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(cleanId);

    let existingBiz: any = null;
    if (isUuid) {
      const { data } = await supabase.from('businesses').select('id, owner_id').eq('id', cleanId).maybeSingle();
      existingBiz = data;
    } else {
      const { data: byCode } = await supabase
        .from('businesses')
        .select('id, owner_id')
        .eq('conflux_business_id', cleanId)
        .maybeSingle();
      if (byCode) {
        existingBiz = byCode;
      } else {
        const { data: bySlug } = await supabase
          .from('businesses')
          .select('id, owner_id')
          .eq('slug', cleanId)
          .maybeSingle();
        existingBiz = bySlug;
      }
    }

    if (!existingBiz) {
      return res.status(404).json({ success: false, error: 'Business not found.' });
    }

    // 3. Enforce authorization: non-admin users may only update their own business
    if (!isAdmin && existingBiz.owner_id !== authUser!.id) {
      return res.status(403).json({ success: false, error: 'Forbidden: you do not own this business.' });
    }

    // 4. Build allowlisted update payload (verification/publishing status fields restricted to ADMIN only)
    const payload: Record<string, any> = { updated_at: new Date().toISOString() };
    if (updates.name) payload.name = String(updates.name).slice(0, 200);
    if (updates.legalName !== undefined) payload.legal_name = String(updates.legalName).slice(0, 200);
    if (updates.businessType) payload.business_type = updates.businessType;
    if (updates.categoryId) payload.category_id = updates.categoryId;
    if (updates.categoryName) payload.category_name = updates.categoryName;
    if (Array.isArray(updates.services)) payload.services = updates.services;
    if (updates.landmark !== undefined) payload.landmark = updates.landmark;
    if (updates.description) payload.description = String(updates.description).slice(0, 5000);
    if (updates.shortSummary !== undefined) payload.short_summary = String(updates.shortSummary).slice(0, 500);

    if (isAdmin) {
      if (updates.status) {
        payload.status = updates.status;
        payload.is_indexable = updates.status === 'PUBLISHED';
      }
      if (updates.claimStatus) payload.claim_status = updates.claimStatus;
      if (updates.verificationStatus) payload.verification_status = updates.verificationStatus;
      if (updates.verificationLevel) payload.verification_level = updates.verificationLevel;
      if (updates.confidenceScore !== undefined) payload.confidence_score = updates.confidenceScore;
      if (updates.primaryRegistrar) payload.primary_registrar = updates.primaryRegistrar;
      if (updates.evidenceSummary) payload.evidence_summary = updates.evidenceSummary;
      if (updates.lastVerifiedAt) payload.last_verified_at = updates.lastVerifiedAt;
    }

    const primaryImage =
      updates.storefrontPhotoUrl ||
      updates.media?.find((m: any) => m.mediaType === 'IMAGE' && m.status !== 'INACTIVE')?.url;
    if (primaryImage) {
      payload.storefront_photo_url = primaryImage;
    }

    if (isAdmin && (updates.verificationBreakdown || updates.media || updates.socialLinks || updates.sourceLinks)) {
      payload.verification_breakdown = {
        ...(updates.verificationBreakdown || {}),
        ...(updates.media ? { media: updates.media } : {}),
        ...(updates.socialLinks ? { socialLinks: updates.socialLinks } : {}),
        ...(updates.sourceLinks ? { sourceLinks: updates.sourceLinks } : {})
      };
    }

    const { data, error } = await supabase
      .from('businesses')
      .update(payload)
      .eq('id', existingBiz.id)
      .select('id');

    if (error) {
      console.warn('[business-update] Supabase update warning:', error.message);
      return res.status(500).json({ success: false, error: 'Database update failed.' });
    }

    return res.status(200).json({
      success: true,
      id: existingBiz.id,
      updated_rows: data?.length || 0,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    console.error('[business-update] Error:', err);
    return res.status(500).json({
      success: false,
      error: 'Internal server error while updating business entity.'
    });
  }
}
