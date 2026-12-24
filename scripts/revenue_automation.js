// Conflux AI — Zero-Cost Autonomous Revenue & Retention Operator
// Runs daily on GitHub Actions Free (zero server cost, zero manual effort, zero paid API keys).
// Responsibilities:
// 1. Report live revenue & funnel metrics (paid orders, MRR/ARR estimate, abandoned checkouts, expiring plans).
// 2. Send idempotent abandoned-checkout recovery emails (PAYMENT_PENDING > 24h) via Resend Free.
// 3. Send idempotent renewal reminder emails (30d / 7d / 1d before expiry) via Resend Free.
// 4. Gracefully runs in dry-run/report mode when live secrets are not yet configured.

import fs from 'fs';
import path from 'path';

const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SERVICE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  '';
const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const EMAIL_FROM = process.env.EMAIL_FROM || 'Conflux AI <no-reply@confluxai.in>';
const APP_URL = (process.env.APP_URL || 'https://www.confluxai.in').replace(/\/+$/, '');
const DRY_RUN = process.env.DRY_RUN === '1' || process.env.DRY_RUN === 'true';

const SUMMARY_FILE = process.env.GITHUB_STEP_SUMMARY || '';

function appendSummary(markdown) {
  console.log(markdown);
  if (SUMMARY_FILE) {
    try {
      fs.appendFileSync(SUMMARY_FILE, markdown + '\n', 'utf8');
    } catch {
      // Non-fatal
    }
  }
}

async function supabaseGet(table, query) {
  const url = `${SUPABASE_URL}/rest/v1/${table}?${query}`;
  const res = await fetch(url, {
    headers: {
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      Accept: 'application/json'
    }
  });
  if (!res.ok) {
    throw new Error(`Supabase GET ${table} failed: HTTP ${res.status}`);
  }
  return res.json();
}

async function alreadySent(idempotencyKey) {
  try {
    const rows = await supabaseGet(
      'email_logs',
      `select=status&idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&limit=1`
    );
    return Array.isArray(rows) && rows.some((r) => r.status === 'SENT' || r.status === 'SANDBOX');
  } catch {
    return false;
  }
}

