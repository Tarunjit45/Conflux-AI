// Conflux Platform — Server-Side Cashfree Order Creator (Verification Reviews & Paid Subscriptions)
// Core Invariants:
// 1. Secret credentials NEVER exposed to frontend.
// 2. Prices are resolved exclusively from the server-side authoritative catalog (never trust client amounts).
// 3. Reuses existing Vercel endpoint (keeps api/ at 12/12 Hobby function limit).

import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  setCorsHeaders,
  resolveOrderPricing,
  generateSecureOrderId,
  getSupabaseServiceClient,
  getSupabaseAnonClient
} from '../lib/serverAuth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'OPTIONS,POST', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Use POST.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const {
      businessId,
      businessSlug,
      businessName,
      customerName,
      customerEmail,
      customerPhone,
      orderType,
      planTier,
      billingCycle
    } = body || {};

    if (!businessName || typeof businessName !== 'string' || businessName.trim().length < 2) {
      return res.status(400).json({ success: false, error: 'Business name is required (min 2 characters).' });
    }
    if (!businessSlug || typeof businessSlug !== 'string' || !businessSlug.trim()) {
      return res.status(400).json({ success: false, error: 'Business slug is required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const cleanEmail = String(customerEmail || '').trim().toLowerCase();
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ success: false, error: 'Valid customer email is required.' });
    }

    const cleanPhone = String(customerPhone || '').replace(/[^0-9]/g, '').slice(-10);
    if (cleanPhone.length !== 10) {
      return res.status(400).json({ success: false, error: 'Valid 10-digit mobile number is required.' });
    }

    const pricing = resolveOrderPricing({ orderType, planTier, billingCycle });
    if (!pricing) {
      return res.status(400).json({ success: false, error: 'Invalid orderType or planTier.' });
    }

    const orderPrefix = pricing.orderType === 'SUBSCRIPTION' ? 'cfx_sub' : 'cfx_verify';
    const orderId = generateSecureOrderId(orderPrefix);
    const amountInr = pricing.amountInr;
    const cleanBusinessName = businessName.trim().slice(0, 150);
    const cleanBusinessSlug = businessSlug.trim().toLowerCase().slice(0, 120);
    const cleanCustomerName = String(customerName || 'Business Owner').trim().slice(0, 100);

    const appId = process.env.CASHFREE_APP_ID;
    const secretKey = process.env.CASHFREE_SECRET_KEY;
    const env = (process.env.CASHFREE_ENV || 'SANDBOX').toUpperCase();
    const apiVersion = process.env.CASHFREE_API_VERSION || '2023-08-01';
    const appUrl = (process.env.APP_URL || 'https://www.confluxai.in').replace(/\/+$/, '');

    // Strict Production Check: Do not generate mock orders in PRODUCTION mode
    if (env === 'PRODUCTION' && (!appId || !secretKey)) {
      console.error('[Cashfree Error] Missing production credentials in PRODUCTION mode');
      return res.status(500).json({
        success: false,
        error: 'Cashfree Payment Gateway production credentials are not configured.'
      });
    }

    const supabaseClient = getSupabaseServiceClient() || getSupabaseAnonClient();
    const isUuid = (val?: string | null) =>
      Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));

    if (supabaseClient && pricing.orderType === 'VERIFICATION') {
      try {
        // 1. Conflict Check: Prevent duplicate active verification applications
        const { data: activeOrders } = await supabaseClient
          .from('verification_orders')
          .select('order_id, verification_status, created_at')
          .eq('business_slug', cleanBusinessSlug)
          .in('verification_status', ['PAID', 'UNDER_REVIEW', 'MORE_EVIDENCE_REQUIRED', 'VERIFIED'])
          .order('created_at', { ascending: false })
          .limit(1);

        if (activeOrders && activeOrders.length > 0) {
          const active = activeOrders[0];
          return res.status(409).json({
            success: false,
            error: `An active verification order or verified badge is already in progress (${active.verification_status}) for this business.`,
            orderId: active.order_id,
            verificationStatus: active.verification_status
          });
        }

        // 2. Reuse pending verification checkout initiated within last 15 minutes
        const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
        const { data: recentPending } = await supabaseClient
          .from('verification_orders')
          .select('order_id, payment_session_id, amount_inr')
          .eq('business_slug', cleanBusinessSlug)
          .eq('verification_status', 'PAYMENT_PENDING')
          .eq('amount_inr', amountInr)
          .gte('created_at', fifteenMinsAgo)
          .order('created_at', { ascending: false })
          .limit(1);

        if (recentPending && recentPending.length > 0 && recentPending[0].payment_session_id) {
          return res.status(200).json({
            success: true,
            orderId: recentPending[0].order_id,
            paymentSessionId: recentPending[0].payment_session_id,
            amountInr,
            orderType: pricing.orderType,
            planTier: pricing.planTier,
            billingCycle: pricing.billingCycle,
            environment: env === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX'
          });
        }
      } catch (dbCheckErr) {
        console.warn('[Database Order Check Warning]', dbCheckErr);
      }
    }

    let paymentSessionId = `session_sandbox_${orderId}`;
    let cfOrderId: string | undefined = undefined;

    // Call official Cashfree PG Orders API when credentials are configured
    if (appId && secretKey) {
      const baseUrl =
        env === 'PRODUCTION' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';

      const cashfreePayload = {
        order_id: orderId,
        order_amount: amountInr,
        order_currency: 'INR',
        customer_details: {
          customer_id: `cust_${cleanPhone}`,
          customer_name: cleanCustomerName,
          customer_email: cleanEmail,
          customer_phone: cleanPhone
        },
        order_meta: {
          return_url: `${appUrl}/verify/payment-return?order_id={order_id}&type=${pricing.orderType.toLowerCase()}`,
          notify_url: `${appUrl}/api/cashfree-webhook`
        },
        order_note: `${pricing.label} for ${cleanBusinessName}`
      };

      const cfRes = await fetch(`${baseUrl}/orders`, {
        method: 'POST',
        headers: {
          'x-client-id': appId,
          'x-client-secret': secretKey,
          'x-api-version': apiVersion,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(cashfreePayload)
      });

      if (!cfRes.ok) {
        const errText = await cfRes.text();
        console.error('[Cashfree Error]', errText);
        return res.status(502).json({
          success: false,
          error: 'Cashfree order creation failed. Please try again shortly.'
        });
      }

      const cfData = await cfRes.json();
      paymentSessionId = cfData.payment_session_id;
      cfOrderId = String(cfData.cf_order_id || '');
    }

    // Persist order + authoritative pricing metadata to Supabase
    if (supabaseClient) {
      try {
        await supabaseClient.from('verification_orders').insert([
          {
            order_id: orderId,
            cf_order_id: cfOrderId,
            business_id: isUuid(businessId) ? businessId : null,
            business_slug: cleanBusinessSlug,
            business_name: cleanBusinessName,
            customer_name: cleanCustomerName,
            customer_email: cleanEmail,
            customer_phone: cleanPhone,
            amount_inr: amountInr,
            currency: 'INR',
            payment_status: 'PENDING',
            verification_status: 'PAYMENT_PENDING',
            payment_session_id: paymentSessionId,
            evidence_payload: {
              orderMeta: {
                orderType: pricing.orderType,
                planTier: pricing.planTier || null,
                billingCycle: pricing.billingCycle,
                durationDays: pricing.durationDays,
                label: pricing.label
              }
            }
          }
        ]);
      } catch (dbErr) {
        console.warn('[Database Insert Warning]', dbErr);
      }
    }

    return res.status(200).json({
      success: true,
      orderId,
      paymentSessionId,
      amountInr,
      orderType: pricing.orderType,
      planTier: pricing.planTier,
      billingCycle: pricing.billingCycle,
      environment: env === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX'
    });
  } catch (err: any) {
    console.error('[Create Order Error]', err);
    return res.status(500).json({
      success: false,
      error: 'Internal order creation error.'
    });
  }
}
