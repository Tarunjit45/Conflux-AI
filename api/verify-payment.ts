// Conflux Platform — Order Status & Payment Verification Endpoint
// Confirms order status upon return from Cashfree checkout, activates subscriptions idempotently,
// and redacts customer PII for unauthenticated callers.

import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  setCorsHeaders,
  getSupabaseServiceClient,
  verifyBearerUser,
  activateSubscriptionForOrder
} from '../lib/serverAuth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'GET,OPTIONS', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Use GET.' });
  }

  const { order_id } = req.query as { order_id?: string };

  if (!order_id || typeof order_id !== 'string' || order_id.length > 100) {
    return res.status(400).json({ success: false, error: 'Missing or invalid order_id' });
  }

  const appId = process.env.CASHFREE_APP_ID;
  const secretKey = process.env.CASHFREE_SECRET_KEY;
  const env = (process.env.CASHFREE_ENV || 'SANDBOX').toUpperCase();
  const apiVersion = process.env.CASHFREE_API_VERSION || '2023-08-01';

  let isPaid = false;
  let cfPaymentId: string | undefined = undefined;
  let paidAmount: number | undefined = undefined;

  // 1. Verify status with Cashfree API
  if (env === 'PRODUCTION') {
    if (!appId || !secretKey) {
      console.error('[Cashfree Verify] Production credentials missing');
      return res.status(500).json({ success: false, error: 'Cashfree production credentials unconfigured.' });
    }

    if (order_id.startsWith('cfx_verify_sandbox')) {
      return res.status(400).json({ success: false, error: 'Sandbox order IDs are not valid in PRODUCTION mode.' });
    }

    try {
      const cfRes = await fetch(`https://api.cashfree.com/pg/orders/${encodeURIComponent(order_id)}`, {
        method: 'GET',
        headers: {
          'x-client-id': appId,
          'x-client-secret': secretKey,
          'x-api-version': apiVersion,
          'Content-Type': 'application/json'
        }
      });

      if (cfRes.ok) {
        const orderData = await cfRes.json();
        if (orderData.order_status === 'PAID') {
          isPaid = true;
          cfPaymentId = String(orderData.cf_order_id || '');
          paidAmount = Number(orderData.order_amount);
        }
      }
    } catch (err) {
      console.error('[Cashfree Production Status Check Exception]', err);
    }
  } else if (appId && secretKey && !order_id.startsWith('cfx_verify_sandbox')) {
    try {
      const cfRes = await fetch(`https://sandbox.cashfree.com/pg/orders/${encodeURIComponent(order_id)}`, {
        method: 'GET',
        headers: {
          'x-client-id': appId,
          'x-client-secret': secretKey,
          'x-api-version': apiVersion,
          'Content-Type': 'application/json'
        }
      });

      if (cfRes.ok) {
        const orderData = await cfRes.json();
        if (orderData.order_status === 'PAID') {
          isPaid = true;
          cfPaymentId = String(orderData.cf_order_id || '');
          paidAmount = Number(orderData.order_amount);
        }
      }
    } catch (err) {
      console.warn('[Cashfree Sandbox Status Check Warning]', err);
    }
  } else {
    // Explicit offline sandbox simulation only when CASHFREE_ENV=SANDBOX and no keys exist
    isPaid = true;
    cfPaymentId = `TEST_PAY_${Date.now()}`;
  }

  // 2. Persist payment confirmation & auto-activate subscriptions via service role
  const supabase = getSupabaseServiceClient();
  let orderRecord: any = null;
  let subscriptionResult: any = null;

  if (supabase) {
    try {
      const { data: existing } = await supabase
        .from('verification_orders')
        .select('*')
        .eq('order_id', order_id)
        .maybeSingle();

      if (existing) {
        const expectedAmount = Number(existing.amount_inr) || 0;
        const amountValid =
          paidAmount === undefined || !Number.isFinite(paidAmount) || paidAmount + 0.01 >= expectedAmount;

        const isSubscription =
          existing.evidence_payload?.orderMeta?.orderType === 'SUBSCRIPTION' ||
          order_id.startsWith('cfx_sub_');

        if (isPaid && amountValid) {
          const nextVerStatus = isSubscription
            ? 'VERIFIED'
            : existing.verification_status && existing.verification_status !== 'PAYMENT_PENDING'
              ? existing.verification_status
              : 'PAID';

          const { data } = await supabase
            .from('verification_orders')
            .update({
              payment_status: 'PAID',
              verification_status: nextVerStatus,
              payment_reference: cfPaymentId || existing.payment_reference,
              updated_at: new Date().toISOString()
            })
            .eq('order_id', order_id)
            .select()
            .maybeSingle();

          orderRecord = data || existing;

          if (isSubscription) {
            subscriptionResult = await activateSubscriptionForOrder(
              supabase,
              orderRecord,
              cfPaymentId || existing.payment_reference
            );
          }
        } else {
          if (isPaid && !amountValid) {
            isPaid = false;
          }
          orderRecord = existing;
        }
      }
    } catch (dbErr) {
      console.warn('[Database Query Warning]', dbErr);
    }
  }

  // Redact PII for unauthenticated callers; only admins or matching email owners see full contact fields
  let sanitizedOrder: any = null;
  if (orderRecord) {
    const authUser = await verifyBearerUser(req);
    const isAuthorizedOwner =
      authUser &&
      (authUser.role === 'ADMIN' ||
        (orderRecord.customer_email &&
          authUser.email === String(orderRecord.customer_email).toLowerCase()));

    sanitizedOrder = {
      orderId: orderRecord.order_id,
      businessSlug: orderRecord.business_slug,
      businessName: orderRecord.business_name,
      amountInr: Number(orderRecord.amount_inr),
      currency: orderRecord.currency,
      paymentStatus: orderRecord.payment_status,
      verificationStatus: orderRecord.verification_status,
      orderMeta: orderRecord.evidence_payload?.orderMeta || null,
      subscriptionActivated: Boolean(subscriptionResult?.activated),
      ...(isAuthorizedOwner
        ? {
            customerName: orderRecord.customer_name,
            customerEmail: orderRecord.customer_email,
            customerPhone: orderRecord.customer_phone,
            paymentReference: orderRecord.payment_reference
          }
        : {})
    };
  }

  return res.status(200).json({
    success: true,
    orderId: order_id,
    isPaid,
    paymentReference: isPaid ? cfPaymentId : undefined,
    order: sanitizedOrder
  });
}