async function logEmailSent(entry) {
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/email_logs`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates'
      },
      body: JSON.stringify(entry)
    });
  } catch {
    // Non-fatal logging failure
  }
}

async function sendResendEmail({ to, subject, html, idempotencyKey, eventType, entityId }) {
  if (DRY_RUN || !RESEND_API_KEY) {
    return { status: 'DRY_RUN', messageId: null };
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: EMAIL_FROM,
      to: [to],
      subject,
      html
    })
  });

  const payload = await res.json().catch(() => ({}));
  const ok = res.ok && payload?.id;

  await logEmailSent({
    event_type: eventType,
    recipient: to,
    subject,
    entity_id: entityId || null,
    status: ok ? 'SENT' : 'FAILED',
    provider: 'resend',
    provider_message_id: payload?.id || null,
    idempotency_key: idempotencyKey,
    error_message: ok ? null : JSON.stringify(payload).slice(0, 300),
    category: 'TRANSACTIONAL',
    updated_at: new Date().toISOString()
  });

  return { status: ok ? 'SENT' : 'FAILED', messageId: payload?.id || null };
}

function getReinvestmentMilestone(totalInr) {
  if (totalInr < 499) return 'Milestone 1 (₹499): First paid Verified listing — proves conversion at ₹0 cost.';
  if (totalInr < 5000) return 'Milestone 2 (₹5,000): Reinvest into Resend/domain upgrades + targeted local outreach.';
  if (totalInr < 25000) return 'Milestone 3 (₹25,000): Reinvest into high-intent local Google/Meta ads with tracked ROI.';
  return 'Scale Mode (₹25,000+): Expand to next 5 West Bengal districts & reinvest 40% into acquisition.';
}

async function main() {
  const now = Date.now();
  const root = process.cwd();
  const hasSitemap = fs.existsSync(path.join(root, 'public', 'sitemap.xml'));
  const hasAdsTxt = fs.existsSync(path.join(root, 'public', 'ads.txt'));

  const lines = [
    `## Conflux AI — Daily Revenue Automation Report (${new Date().toISOString().split('T')[0]})`,
    `- Mode: **${DRY_RUN ? 'DRY RUN' : 'LIVE'}**`,
    `- SEO sitemap present: **${hasSitemap ? 'YES' : 'MISSING'}**`,
    `- AdSense \`ads.txt\` present: **${hasAdsTxt ? 'YES' : 'MISSING'}**`
  ];

  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    lines.push(
      '',
      '> Supabase service credentials are not set in GitHub Secrets yet — skipped live DB checks.',
      '> Add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `RESEND_API_KEY` in GitHub Repo → Settings → Secrets → Actions to enable automated recovery & renewal emails.'
    );
    appendSummary(lines.join('\n'));
    return;
  }

  let orders = [];
  let subs = [];
  try {
    orders = await supabaseGet('verification_orders', 'select=order_id,business_name,customer_name,customer_email,amount_inr,payment_status,verification_status,expires_at,created_at&limit=500');
  } catch (e) {
    lines.push(`- Warning reading \`verification_orders\`: ${e.message}`);
  }

  try {
    subs = await supabaseGet('business_subscriptions', 'select=business_id,plan,status,billing_cycle,amount_inr,expires_at&limit=500');
  } catch {
    // Table may not be provisioned yet
  }

  const paidOrders = orders.filter((o) => o.payment_status === 'PAID');
  const totalRevenueInr = paidOrders.reduce((acc, o) => acc + (Number(o.amount_inr) || 0), 0);
  const pendingAbandoned = orders.filter((o) => {
    if (o.payment_status !== 'PENDING' || !o.customer_email) return false;
    const ageHours = (now - new Date(o.created_at).getTime()) / (1000 * 60 * 60);
    return ageHours >= 24 && ageHours <= 24 * 14;
  });

  const activeSubs = subs.filter((s) => s.status === 'ACTIVE' && s.plan !== 'FREE');
  const mrrInr = activeSubs.reduce((acc, s) => {
    const amt = Number(s.amount_inr) || 0;
    return acc + (s.billing_cycle === 'ANNUAL' ? amt / 12 : amt);
  }, 0);

  let recoverySent = 0;
  let renewalSent = 0;

  // 1. Automated Checkout Recovery (24h+ abandoned orders)
  for (const ord of pendingAbandoned) {
    const key = `CHECKOUT_RECOVERY:${ord.order_id}:24h`;
    if (await alreadySent(key)) continue;

    const amount = Number(ord.amount_inr) || 499;
    const res = await sendResendEmail({
      to: String(ord.customer_email).trim().toLowerCase(),
      subject: `Complete your Conflux listing upgrade for ${ord.business_name}`,
      html: `<p>Hi ${ord.customer_name || 'there'},</p>
        <p>Your checkout for <strong>${ord.business_name}</strong> (₹${amount.toLocaleString('en-IN')}) is still waiting.</p>
        <p>Complete it anytime here to start receiving verified local trust &amp; direct customer leads:</p>
        <p><a href="${APP_URL}/pricing" style="background:#1d4ed8;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:bold;">Complete Checkout &rarr;</a></p>`,
      idempotencyKey: key,
      eventType: 'CHECKOUT_RECOVERY',
      entityId: ord.order_id
    });
    if (res.status === 'SENT' || res.status === 'DRY_RUN') recoverySent++;
  }

  // 2. Automated Renewal Reminders (30d / 7d / 1d before expiry on paid verification orders)
  for (const ord of paidOrders) {
    if (!ord.expires_at || !ord.customer_email) continue;
    const daysLeft = Math.ceil((new Date(ord.expires_at).getTime() - now) / (1000 * 60 * 60 * 24));
    const bucket = daysLeft === 30 ? '30d' : daysLeft === 7 ? '7d' : daysLeft === 1 ? '1d' : null;
    if (!bucket) continue;

    const key = `RENEWAL_REMINDER:${ord.order_id}:${bucket}`;
    if (await alreadySent(key)) continue;

    const res = await sendResendEmail({
      to: String(ord.customer_email).trim().toLowerCase(),
      subject: `Action needed: ${ord.business_name} expires in ${daysLeft} day${daysLeft === 1 ? '' : 's'} on Conflux AI`,
      html: `<p>Hi ${ord.customer_name || 'there'},</p>
        <p>Your Conflux plan/verification for <strong>${ord.business_name}</strong> expires in <strong>${daysLeft} day${daysLeft === 1 ? '' : 's'}</strong>.</p>
        <p>Renew in one click to keep your verified badge and direct customer inquiries uninterrupted:</p>
        <p><a href="${APP_URL}/pricing" style="background:#1d4ed8;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:bold;">Renew Now &rarr;</a></p>`,
      idempotencyKey: key,
      eventType: 'RENEWAL_REMINDER',
      entityId: ord.order_id
    });
    if (res.status === 'SENT' || res.status === 'DRY_RUN') renewalSent++;
  }

  lines.push(
    '',
    '### Revenue Metrics',
    `- Paid orders: **${paidOrders.length}**`,
    `- Total gross revenue: **₹${totalRevenueInr.toLocaleString('en-IN')}**`,
    `- Active subscriptions: **${activeSubs.length}** (Est. MRR: **₹${Math.round(mrrInr).toLocaleString('en-IN')}**)`,
    `- Abandoned checkouts (24h–14d): **${pendingAbandoned.length}**`,
    `- Recovery emails triggered: **${recoverySent}**`,
    `- Renewal reminders triggered: **${renewalSent}**`,
    '',
    '### Reinvestment Loop',
    `- Next milestone: ${getReinvestmentMilestone(totalRevenueInr)}`
  );

  appendSummary(lines.join('\n'));
}

main().catch((err) => {
  console.error('[revenue_automation] Error:', err);
  process.exitCode = 1;
});
