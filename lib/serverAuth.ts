// Conflux Platform — Shared Server-Side Auth, CORS, Pricing & Fulfillment Utilities
// Used by Vercel serverless functions under api/ without adding extra functions (stays within Hobby 12-function limit).

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import crypto from 'crypto';

const DEFAULT_ALLOWED_ORIGINS = [
  'https://confluxai.in',
  'https://www.confluxai.in',
  'http://localhost:3000',
  'http://localhost:5173'
];

export type ServerOrderType = 'VERIFICATION' | 'SUBSCRIPTION';
export type ServerPlanTier = 'VERIFIED_GROWTH' | 'REGIONAL_SCALE' | 'ENTERPRISE';
export type ServerBillingCycle = 'MONTHLY' | 'ANNUAL';

export interface OrderPricingSpec {
  orderType: ServerOrderType;
  planTier?: ServerPlanTier;
  billingCycle: ServerBillingCycle;
  amountInr: number;
  durationDays: number;
  label: string;
}

/**
 * Authoritative server-side price catalog (NEVER trust client-supplied prices).
 */
export const SERVER_PLAN_CATALOG: Record<
  string,
  { monthlyAmountInr: number; annualAmountInr: number; name: string }
> = {
  VERIFIED_GROWTH: {
    monthlyAmountInr: 1499,
    annualAmountInr: 14990,
    name: 'Verified Growth Partner'
  },
  REGIONAL_SCALE: {
    monthlyAmountInr: 3499,
    annualAmountInr: 34990,
    name: 'Regional Scale'
  },
  ENTERPRISE: {
    monthlyAmountInr: 9999,
    annualAmountInr: 99990,
    name: 'Custom Enterprise'
  }
};

export const VERIFICATION_FEE_INR = 499.0;

export function resolveOrderPricing(input: {
  orderType?: string;
  planTier?: string;
  billingCycle?: string;
}): OrderPricingSpec | null {
  const orderType = (input.orderType || 'VERIFICATION').toUpperCase();
  if (orderType === 'VERIFICATION') {
    return {
      orderType: 'VERIFICATION',
      billingCycle: 'ANNUAL',
      amountInr: VERIFICATION_FEE_INR,
      durationDays: 365,
      label: 'Conflux Verified 1-Year Review Fee'
    };
  }

  if (orderType === 'SUBSCRIPTION') {
    const planTier = (input.planTier || '').toUpperCase() as ServerPlanTier;
    const plan = SERVER_PLAN_CATALOG[planTier];
    if (!plan) return null;

    const billingCycle: ServerBillingCycle =
      (input.billingCycle || 'ANNUAL').toUpperCase() === 'MONTHLY' ? 'MONTHLY' : 'ANNUAL';

    const amountInr = billingCycle === 'ANNUAL' ? plan.annualAmountInr : plan.monthlyAmountInr;
    const durationDays = billingCycle === 'ANNUAL' ? 365 : 30;
    return {
      orderType: 'SUBSCRIPTION',
      planTier,
      billingCycle,
      amountInr,
      durationDays,
      label: `${plan.name} (${billingCycle === 'ANNUAL' ? 'Annual' : 'Monthly'})`
    };
  }

  return null;
}

export function generateSecureOrderId(prefix: 'cfx_verify' | 'cfx_sub'): string {
  const rand = crypto.randomBytes(6).toString('hex');
  return `${prefix}_${Date.now()}_${rand}`;
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getAllowedOrigin(req: VercelRequest): string | null {
  const origin = req.headers.origin;
  if (!origin || typeof origin !== 'string') return null;
  if (DEFAULT_ALLOWED_ORIGINS.includes(origin)) return origin;
  if (process.env.APP_URL && origin === process.env.APP_URL.replace(/\/+$/, '')) return origin;
  // Allow Vercel preview deployments for this project
  if (/^https:\/\/conflux-ai[a-z0-9-]*\.vercel\.app$/i.test(origin)) return origin;
  return null;
}

/**
 * Sets strict CORS headers without pairing wildcard '*' with Allow-Credentials: true.
 */
export function setCorsHeaders(
  req: VercelRequest,
  res: VercelResponse,
  methods: string,
  allowHeaders: string = 'Content-Type, Authorization, X-Api-Key, X-Device-Id'
): void {
  const allowedOrigin = getAllowedOrigin(req);
  if (allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Vary', 'Origin');
  } else {
    // Same-origin / non-browser callers still succeed; untrusted cross-origin browsers are blocked
    res.setHeader('Access-Control-Allow-Origin', 'https://confluxai.in');
  }
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', allowHeaders);
}

export function getSupabaseUrl(): string | null {
  const raw = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  return raw ? raw.replace(/\/+$/, '') : null;
}

/**
 * Returns a Supabase client using ONLY the privileged service role key.
 * Returns null if the service role key is not configured (never silently downgrades to anon).
 */
export function getSupabaseServiceClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SERVICE_KEY ||
    process.env.SUPABASE_SECRET_KEY;

  if (!url || !serviceKey || serviceKey.length < 40) return null;

  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export function getSupabaseAnonClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export interface VerifiedServerUser {
  id: string;
  email: string;
  role: string;
  fullName?: string;
}

/**
 * Verifies a Supabase Bearer JWT against GoTrue and looks up the authoritative role from public.profiles.
 * Never trusts client-supplied user_metadata.role or email prefixes alone.
 */
export async function verifyBearerUser(req: VercelRequest): Promise<VerifiedServerUser | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const client = getSupabaseServiceClient() || getSupabaseAnonClient();
  if (!client) return null;

  try {
    const { data, error } = await client.auth.getUser(token);
    if (error || !data?.user) return null;

    let role = 'USER';
    let fullName: string | undefined = data.user.user_metadata?.full_name;

    const { data: profile } = await client
      .from('profiles')
      .select('role, full_name')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profile?.role) {
      role = String(profile.role).toUpperCase();
    }
    if (profile?.full_name) {
      fullName = profile.full_name;
    }

    return {
      id: data.user.id,
      email: (data.user.email || '').toLowerCase(),
      role,
      fullName
    };
  } catch {
    return null;
  }
}

