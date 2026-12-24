// Conflux Platform — Community Post Engagement API (Hardened)
// Security Invariant: COMMENT requires verified Supabase Bearer JWT (prevents user impersonation).

import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'crypto';
import {
  setCorsHeaders,
  getSupabaseServiceClient,
  verifyBearerUser
} from '../../lib/serverAuth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'GET,POST,OPTIONS', 'Content-Type, Authorization, X-Device-Id');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const supabase = getSupabaseServiceClient();
    if (!supabase) {
      return res.status(500).json({ success: false, error: 'Server database configuration unavailable.' });
    }

    // ── GET: Retrieve Discussion Comments for a Contribution ─────────────────
    if (req.method === 'GET') {
      const { contributionId } = req.query;
      if (!contributionId || typeof contributionId !== 'string') {
        return res.status(400).json({ success: false, error: 'contributionId is required' });
      }

      const { data, error } = await supabase
        .from('community_contributions')
        .select('id, comments_count, trust_dossier')
        .eq('id', contributionId)
        .maybeSingle();

      if (error || !data) {
        return res.status(404).json({ success: false, error: 'Contribution not found' });
      }

      const comments = Array.isArray(data.trust_dossier?.comments) ? data.trust_dossier.comments : [];
      return res.status(200).json({
        success: true,
        contributionId,
        commentsCount: data.comments_count || comments.length,
        comments
      });
    }

    // ── POST: Rate, Help, or Comment ─────────────────────────────────────────
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const { action, contributionId, deviceId, rating, comment } = body || {};

      if (!contributionId || typeof contributionId !== 'string') {
        return res.status(400).json({ success: false, error: 'contributionId is required' });
      }

      const { data: contrib, error: fetchErr } = await supabase
        .from('community_contributions')
        .select('*')
        .eq('id', contributionId)
        .maybeSingle();

      if (fetchErr || !contrib) {
        return res.status(404).json({ success: false, error: 'Contribution not found' });
      }

      const dossier =
        contrib.trust_dossier && typeof contrib.trust_dossier === 'object'
          ? { ...contrib.trust_dossier }
          : {};

      // ── 1. RATING ACTION (1 rating per device) ──────────────────────────────
      if (action === 'RATE') {
        const starNum = Math.round(Number(rating));
        if (!Number.isFinite(starNum) || starNum < 1 || starNum > 5) {
          return res.status(400).json({ success: false, error: 'Rating must be between 1 and 5 stars.' });
        }
        if (!deviceId || typeof deviceId !== 'string' || deviceId.trim().length < 4) {
          return res.status(400).json({ success: false, error: 'Device identification is required.' });
        }

        const deviceRatings: Record<string, number> = { ...(dossier.deviceRatings || {}) };
        deviceRatings[deviceId.trim().slice(0, 100)] = starNum;

        const allRatings = Object.values(deviceRatings).map(Number);
        const ratingsCount = allRatings.length;
        const sum = allRatings.reduce((a, b) => a + b, 0);
        const averageRating = Number((sum / ratingsCount).toFixed(1));

        dossier.deviceRatings = deviceRatings;
        dossier.ratingsCount = ratingsCount;
        dossier.averageRating = averageRating;

        const { error: updateErr } = await supabase
          .from('community_contributions')
          .update({
            ratings_count: ratingsCount,
            average_rating: averageRating,
            trust_dossier: dossier,
            updated_at: new Date().toISOString()
          })
          .eq('id', contributionId);

        if (updateErr) {
          return res.status(500).json({ success: false, error: 'Failed to record rating.' });
        }

        return res.status(200).json({
          success: true,
          contributionId,
          ratingsCount,
          averageRating
        });
      }

      // ── 2. "HELPFUL" ACTION (1 click per device) ────────────────────────────
      if (action === 'HELPFUL') {
        if (!deviceId || typeof deviceId !== 'string' || deviceId.trim().length < 4) {
          return res.status(400).json({ success: false, error: 'Device identification is required.' });
        }

        const helpfulDevices: string[] = Array.isArray(dossier.helpfulDevices)
          ? [...dossier.helpfulDevices]
          : [];
        const cleanDev = deviceId.trim().slice(0, 100);

        if (!helpfulDevices.includes(cleanDev)) {
          helpfulDevices.push(cleanDev);
        }

        const helpfulCount = helpfulDevices.length;
        dossier.helpfulDevices = helpfulDevices;
        dossier.helpfulCount = helpfulCount;

        const { error: updateErr } = await supabase
          .from('community_contributions')
          .update({
            trust_dossier: dossier,
            updated_at: new Date().toISOString()
          })
          .eq('id', contributionId);

        if (updateErr) {
          return res.status(500).json({ success: false, error: 'Failed to record helpful vote.' });
        }

        return res.status(200).json({
          success: true,
          contributionId,
          helpfulCount
        });
      }

      // ── 3. DISCUSS ACTION (Requires verified Supabase JWT) ──────────────────
      if (action === 'COMMENT') {
        const authUser = await verifyBearerUser(req);
        if (!authUser) {
          return res.status(401).json({
            success: false,
            error: 'You must sign in with a verified Conflux account to comment.'
          });
        }

        const rawContent = comment?.content;
        if (!rawContent || typeof rawContent !== 'string' || rawContent.trim().length < 2) {
          return res.status(400).json({
            success: false,
            error: 'Comment content must be at least 2 characters.'
          });
        }

        const commentsList = Array.isArray(dossier.comments) ? [...dossier.comments] : [];
        const newComment = {
          id: `cmt_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
          contributionId,
          userId: authUser.id,
          userDisplayName: (authUser.fullName || authUser.email.split('@')[0] || 'Member').slice(0, 80),
          userAvatar: undefined,
          content: rawContent.trim().slice(0, 2000),
          createdAt: new Date().toISOString()
        };

        commentsList.push(newComment);
        dossier.comments = commentsList;
        const newCommentsCount = commentsList.length;

        const { error: updateErr } = await supabase
          .from('community_contributions')
          .update({
            comments_count: newCommentsCount,
            trust_dossier: dossier,
            updated_at: new Date().toISOString()
          })
          .eq('id', contributionId);

        if (updateErr) {
          return res.status(500).json({ success: false, error: 'Failed to post comment.' });
        }

        return res.status(201).json({
          success: true,
          contributionId,
          commentsCount: newCommentsCount,
          comment: newComment
        });
      }

      return res.status(400).json({ success: false, error: `Unsupported action: ${action}` });
    }

    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  } catch (err) {
    console.error('[CommunityInteractAPI] Fatal exception:', err);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
}
