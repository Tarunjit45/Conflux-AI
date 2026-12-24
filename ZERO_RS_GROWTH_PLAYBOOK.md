# Conflux AI — ₹0 → Earn → Reinvest → 2x Automated Playbook

Built specifically to run at **₹0 fixed cost** using free tiers already in your stack:
- **Hosting & APIs:** Vercel Hobby (`12 / 12` serverless functions)
- **Database & Auth:** Supabase Free
- **Daily/Weekly Automation:** GitHub Actions Free (`revenue-automation.yml` + `seo-autofresh.yml`)
- **Payments:** Cashfree PG (₹0 setup/monthly; percentage fee only after you earn)
- **Ad Revenue:** Google AdSense (`ca-pub-1692976316797198`, slot `4776879919` + `public/ads.txt`)
- **Email Recovery & Renewals:** Resend Free (3,000 emails/month)

## The Automated Loop (Zero Daily Work)
1. **Free Traffic In:** 183 pre-rendered SEO pages (`62` blog guides + `46` district hubs + service & profile pages) attract Google & AI search visitors 24/7.
2. **Passive Earn:** `public/ads.txt` unblocks Google AdSense earnings on free traffic.
3. **Active Earn (Self-Serve):** `<RevenueBanner />` on blog/directory + `/business/audit` CTA + `/business/dashboard` upsell funnel visitors into:
   - **₹499 / 1st year** — Conflux Verified Review
   - **₹1,499/mo (₹14,990/yr)** — Verified Growth Partner (auto-activated via webhook)
   - **₹3,499/mo (₹34,990/yr)** — Regional Scale (auto-activated via webhook)
4. **Auto-Recover & Auto-Renew:** Daily GitHub Action (`09:00 IST`) sends:
   - Abandoned-checkout recovery emails (`PAYMENT_PENDING` > 24h)
   - Renewal reminders (30d / 7d / 1d before expiry)
   - Live revenue & milestone summary right in GitHub Actions

## Earn → Reinvest → 2x Compounding Rules
- **Stage 0 (₹0 budget):** Push repo, set free Vercel/GitHub Secrets (see `REVENUE_ACTIVATION_GUIDE.md`), let AdSense + organic SEO + free listings run.
- **Stage 1 (First ₹499 – ₹2,500 earned):** Zero ads yet. Keep 100% in cash buffer / cover domain renewal (`confluxai.in`).
- **Stage 2 (₹5,000 earned):** Reinvest 50% (₹2,500) into high-intent local search/WhatsApp outreach targeting your highest-converting category (clinics, diagnostic labs, coaching centers, saree/retail in Nadia & Kolkata).
- **Stage 3 (₹25,000+ earned):** Reinvest 40% into proven CAC-positive ads + add 5 more West Bengal districts (same static SSG architecture, zero extra server cost). Repeat.

## One-Time Free Setup (About 10 Minutes Total)
1. Add GitHub Secrets (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`) under **Repo → Settings → Secrets → Actions** so `revenue-automation.yml` switches from dry-run to live.
2. Add the same keys + live Cashfree keys to **Vercel → Project Settings → Environment Variables**.
3. Run `docs/migrations/008_revenue_and_security_hardening.sql` once in Supabase SQL Editor.
4. Register `https://www.confluxai.in/api/cashfree-webhook` in Cashfree Dashboard → Webhooks.
5. In Google AdSense Dashboard, confirm `confluxai.in/ads.txt` is detected so ad revenue starts accruing automatically.
