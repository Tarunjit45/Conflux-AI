// Conflux Platform — Machine / AI Agent Graph Discovery API (Vercel Node ESM Safe)
// Queries public.businesses directly without fragile PostgREST FK joins.

import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  setCorsHeaders,
  getSupabaseServiceClient,
  getSupabaseAnonClient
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

  const supabase = getSupabaseServiceClient() || getSupabaseAnonClient();
  if (!supabase) {
    return res.status(500).json({ success: false, error: 'Database configuration unavailable.' });
  }

  const { q, district, city, category, service, verified_only, limit = '50' } = req.query;

  try {
    const numLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
    const { data: rows, error } = await supabase
      .from('businesses')
      .select(
        'id, conflux_business_id, slug, name, legal_name, category_id, category_name, services, landmark, description, short_summary, status, verification_status, verification_level, confidence_score, primary_registrar, evidence_summary, last_verified_at, storefront_photo_url, verification_breakdown'
      )
      .eq('status', 'PUBLISHED')
      .limit(200);

    if (error) {
      console.error('[graph/search] Supabase error:', error.message);
      return res.status(500).json({ success: false, error: 'Failed to query Conflux Business Graph.' });
    }

    let list = (rows || []).map((row: any) => {
      const vb = row.verification_breakdown && typeof row.verification_breakdown === 'object' ? row.verification_breakdown : {};
      const loc = vb.location || {};
      const cnt = vb.contact || {};
      return {
        conflux_business_id: row.conflux_business_id || row.id,
        slug: row.slug,
        name: row.name,
        legal_name: row.legal_name || row.name,
        description: row.description || '',
        category: {
          id: row.category_id || 'general',
          name: row.category_name || row.category_id || 'General'
        },
        services: Array.isArray(row.services) ? row.services : [],
        landmark: row.landmark || null,
        location: {
          district: loc.district || vb.district || '',
          city: loc.city || vb.city || '',
          locality: loc.locality || vb.locality || '',
          address: loc.fullAddress || vb.fullAddress || '',
          coordinates: {
            latitude: loc.latitude || null,
            longitude: loc.longitude || null
          }
        },
        contact: {
          phone: cnt.phone || vb.phone || null,
          whatsapp: cnt.whatsapp || vb.whatsapp || null,
          website: cnt.websiteUrl || vb.websiteUrl || null,
          booking_url: cnt.bookingUrl || vb.bookingUrl || null
        },
        verification: {
          status: row.verification_status || 'UNVERIFIED',
          confidence_score: Number(row.confidence_score) || 0,
          primary_registrar: row.primary_registrar || 'Pending review',
          evidence_summary: row.evidence_summary || '',
          last_verified_at: row.last_verified_at || null
        },
        storefront_photo_url: row.storefront_photo_url || null,
        canonical_profile_url: `https://www.confluxai.in/business/${row.slug}`
      };
    });

    // Merge verified public catalog baseline from CDN if Supabase does not yet hold those slugs
    try {
      const seenSlugs = new Set(list.map((b) => String(b.slug || '').toLowerCase()));
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2500);
      const staticRes = await fetch('https://www.confluxai.in/data/businesses.json', { signal: ctrl.signal });
      clearTimeout(timer);
      if (staticRes.ok) {
        const staticRows = await staticRes.json();
        if (Array.isArray(staticRows)) {
          for (const sb of staticRows) {
            if (!sb || sb.status !== 'PUBLISHED') continue;
            const slugKey = String(sb.slug || '').toLowerCase();
            if (!slugKey || seenSlugs.has(slugKey)) continue;
            seenSlugs.add(slugKey);
            const loc = sb.location || {};
            const cnt = sb.contact || {};
            list.push({
              conflux_business_id: sb.confluxBusinessId || sb.id,
              slug: sb.slug,
              name: sb.name,
              legal_name: sb.legalName || sb.name,
              description: sb.description || '',
              category: {
                id: sb.categoryId || 'general',
                name: sb.categoryName || sb.categoryId || 'General'
              },
              services: Array.isArray(sb.services) ? sb.services : [],
              landmark: sb.landmark || null,
              location: {
                district: loc.district || '',
                city: loc.city || '',
                locality: loc.locality || '',
                address: loc.fullAddress || '',
                coordinates: {
                  latitude: loc.latitude || null,
                  longitude: loc.longitude || null
                }
              },
              contact: {
                phone: cnt.phone || null,
                whatsapp: cnt.whatsapp || null,
                website: cnt.websiteUrl || null,
                booking_url: cnt.bookingUrl || null
              },
              verification: {
                status: sb.verificationStatus || 'UNVERIFIED',
                confidence_score: Number(sb.confidenceScore) || 0,
                primary_registrar: sb.primaryRegistrar || 'Unclaimed public listing',
                evidence_summary: sb.evidenceSummary || '',
                last_verified_at: sb.lastVerifiedAt || null
              },
              storefront_photo_url: sb.storefrontPhotoUrl || null,
              canonical_profile_url: `https://www.confluxai.in/business/${sb.slug}`
            });
          }
        }
      }
    } catch {
      // Safe fallback: continue with Supabase rows only
    }

    if (q && typeof q === 'string') {
      const needle = q.toLowerCase().trim();
      list = list.filter((b) =>
        [
          b.name,
          b.description,
          b.category.id,
          b.category.name,
          b.location.city,
          b.location.district,
          b.landmark || '',
          b.services.join(' '),
          b.conflux_business_id
        ]
          .join(' ')
          .toLowerCase()
          .includes(needle)
      );
    }

    if (district && typeof district === 'string') {
      const d = district.toLowerCase().trim();
      list = list.filter((b) => b.location.district.toLowerCase() === d);
    }
    if (city && typeof city === 'string') {
      const c = city.toLowerCase().trim();
      list = list.filter((b) => b.location.city.toLowerCase() === c);
    }
    if (category && typeof category === 'string') {
      const cat = category.toLowerCase().trim();
      list = list.filter(
        (b) => b.category.id.toLowerCase().includes(cat) || b.category.name.toLowerCase().includes(cat)
      );
    }
    if (service && typeof service === 'string') {
      const svc = service.toLowerCase().trim();
      list = list.filter((b) => b.services.some((s: string) => s.toLowerCase().includes(svc)));
    }
    if (verified_only === 'true' || verified_only === '1') {
      list = list.filter((b) => b.verification.status === 'SUPPORTED');
    }

    list.sort((a, b) => b.verification.confidence_score - a.verification.confidence_score);
    const sliced = list.slice(0, numLimit);

    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({
      success: true,
      meta: {
        total_results: sliced.length,
        graph_node_type: 'CONFLUX_VERIFIED_LOCAL_BUSINESS',
        api_version: 'v1'
      },
      data: sliced
    });
  } catch (err) {
    console.error('[graph/search] Exception:', err);
    return res.status(500).json({ success: false, error: 'Failed to query Conflux Business Graph.' });
  }
}
