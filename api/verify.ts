// Conflux Verify API — Vercel Node ESM Safe Evidence Lookup
// Queries authoritative records in Supabase directly (zero transitive .ts imports).
// Never fabricates verification results: returns INSUFFICIENT_EVIDENCE when no docket record is on file.

import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  setCorsHeaders,
  getSupabaseServiceClient,
  getSupabaseAnonClient
} from '../lib/serverAuth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'OPTIONS,POST', 'Content-Type, Authorization');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Use POST.' });
  }

  const startTime = Date.now();

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { entityName, claimText } = body || {};

    if (!entityName || typeof entityName !== 'string' || entityName.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Invalid entity name. Minimum 2 characters required.'
      });
    }

    if (!claimText || typeof claimText !== 'string' || claimText.trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: 'Invalid claim text. Minimum 5 characters required.'
      });
    }

    const cleanName = entityName.trim().slice(0, 200);
    const cleanClaim = claimText.trim().slice(0, 1000);
    const supabase = getSupabaseServiceClient() || getSupabaseAnonClient();

    let matchedBiz: any = null;
    if (supabase) {
      const { data } = await supabase
        .from('businesses')
        .select(
          'id, slug, name, legal_name, verification_status, verification_level, confidence_score, primary_registrar, evidence_summary, last_verified_at'
        )
        .eq('status', 'PUBLISHED')
        .ilike('name', `%${cleanName.replace(/[%_]/g, '')}%`)
        .limit(1);

      if (data && data.length > 0) {
        matchedBiz = data[0];
      }
    }

    const isSupported = Boolean(matchedBiz && matchedBiz.verification_status === 'SUPPORTED');
    const result = matchedBiz
      ? {
          entityName: matchedBiz.name,
          claimText: cleanClaim,
          status: matchedBiz.verification_status || 'UNVERIFIED',
          confidenceScore: Number(matchedBiz.confidence_score) || 0,
          verificationLevel: matchedBiz.verification_level || 'BASIC',
          primaryRegistrar: matchedBiz.primary_registrar || 'Conflux Directory Docket',
          explanation:
            matchedBiz.evidence_summary ||
            `Matched published Conflux profile "${matchedBiz.name}" (${matchedBiz.verification_status}).`,
          profileUrl: `https://www.confluxai.in/business/${matchedBiz.slug}`,
          isIndexable: isSupported,
          lastVerifiedAt: matchedBiz.last_verified_at || null,
          limitations: isSupported
            ? ['Verification reflects the last manual registrar review date on file.']
            : ['Statutory evidence has not yet been fully confirmed for this listing.']
        }
      : {
          entityName: cleanName,
          claimText: cleanClaim,
          status: 'INSUFFICIENT_EVIDENCE',
          confidenceScore: 0,
          verificationLevel: 'UNVERIFIED',
          primaryRegistrar: null,
          explanation: `No published Conflux statutory docket was found for "${cleanName}". Submit the business for manual review via /pricing to establish verified evidence.`,
          isIndexable: false,
          limitations: [
            'Automated lookup checks published Conflux statutory records only.',
            'Submit official registration documentation (GSTIN, Trade License, Udyam, or MCA) for review.'
          ]
        };

    return res.status(200).json({
      success: true,
      result,
      durationMs: Date.now() - startTime
    });
  } catch (err) {
    console.error('[api/verify] Error:', err);
    return res.status(500).json({
      success: false,
      error: 'Internal verification engine error.',
      durationMs: Date.now() - startTime
    });
  }
}
