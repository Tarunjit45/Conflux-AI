// Conflux Platform — Centralized Transactional Email Dispatch Endpoint (Hardened)
// Security Invariant: Prevents open email relay. Privileged & marketing events require Admin/Internal auth;
// ADMIN_* events always force server-configured recipient; public self-service events require allowlisted origin or JWT.

import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';
import { compileEmailTemplate } from '../lib/emailTemplates.js';
import {
  setCorsHeaders,
  getAllowedOrigin,
  getSupabaseServiceClient,
  verifyBearerUser,
  verifyInternalApiKey
} from '../lib/serverAuth.js';
import type { EmailEventType, EmailSendResult, EmailCategory, EmailDeliveryStatus } from '../types/email.js';

const PUBLIC_SELF_SERVICE_EVENTS = new Set<string>([
  'BUSINESS_SUBMITTED',
  'BUSINESS_CLAIMED',
  'ACCOUNT_CREATED',
  'VERIFICATION_SUBMITTED'
]);

const ADMIN_INTERNAL_EVENTS = new Set<string>([
  'ADMIN_NEW_BUSINESS_SUBMISSION',
  'ADMIN_VERIFICATION_PAYMENT',
  'ADMIN_VERIFICATION_SUBMITTED',
  'ADMIN_MORE_EVIDENCE_RESPONSE',
  'ADMIN_SECURITY_ALERT'
]);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCorsHeaders(req, res, 'OPTIONS,POST', 'Content-Type, Authorization, X-Api-Key, X-Internal-Key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const {
      eventType,
      recipient,
      entityId,
      idempotencyKey,
      category = 'TRANSACTIONAL',
      data = {}
    } = body as {
      eventType: EmailEventType;
      recipient: string;
      recipientName?: string;
      entityId?: string;
      idempotencyKey?: string;
      category?: EmailCategory;
      data?: Record<string, any>;
    };

    if (!eventType || !recipient) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: eventType and recipient are mandatory.'
      });
    }

    // 1. Authorization Gate (closes open email relay)
    const isInternalKey = verifyInternalApiKey(req);
    const authUser = isInternalKey ? null : await verifyBearerUser(req);
    const isAdmin = isInternalKey || Boolean(authUser && authUser.role === 'ADMIN');
    const isSameSiteOrigin = Boolean(getAllowedOrigin(req));
    const isAdminEvent = ADMIN_INTERNAL_EVENTS.has(eventType);
    const isPublicEvent = PUBLIC_SELF_SERVICE_EVENTS.has(eventType);

    if (category === 'MARKETING' || (!isPublicEvent && !isAdminEvent)) {
      if (!isAdmin) {
        return res.status(403).json({
          success: false,
          error: 'Forbidden: privileged email events require admin or internal authentication.'
        });
      }
    } else if (!isAdmin && !authUser && !isSameSiteOrigin) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: untrusted origin.'
      });
    }

    // 2. Enforce safe recipient (ADMIN_* events ALWAYS go to server-configured admin inbox)
    const serverAdminEmail = (
      process.env.LEAD_NOTIFICATION_EMAIL ||
      process.env.NOTIFICATION_EMAIL ||
      'contact@confluxai.in'
    ).toLowerCase();

    const cleanRecipient = isAdminEvent
      ? serverAdminEmail
      : String(recipient).trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanRecipient)) {
      return res.status(400).json({ success: false, error: 'Invalid recipient email format.' });
    }

    const cleanIdempotencyKey =
      idempotencyKey || `${eventType}:${entityId || cleanRecipient}:${Date.now()}`;

    const supabase = getSupabaseServiceClient();

    // 3. Check Marketing Preferences (Transactional emails ALWAYS bypass preference checks)
    if (category === 'MARKETING' && supabase) {
      const { data: prefs } = await supabase
        .from('user_email_preferences')
        .select('allow_marketing')
        .eq('email', cleanRecipient)
        .maybeSingle();

      if (prefs && !prefs.allow_marketing) {
        return res.status(200).json({
          success: true,
          status: 'SKIPPED_PREFERENCE' as EmailDeliveryStatus,
          message: 'User opted out of marketing emails.'
        });
      }
    }

    // 4. Idempotency Check
    if (supabase) {
      const { data: existingLog } = await supabase
        .from('email_logs')
        .select('status, provider_message_id')
        .eq('idempotency_key', cleanIdempotencyKey)
        .maybeSingle();

      if (existingLog && ['SENT', 'SANDBOX'].includes(existingLog.status)) {
        return res.status(200).json({
          success: true,
          status: 'SKIPPED_DUPLICATE' as EmailDeliveryStatus,
          idempotencyKey: cleanIdempotencyKey,
          messageId: existingLog.provider_message_id,
          message: 'Email already dispatched for this idempotency key.'
        });
      }
    }

    // 5. Render Email Template
    const rendered = compileEmailTemplate(eventType, data);

    // 6. Environment & Provider Configuration
    const apiKey = process.env.EMAIL_API_KEY || process.env.RESEND_API_KEY;
    const configuredProvider = (process.env.EMAIL_PROVIDER || 'resend').toLowerCase();
    const fromAddress = process.env.EMAIL_FROM || 'Conflux AI <no-reply@confluxai.in>';
    const replyTo = process.env.EMAIL_REPLY_TO || 'contact@confluxai.in';

    let sendResult: EmailSendResult = {
      success: false,
      status: 'FAILED',
      idempotencyKey: cleanIdempotencyKey,
      retryCount: 0
    };

    if (configuredProvider === 'sandbox' || !apiKey) {
      console.log(`[Email Sandbox] Dispatched ${eventType} to ${cleanRecipient} (Subject: "${rendered.subject}")`);
      sendResult = {
        success: true,
        status: 'SANDBOX',
        messageId: `sbx_${Date.now()}`,
        idempotencyKey: cleanIdempotencyKey,
        retryCount: 0
      };
    } else {
      const resend = new Resend(apiKey);
      const MAX_RETRIES = 3;
      let attempt = 0;
      let lastError: any = null;

      while (attempt < MAX_RETRIES) {
        attempt++;
        try {
          const { data: resendData, error: resendError } = await resend.emails.send({
            from: fromAddress,
            to: [cleanRecipient],
            replyTo,
            subject: rendered.subject,
            html: rendered.html,
            text: rendered.text
          });

          if (resendError) {
            lastError = resendError;
            const errMsg = String(resendError.message || '').toLowerCase();
            if (errMsg.includes('not verified') && !fromAddress.includes('resend.dev')) {
              const { data: fallbackData, error: fallbackError } = await resend.emails.send({
                from: 'Conflux AI <onboarding@resend.dev>',
                to: [cleanRecipient],
                replyTo,
                subject: rendered.subject,
                html: rendered.html,
                text: rendered.text
              });
              if (!fallbackError && fallbackData) {
                sendResult = {
                  success: true,
                  status: 'SENT',
                  messageId: fallbackData.id,
                  idempotencyKey: cleanIdempotencyKey,
                  retryCount: attempt
                };
                break;
              }
              if (fallbackError) lastError = fallbackError;
            }
            if (attempt < MAX_RETRIES) {
              await new Promise((r) => setTimeout(r, attempt * 500));
            }
          } else if (resendData) {
            sendResult = {
              success: true,
              status: 'SENT',
              messageId: resendData.id,
              idempotencyKey: cleanIdempotencyKey,
              retryCount: attempt - 1
            };
            break;
          }
        } catch (callErr: any) {
          lastError = callErr;
          if (attempt < MAX_RETRIES) {
            await new Promise((r) => setTimeout(r, attempt * 500));
          }
        }
      }

      if (!sendResult.success) {
        sendResult.error = lastError?.message || String(lastError || 'Resend delivery failed.');
        sendResult.retryCount = attempt;
      }
    }

    // 7. Audit Log in Supabase (Non-blocking)
    if (supabase) {
      try {
        await supabase.from('email_logs').upsert(
          {
            event_type: eventType,
            recipient: cleanRecipient,
            subject: rendered.subject,
            entity_id: entityId || null,
            status: sendResult.status,
            provider: configuredProvider === 'sandbox' || !apiKey ? 'sandbox' : 'resend',
            provider_message_id: sendResult.messageId || null,
            idempotency_key: cleanIdempotencyKey,
            retry_count: sendResult.retryCount || 0,
            error_message: sendResult.error || null,
            category,
            updated_at: new Date().toISOString()
          },
          { onConflict: 'idempotency_key' }
        );
      } catch (logErr) {
        console.warn('[Email Audit Log Warning]', logErr);
      }
    }

    return res.status(200).json(sendResult);
  } catch (error: any) {
    console.error('[Central Email Handler Exception]', error);
    return res.status(500).json({
      success: false,
      status: 'FAILED',
      error: 'Internal server error in email handler'
    });
  }
}
