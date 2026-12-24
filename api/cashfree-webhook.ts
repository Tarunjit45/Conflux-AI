// Conflux Platform — Cashfree Payment Webhook Handler (Verification + Automated Subscriptions)
// Core Invariants:
// 1. Verifies official HMAC-SHA256 signature with constant-time comparison (timingSafeEqual).
// 2. Rejects stale webhook timestamps (> 5 minutes) to prevent replay attacks.
// 3. Verifies paid amount >= expected order amount before fulfilling.
// 4. Activates paid subscriptions & dispatches receipt emails idempotently via Resend REST API (zero browser-service ESM imports).

import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'crypto';
import {
  getSupabaseServiceClient,
  timingSafeEqualStr,
  activateSubscriptionForOrder
} from '../lib/serverAuth.js';

const MAX_WEBHOOK_SKEW_MS = 5 * 60 * 1000;

async function sendReceiptEmails(params: {
  orderId: string;
  businessName: string;
  customerName?: string;
  customerEmail: string;
  amountInr: number;
  paymentReference?: string;
  isSubscription: boolean;
  planLabel?: string;
  expiresAt?: string;
}) {
  const apiKey = process.env.EMAIL_API_KEY || process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const fromAddress = process.env.EMAIL_FROM || 'Conflux AI <no-reply@confluxai.in>';
  const adminEmail =
    process.env.LEAD_NOTIFICATION_EMAIL || process.env.NOTIFICATION_EMAIL || 'contact@confluxai.in';
  const appUrl = (process.env.APP_URL || 'https://www.confluxai.in').replace(/\/+$/, '');

  const sendOne = async (to: string, subject: string, html: string) => {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ from: fromAddress, to: [to], subject, html })
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        if (txt.toLowerCase().includes('not verified') && !fromAddress.includes('resend.dev')) {
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              from: 'Conflux AI <onboarding@resend.dev>',
              to: [to],
              subject,
              html
            })
          });
        }
      }
    } catch (err) {
      console.warn('[Cashfree Webhook Email Notice]', err);
    }
  };

  const title = params.isSubscription
    ? `Subscription Activated: ${params.planLabel || 'Conflux Growth Plan'}`
    : `Payment Receipt: Conflux Verified Review`;

  const nextUrl = params.isSubscription
    ? `${appUrl}/business/dashboard`
    : `${appUrl}/verify/payment-return?order_id=${encodeURIComponent(params.orderId)}`;

  const customerHtml = `
    <h2>${title}</h2>
    <p>Hi ${params.customerName || 'there'},</p>
    <p>We received your payment of <strong>₹${params.amountInr.toLocaleString('en-IN')} INR</strong> for <strong>${params.businessName}</strong>.</p>
    <p><strong>Order ID:</strong> ${params.orderId}<br/>
    <strong>Payment Ref:</strong> ${params.paymentReference || 'Confirmed'}${params.expiresAt ? `<br/><strong>Valid Through:</strong> ${params.expiresAt.split('T')[0]}` : ''}</p>
    <p><a href="${nextUrl}" style="background:#1d4ed8;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:bold;">${params.isSubscription ? 'Open Owner Dashboard' : 'Submit Verification Evidence'} &rarr;</a></p>
    <p style="font-size:12px;color:#64748b;">Questions? Reply to ${adminEmail} • <a href="${appUrl}/refund-policy">Refund Policy</a> • <a href="${appUrl}/privacy-policy">Privacy Policy</a></p>
  `;

  const adminHtml = `
    <h2>New Paid Order on Conflux AI</h2>
    <p><strong>Type:</strong> ${params.isSubscription ? 'Subscription' : 'Verification Review'}</p>
    <p><strong>Business:</strong> ${params.businessName}</p>
    <p><strong>Customer:</strong> ${params.customerName || 'Owner'} (${params.customerEmail})</p>
    <p><strong>Amount:</strong> ₹${params.amountInr.toLocaleString('en-IN')} INR</p>
    <p><strong>Order ID:</strong> ${params.orderId} | <strong>Ref:</strong> ${params.paymentReference || 'N/A'}</p>
  `;

  await Promise.all([
    sendOne(params.customerEmail, `${title} — ${params.businessName}`, customerHtml),
    sendOne(adminEmail, `[Paid ₹${params.amountInr}] ${params.businessName}`, adminHtml)
  ]);
}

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
      console.error('[Cashfree Webhook] SUPABASE_SERVICE_ROLE_KEY missing');
      return res.status(500).json({ error: 'Server database configuration unavailable' });
    }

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
      const orderMeta = existingOrder.evidence_payload?.orderMeta;
      const isSubscription =
        orderMeta?.orderType === 'SUBSCRIPTION' || orderId.startsWith('cfx_sub_');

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

      let subscriptionResult: any = null;
      if (isSubscription) {
        subscriptionResult = await activateSubscriptionForOrder(
          supabase,
          existingOrder,
          cfPaymentId || existingOrder.payment_reference
        );
      }

      if (!wasAlreadyPaid && existingOrder.customer_email) {
        await sendReceiptEmails({
          orderId,
          businessName: existingOrder.business_name,
          customerName: existingOrder.customer_name,
          customerEmail: existingOrder.customer_email,
          amountInr: expectedAmount || 499,
          paymentReference: cfPaymentId || existingOrder.payment_reference,
          isSubscription,
          planLabel: orderMeta?.label,
          expiresAt: subscriptionResult?.expiresAt
        });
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
  } catch (err) {
    console.error('[Cashfree Webhook Processing Error]', err);
    return res.status(500).json({ error: 'Internal webhook error' });
  }
}