export function verifyInternalApiKey(req: VercelRequest): boolean {
  const provided =
    (typeof req.headers['x-api-key'] === 'string' && req.headers['x-api-key']) ||
    (typeof req.headers['x-internal-key'] === 'string' && req.headers['x-internal-key']) ||
    '';

  if (!provided) return false;

  const expectedKeys = [
    process.env.CONFLUX_ADMIN_API_KEY,
    process.env.INTERNAL_API_SECRET
  ].filter((k): k is string => Boolean(k && k.length >= 16));

  return expectedKeys.some((expected) => timingSafeEqualStr(provided, expected));
}

export async function requireAdmin(req: VercelRequest): Promise<boolean> {
  if (verifyInternalApiKey(req)) return true;
  const user = await verifyBearerUser(req);
  return Boolean(user && user.role === 'ADMIN');
}

/**
 * Idempotently activates a paid commercial subscription in Supabase after payment confirmation.
 * Works with both public.business_subscriptions (if provisioned) and businesses.verification_breakdown.subscription.
 */
export async function activateSubscriptionForOrder(
  supabase: SupabaseClient,
  order: any,
  paymentReference?: string
): Promise<{ activated: boolean; plan?: string; billingCycle?: string; expiresAt?: string; reason?: string }> {
  const meta = order?.evidence_payload?.orderMeta;
  const isSubscription =
    meta?.orderType === 'SUBSCRIPTION' ||
    String(order?.order_id || '').startsWith('cfx_sub_');

  if (!isSubscription) {
    return { activated: false, reason: 'NOT_SUBSCRIPTION_ORDER' };
  }

  const planTier = (meta?.planTier || 'VERIFIED_GROWTH').toUpperCase();
  const billingCycle: ServerBillingCycle =
    (meta?.billingCycle || 'ANNUAL').toUpperCase() === 'MONTHLY' ? 'MONTHLY' : 'ANNUAL';
  const durationDays = Number(meta?.durationDays) || (billingCycle === 'ANNUAL' ? 365 : 30);
  const amountInr = Number(order?.amount_inr) || 0;

  // Locate target business row by UUID or slug
  let businessId: string | null = order?.business_id || null;
  let existingBreakdown: Record<string, any> = {};

  const isUuid = (val?: string | null) =>
    Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));

  try {
    let bizRow: any = null;
    if (isUuid(businessId)) {
      const { data } = await supabase
        .from('businesses')
        .select('id, verification_breakdown')
        .eq('id', businessId)
        .maybeSingle();
      bizRow = data;
    } else if (order?.business_slug) {
      const { data } = await supabase
        .from('businesses')
        .select('id, verification_breakdown')
        .eq('slug', order.business_slug)
        .maybeSingle();
      bizRow = data;
    }

    if (bizRow?.id) {
      businessId = bizRow.id;
      existingBreakdown = (bizRow.verification_breakdown && typeof bizRow.verification_breakdown === 'object')
        ? bizRow.verification_breakdown
        : {};
    }
  } catch (err) {
    console.warn('[activateSubscriptionForOrder] Business lookup notice:', err);
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000).toISOString();
  const subRecord = {
    plan: planTier,
    status: 'ACTIVE',
    billingCycle,
    amountInr,
    activatedAt: now.toISOString(),
    expiresAt,
    autoRenew: false,
    paymentProvider: 'CASHFREE',
    paymentReference: paymentReference || order?.payment_reference || order?.order_id,
    updatedAt: now.toISOString()
  };

  if (!isUuid(businessId)) {
    return {
      activated: false,
      plan: planTier,
      billingCycle,
      expiresAt,
      reason: 'BUSINESS_NOT_LINKED_YET'
    };
  }

  // 1. Try dedicated business_subscriptions table (gracefully ignore if table not provisioned yet)
  try {
    await supabase
      .from('business_subscriptions')
      .upsert(
        {
          business_id: businessId,
          plan: planTier,
          status: 'ACTIVE',
          billing_cycle: billingCycle,
          amount_inr: amountInr,
          activated_at: subRecord.activatedAt,
          expires_at: expiresAt,
          auto_renew: false,
          payment_provider: 'CASHFREE',
          payment_reference: subRecord.paymentReference,
          updated_at: subRecord.updatedAt
        },
        { onConflict: 'business_id' }
      );
  } catch {
    // Non-fatal fallback to embedded breakdown
  }

  // 2. Always persist in businesses.verification_breakdown.subscription for fast reads
  await supabase
    .from('businesses')
    .update({
      verification_breakdown: {
        ...existingBreakdown,
        subscription: subRecord
      },
      updated_at: now.toISOString()
    })
    .eq('id', businessId);

  return { activated: true, plan: planTier, billingCycle, expiresAt };
}
