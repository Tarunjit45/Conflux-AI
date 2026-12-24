// Conflux Platform — Cashfree Payment Webhook Handler (Verification + Automated Subscriptions)
// Core Invariants:
// 1. Verifies official HMAC-SHA256 signature with constant-time comparison (timingSafeEqual).
// 2. Rejects stale webhook timestamps (> 5 minutes) to prevent replay attacks.
// 3. Verifies paid amount >= expected order amount before fulfilling.
// 4. Activates paid subscriptions & dispatches receipt emails idempotently.

import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'crypto';
import {
  getSupabaseServiceClient,
  timingSafeEqualStr,
  activateSubscriptionForOrder
} from '../lib/serverAuth.js';
import { emailService } from '../lib/emailService.js';

const MAX_WEBHOOK_SKEW_MS = 5 * 60 * 1000;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const signature = req.headers['x-webhook-signature'] as string | undefined;
  const timestamp = req.headers['x-webhook-timestamp'] as string | undefined;

  const secretKey = process.env.CASHFREE_SECRET_KEY;
  const env = (process.env.CASHFREE_ENV || 'SANDBOX').toUpperCase();
  const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

  // Require signature verification whenever secretKey exists OR outside explicit SANDBOX mode
  if (secretKey || env !== 'SANDBOX') {
    if (!secretKey) {
      console.error('[Cashfree Webhook] CASHFREE_SECRET_KEY missing outside SANDBOX environment');
      return res.status(500).json({ error: 'Cashfree webhook secret unconfigured' });
    }

    if (!signature || !timestamp) {
      console.error('[Cashfree Webhook] Missing signature or timestamp headers');
      return res.status(400).json({ error: 'Missing webhook signature or timestamp headers' });
    }

    // Replay-attack freshness check (supports ms or s unix epoch timestamps)
    const tsNumeric = Number(timestamp);
    if (!Number.isFinite(tsNumeric)) {
      return res.status(400).json({ error: 'Invalid webhook timestamp header' });
    }
    const tsMs = tsNumeric < 1e12 ? tsNumeric * 1000 : tsNumeric;
    if (Math.abs(Date.now() - tsMs) > MAX_WEBHOOK_SKEW_MS) {
      console.error('[Cashfree Webhook] Stale webhook timestamp rejected');
      return res.status(401).json({ error: 'Webhook timestamp expired' });
    }

    try {
      const signedData = timestamp + rawBody;
      const expectedSignature = crypto
        .createHmac('sha256', secretKey)
        .update(signedData)
        .digest('base64');

      if (!timingSafeEqualStr(signature, expectedSignature)) {
        console.error('[Cashfree Webhook] Invalid HMAC signature');
        return res.status(401).json({ error: 'Invalid webhook signature' });
      }
    } catch (sigErr) {
      console.error('[Cashfree Webhook Signature Error]', sigErr);
      return res.status(400).json({ error: 'Signature verification failure' });
    }
  }

  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const orderData = payload?.data?.order;
    const paymentData = payload?.data?.payment;

    const orderId = orderData?.order_id;
    const paymentStatus = paymentData?.payment_status;
    const paidAmount = Number(paymentData?.payment_amount ?? orderData?.order_amount);
    const cfPaymentId = paymentData?.cf_payment_id ? String(paymentData.cf_payment_id) : undefined;
    const paymentMethod = paymentData?.payment_group || 'ONLINE';
    const paymentTime = paymentData?.payment_time || new Date().toISOString();

    if (!orderId || typeof orderId !== 'string') {
      return res.status(400).json({ error: 'Missing order_id in webhook payload' });
    }

    const supabase = getSupabaseServiceClient();
    if (!supabase) {
      console.error('[Cashfree Webhook] SUPABASE_SERVICE_ROLE_KEY missing; cannot persist webhook state safely.');
      return res.status(500).json({ error: 'Server database configuration unavailable' });
    }

    // 1. Fetch current order state for idempotency & amount verification
    const { data: existingOrder } = await supabase
      .from('verification_orders')
      .select('*')
      .eq('order_id', orderId)
      .maybeSingle();

    if (!existingOrder) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (paymentStatus === 'SUCCESS') {
      const expectedAmount = Number(existingOrder.amount_inr) || 0;
      if (Number.isFinite(paidAmount) && expectedAmount > 0 && paidAmount + 0.01 < expectedAmount) {
        console.error('[Cashfree Webhook] Paid amount mismatch:', { orderId, paidAmount, expectedAmount });
        return res.status(400).json({ error: 'Payment amount mismatch' });
      }

      const wasAlreadyPaid = existingOrder.payment_status === 'PAID';
      const isSubscription =
        existingOrder.evidence_payload?.orderMeta?.orderType === 'SUBSCRIPTION' ||
        orderId.startsWith('cfx_sub_');

      // Preserve verification status if already advanced beyond PAYMENT_PENDING
      let nextVerStatus = isSubscription ? 'VERIFIED' : 'PAID';
      if (
        !isSubscription &&
        existingOrder.verification_status &&
        existingOrder.verification_status !== 'PAYMENT_PENDING'
      ) {
        nextVerStatus = existingOrder.verification_status;
      }

      await supabase
        .from('verification_orders')
        .update({
          payment_status: 'PAID',
          verification_status: nextVerStatus,
          payment_reference: cfPaymentId || existingOrder.payment_reference,
          payment_method: paymentMethod || existingOrder.payment_method || 'ONLINE',
          payment_time: paymentTime || existingOrder.payment_time || new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('order_id', orderId);

      // 2. Automatically activate subscription entitlements if this is a commercial plan order
      let subscriptionResult: any = null;
      if (isSubscription) {
        subscriptionResult = await activateSubscriptionForOrder(
          supabase,
          existingOrder,
          cfPaymentId || existingOrder.payment_reference
        );
      }

      // 3. Dispatch receipt & admin notification emails only once (idempotent)
      if (!wasAlreadyPaid && existingOrder.customer_email) {
        try {
          await emailService.sendVerificationPaymentSuccess({
            orderId,
            businessSlug: existingOrder.business_slug,
            businessName: existingOrder.business_name,
            customerName: existingOrder.customer_name,
            customerEmail: existingOrder.customer_email,
            customerPhone: existingOrder.customer_phone,
            amountInr: expectedAmount || 499.0,
            paymentReference: cfPaymentId || existingOrder.payment_reference,
            paymentTime,
            verificationStatus: nextVerStatus as any,
            paymentStatus: 'PAID'
          } as any);

          await emailService.sendAdminVerificationPayment({
            orderId,
            businessSlug: existingOrder.business_slug,
            businessName: existingOrder.business_name,
            customerEmail: existingOrder.customer_email,
            amountInr: expectedAmount || 499.0
          } as any);
        } catch (mailErr) {
          console.warn('[Cashfree Webhook Email Notice]', mailErr);
        }
      }

      return res.status(200).json({
        status: 'OK',
        received: true,
        subscriptionActivated: Boolean(subscriptionResult?.activated)
      });
    }

    if (paymentStatus === 'FAILED' || paymentStatus === 'USER_DROPPED') {
      if (existingOrder.payment_status !== 'PAID') {
        await supabase
          .from('verification_orders')
          .update({
            payment_status: 'FAILED',
            updated_at: new Date().toISOString()
          })
          .eq('order_id', orderId);
      }
    }

    return res.status(200).json({ status: 'OK', received: true });
  } catch (err: any) {
    console.error('[Cashfree Webhook Processing Error]', err);
    return res.status(500).json({ error: 'Internal webhook error' });
  }
}
