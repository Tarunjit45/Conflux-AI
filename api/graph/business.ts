// Conflux Platform — Machine / AI Agent Single Business Entity API (Vercel Node ESM Safe)
// Queries public.businesses directly without fragile PostgREST FK joins.

import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  setCorsHeaders,
  getSupabaseServiceClient,
  getSupabaseAnonClient,
  verifyBearerUser
} from '../../lib/serverAuth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'GET,OPTIONS', 'Content-Type, Authorization, X-Api-Key');
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Use GET.' });
  }

  const { id, slug } = req.query;
  const target = (id || slug || '').toString().trim();

  if (!target || target.length > 160) {
    return res.status(400).json({ success: false, error: 'Missing business id or slug parameter.' });
  }

  const supabase = getSupabaseServiceClient() || getSupabaseAnonClient();
  if (!supabase) {
    return res.status(500).json({ success: false, error: 'Database configuration unavailable.' });
  }

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(target);
    const selectCols =
      'id, owner_id, conflux_business_id, slug, name, legal_name, business_type, category_id, category_name, services, landmark, description, short_summary, status, claim_status, verification_status, verification_level, confidence_score, primary_registrar, evidence_summary, last_verified_at, storefront_photo_url, verification_breakdown';

    let row: any = null;
    if (isUuid) {
      const { data } = await supabase.from('businesses').select(selectCols).eq('id', target).maybeSingle();
      row = data;
    } else {
      const { data: bySlug } = await supabase.from('businesses').select(selectCols).eq('slug', target).maybeSingle();
      if (bySlug) {
        row = bySlug;
      } else {
        const { data: byCode } = await supabase
          .from('businesses')
          .select(selectCols)
          .eq('conflux_business_id', target)
          .maybeSingle();
        row = byCode;
      }
    }

    if (!row) {
      return res.status(404).json({ success: false, error: `Business "${target}" not found in Conflux Graph.` });
    }

    if (row.status !== 'PUBLISHED') {
      const authUser = await verifyBearerUser(req);
      const allowed = authUser && (authUser.role === 'ADMIN' || row.owner_id === authUser.id);
      if (!allowed) {
        return res.status(404).json({ success: false, error: `Business "${target}" not found in Conflux Graph.` });
      }
    }

    const vb = row.verification_breakdown && typeof row.verification_breakdown === 'object' ? row.verification_breakdown : {};
    const loc = vb.location || {};
    const cnt = vb.contact || {};
    const profileUrl = `https://www.confluxai.in/business/${row.slug}`;

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      '@id': profileUrl,
      identifier: row.conflux_business_id || row.id,
      name: row.name,
      legalName: row.legal_name || row.name,
      description: row.description || '',
      url: cnt.websiteUrl || profileUrl,
      telephone: cnt.phone || vb.phone || '',
      address: {
        '@type': 'PostalAddress',
        streetAddress: loc.fullAddress || vb.fullAddress || '',
        addressLocality: loc.city || vb.city || '',
        addressRegion: loc.district || vb.district || '',
        addressCountry: 'IN',
        postalCode: loc.postalCode || ''
      }
    };

    return res.status(200).json({
      success: true,
      meta: {
        conflux_business_id: row.conflux_business_id || row.id,
        canonical_url: profileUrl,
        graph_node_type: 'CONFLUX_VERIFIED_LOCAL_BUSINESS',
        last_synced_at: new Date().toISOString()
      },
      data: {
        conflux_business_id: row.conflux_business_id || row.id,
        slug: row.slug,
        name: row.name,
        legal_name: row.legal_name || row.name,
        business_type: row.business_type,
        category: {
          id: row.category_id,
          name: row.category_name || row.category_id
        },
        services: row.services || [],
        landmark: row.landmark || null,
        description: row.description,
        short_summary: row.short_summary,
        publishing_status: row.status,
        claim_status: row.claim_status,
        storefront_photo_url: row.storefront_photo_url || null,
        trust_dossier: {
          verification_status: row.verification_status,
          verification_level: row.verification_level,
          confidence_score: Number(row.confidence_score) || 0,
          primary_registrar: row.primary_registrar || 'Pending review',
          evidence_summary: row.evidence_summary || '',
          last_verified_at: row.last_verified_at || null
        },
        location: loc,
        contact: cnt,
        json_ld: jsonLd
      }
    });
  } catch (err) {
    console.error('[graph/business] Exception:', err);
    return res.status(500).json({ success: false, error: 'Internal server error.' });
  }
}
