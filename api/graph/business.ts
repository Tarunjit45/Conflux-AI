// Conflux Platform — Machine / AI Agent Single Business Entity API (Vercel Node ESM Safe)
// Queries public.businesses directly via Supabase (zero transitive browser/.ts imports).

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
      'id, owner_id, conflux_business_id, slug, name, legal_name, business_type, category_id, category_name, services, landmark, description, short_summary, status, claim_status, verification_status, verification_level, confidence_score, primary_registrar, evidence_summary, last_verified_at, business_locations(district, city, locality, full_address, postal_code, latitude, longitude), business_contacts(phone, whatsapp, website_url, booking_url), business_operating_hours(day_of_week, opens_at, closes_at, is_closed)';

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

    const loc = Array.isArray(row.business_locations) ? row.business_locations[0] : row.business_locations || {};
    const cnt = Array.isArray(row.business_contacts) ? row.business_contacts[0] : row.business_contacts || {};
    const hours = Array.isArray(row.business_operating_hours) ? row.business_operating_hours : [];
    const profileUrl = `https://confluxai.in/business/${row.slug}`;

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      '@id': profileUrl,
      identifier: row.conflux_business_id || row.id,
      name: row.name,
      legalName: row.legal_name || row.name,
      description: row.description || '',
      url: cnt.website_url || profileUrl,
      telephone: cnt.phone || '',
      address: {
        '@type': 'PostalAddress',
        streetAddress: loc.full_address || '',
        addressLocality: loc.city || '',
        addressRegion: loc.district || '',
        addressCountry: 'IN',
        postalCode: loc.postal_code || ''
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
        operating_hours: hours,
        json_ld: jsonLd
      }
    });
  } catch (err) {
    console.error('[graph/business] Exception:', err);
    return res.status(500).json({ success: false, error: 'Internal server error.' });
  }
}
