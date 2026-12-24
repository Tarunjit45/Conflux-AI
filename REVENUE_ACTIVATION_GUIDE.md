# Conflux AI — Automated Revenue Activation Guide

Everything in code is now wired for self-serve automated checkout, webhook fulfillment, subscription activation, and security hardening (staying within **12/12 Vercel Hobby** serverless functions).

## 1. Automated Revenue Streams Now Wired
1. **Conflux Verified Badge — ₹499 / 1st year** (`orderType: 'VERIFICATION'`)
   - Entry points: `/pricing`, `/business/dashboard`, business profile pages
   - Flow: Cashfree Checkout → `/api/cashfree-webhook` (HMAC + timestamp + amount verified) → receipt & admin email → `/verify/payment-return` evidence intake
2. **Verified Growth Partner — ₹1,499/mo or ₹14,990/yr** (`orderType: 'SUBSCRIPTION'`, `planTier: 'VERIFIED_GROWTH'`)
   - Entry points: `/pricing`, `/business/dashboard` upsell banner
   - Flow: Cashfree Checkout (server-side price lock) → `/api/cashfree-webhook` & `/api/verify-payment` → **automatic entitlement activation** in `business_subscriptions` + `businesses.verification_breakdown.subscription` → receipt email → instant redirect to Owner Dashboard
3. **Regional Scale — ₹3,499/mo or ₹34,990/yr** (`orderType: 'SUBSCRIPTION'`, `planTier: 'REGIONAL_SCALE'`)
   - Same automated checkout & instant activation pipeline
4. **Organic SEO + AdSense**
   - Pre-rendered `/blog/*`, `/locations/*`, `/pricing`, `/subscription` pages + fixed `/locations/west-bengal/industry/:citySlug/:industrySlug` route

## 2. Required Production Environment Variables (Vercel Dashboard)
Set these in **Vercel → Project Settings → Environment Variables** (never commit them):

```env
# Supabase (required for webhook fulfillment & auth verification)
VITE_SUPABASE_URL=https://cqkljjbnoinztsugwqpf.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>

# Cashfree Payment Gateway (PRODUCTION keys for real payouts)
CASHFREE_APP_ID=<live-app-id>
CASHFREE_SECRET_KEY=<live-secret-key>
CASHFREE_ENV=PRODUCTION
CASHFREE_API_VERSION=2023-08-01
APP_URL=https://www.confluxai.in

# Transactional Emails (Resend)
RESEND_API_KEY=<live-resend-api-key>
EMAIL_FROM=Conflux AI <no-reply@confluxai.in>
LEAD_NOTIFICATION_EMAIL=contact@confluxai.in

# Internal API Protection (random 32+ char secrets)
CONFLUX_ADMIN_API_KEY=<generate-strong-random-secret>
INTERNAL_API_SECRET=<generate-strong-random-secret>
```

## 3. One-Time Database & Git Hygiene Checklist
1. **Run SQL Migration:** Execute `docs/migrations/008_revenue_and_security_hardening.sql` in the Supabase SQL Editor.
2. **Rotate Credentials:**
   - Revoke the GitHub PAT embedded in your old `D:\` `.git/config` remote URL.
   - Run `git rm --cached .env` so `.env` is no longer tracked in Git.
3. **Cashfree Webhook URL:** In Cashfree Dashboard → Developers → Webhooks, register:
   - `https://www.confluxai.in/api/cashfree-webhook`
4. **Resend Domain Verification:** Verify `confluxai.in` DNS records (SPF/DKIM) in Resend so emails deliver from `no-reply@confluxai.in` with high inbox placement instead of falling back to `onboarding@resend.dev`.
5. **Security Audit:** Run `npm audit fix` (updates vulnerable `react-router`, `react-router-dom`, and `ws` packages) and remove unused `@types/react-router-dom` (`v5`).
