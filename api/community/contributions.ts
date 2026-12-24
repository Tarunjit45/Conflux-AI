// Conflux Platform — Production Community Contributions & Feed API (Hardened)
// Security Invariant: Moderation PATCH requires ADMIN auth; POST never trusts client-supplied badge/verified flags.

import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'crypto';
import {
  setCorsHeaders,
  getSupabaseServiceClient,
  getSupabaseAnonClient,
  requireAdmin
} from '../../lib/serverAuth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'GET,POST,PATCH,OPTIONS', 'Content-Type, Authorization, X-Api-Key');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // ── GET: Query Community Feed ──────────────────────────────────────────────
  if (req.method === 'GET') {
    const supabase = getSupabaseAnonClient() || getSupabaseServiceClient();
    if (!supabase) {
      return res.status(500).json({ success: false, error: 'Database unavailable.' });
    }

    try {
      const { locality, status = 'PUBLISHED', type, businessId, placeId, authorId, limit = 50 } = req.query;
      const isAdmin = status !== 'PUBLISHED' ? await requireAdmin(req) : false;

      let query = supabase
        .from('community_contributions')
        .select('*')
        .order('created_at', { ascending: false });

      if (locality && typeof locality === 'string' && locality.trim()) {
        query = query.ilike('locality', locality.toLowerCase().trim());
      }

      // Only admins can list non-PUBLISHED contributions
      if (status && typeof status === 'string' && isAdmin) {
        if (status !== 'ALL') query = query.eq('status', status);
      } else {
        query = query.eq('status', 'PUBLISHED');
      }

      if (type && typeof type === 'string') {
        query = query.eq('type', type);
      }
      if (businessId && typeof businessId === 'string') {
        query = query.eq('business_id', businessId);
      }
      if (placeId && typeof placeId === 'string') {
        query = query.eq('place_id', placeId);
      }
      if (authorId && typeof authorId === 'string') {
        query = query.eq('author_id', authorId);
      }

      const numLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
      query = query.limit(numLimit);

      const { data, error } = await query;
      if (error) {
        console.error('[API community/contributions] Query error:', error);
        return res.status(500).json({ success: false, error: 'Failed to load community feed.' });
      }

      return res.status(200).json({
        success: true,
        count: data?.length || 0,
        contributions: data || []
      });
    } catch (err) {
      console.error('[API community/contributions] GET exception:', err);
      return res.status(500).json({ success: false, error: 'Internal server error fetching community feed.' });
    }
  }

  // ── POST: Create Community Contribution ────────────────────────────────────
  if (req.method === 'POST') {
    const supabase = getSupabaseServiceClient() || getSupabaseAnonClient();
    if (!supabase) {
      return res.status(500).json({ success: false, error: 'Database unavailable.' });
    }

    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const {
        type,
        title,
        content,
        locality,
        author,
        businessRef,
        placeRef,
        eventRef,
        media,
        externalPostUrl,
        category,
        provenance
      } = body || {};

      if (!title || typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ success: false, error: 'Contribution title must be at least 3 characters.' });
      }
      if (!content || typeof content !== 'string' || content.trim().length < 10) {
        return res.status(400).json({ success: false, error: 'Contribution content must be at least 10 characters.' });
      }
      if (!locality || typeof locality !== 'string' || locality.trim().length < 2) {
        return res.status(400).json({ success: false, error: 'Locality is required.' });
      }
      if (!author || !author.id || !author.displayName) {
        return res.status(400).json({ success: false, error: 'Author identification is required.' });
      }

      // Never trust client-supplied badge/reputation/status — only verified admins can auto-publish
      const isAdmin = await requireAdmin(req);
      const finalStatus = isAdmin ? 'PUBLISHED' : 'PENDING_MODERATION';
      const safeProvenance = isAdmin ? provenance || 'OFFICIAL_NOTICE' : 'FIRST_HAND_CITIZEN';
      const safeVerificationState = isAdmin ? 'OFFICIALLY_VERIFIED' : 'UNVERIFIED';

      const contributionId = `cnt_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      const localityNorm = locality.toLowerCase().trim();
      const now = new Date().toISOString();

      const row = {
        id: contributionId,
        type: type || 'UPDATE',
        title: title.trim().slice(0, 200),
        content: content.trim().slice(0, 5000),
        locality: localityNorm,
        author_id: String(author.id).slice(0, 120),
        author_display_name: String(author.displayName).trim().slice(0, 80),
        author_avatar_url: author.avatarUrl || null,
        author_locality: author.locality || localityNorm,
        author_badge: isAdmin ? 'TRUSTED_CONTRIBUTOR' : 'LOCAL_CONTRIBUTOR',
        business_id: businessRef?.id || null,
        business_name: businessRef?.name || null,
        business_slug: businessRef?.slug || null,
        business_category: businessRef?.category || null,
        place_id: placeRef?.id || null,
        place_name: placeRef?.name || null,
        place_category: placeRef?.category || null,
        event_ref: eventRef || null,
        media: Array.isArray(media) ? media.slice(0, 6) : [],
        external_post_url: externalPostUrl ? String(externalPostUrl).trim().slice(0, 500) : null,
        category: category ? String(category).trim().slice(0, 60) : 'General Local',
        provenance: safeProvenance,
        source_name: isAdmin
          ? 'Official public authority communication'
          : `Direct citizen observation by ${String(author.displayName).trim().slice(0, 80)}`,
        source_url: externalPostUrl ? String(externalPostUrl).trim().slice(0, 500) : null,
        verification_state: safeVerificationState,
        trust_dossier: {
          whatWeKnow: title.trim().slice(0, 200),
          whyWeKnowIt: `Contributed as ${type || 'UPDATE'} by ${String(author.displayName).trim().slice(0, 80)} (${localityNorm}).`,
          source: isAdmin ? 'Official notice' : `Observation by ${String(author.displayName).trim().slice(0, 80)}`,
          lastCheckedDate: now.split('T')[0],
          whatCommunitySays: 'Initial contribution recorded on Conflux network.',
          whatRemainsUncertain: isAdmin ? 'None reported.' : 'Community corroboration is ongoing.'
        },
        confirmations_count: 0,
        disputes_count: 0,
        ratings_count: 0,
        average_rating: 0,
        comments_count: 0,
        status: finalStatus,
        created_at: now,
        updated_at: now,
        last_checked_at: now
      };

      const { data, error } = await supabase
        .from('community_contributions')
        .insert([row])
        .select()
        .single();

      if (error) {
        console.error('[API community/contributions] Insert error:', error);
        return res.status(500).json({ success: false, error: "We couldn't publish this right now. Please try again." });
      }

      return res.status(201).json({
        success: true,
        contribution: data || row,
        queuedForModeration: finalStatus === 'PENDING_MODERATION'
      });
    } catch (err) {
      console.error('[API community/contributions] POST exception:', err);
      return res.status(500).json({ success: false, error: "We couldn't publish this right now. Please try again." });
    }
  }

  // ── PATCH: Moderate Contribution Status (ADMIN ONLY) ───────────────────────
  if (req.method === 'PATCH') {
    const isAdmin = await requireAdmin(req);
    if (!isAdmin) {
      return res.status(403).json({ success: false, error: 'Forbidden: admin authentication required for moderation.' });
    }

    const supabase = getSupabaseServiceClient();
    if (!supabase) {
      return res.status(500).json({ success: false, error: 'Server service role key is not configured.' });
    }

    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const { id, status, verificationState } = body || {};

      if (!id || typeof id !== 'string') {
        return res.status(400).json({ success: false, error: 'Contribution id is required.' });
      }

      const updates: Record<string, any> = { updated_at: new Date().toISOString() };
      if (status) updates.status = status;
      if (verificationState) updates.verification_state = verificationState;

      const { data, error } = await supabase
        .from('community_contributions')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return res.status(500).json({ success: false, error: error.message });
      }

      return res.status(200).json({ success: true, contribution: data });
    } catch {
      return res.status(500).json({ success: false, error: 'Internal error updating contribution.' });
    }
  }

  return res.status(405).json({ success: false, error: 'Method Not Allowed' });
}
