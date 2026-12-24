-- ==============================================================================
-- 008: CONFLUX REVENUE & SECURITY HARDENING MIGRATION
-- Fixes RLS gaps discovered in 003, 004, 005, and 006.
-- Safe to run multiple times (idempotent).
-- ==============================================================================

-- 1. Lock down SECURITY DEFINER receipt RPC (006) — never expose full customer PII to anon
REVOKE EXECUTE ON FUNCTION public.get_verification_order_receipt(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_verification_order_receipt(TEXT) TO service_role;

-- 2. Harden purge_expired_verification_evidence search_path (006)
ALTER FUNCTION public.purge_expired_verification_evidence() SET search_path = public;
REVOKE EXECUTE ON FUNCTION public.purge_expired_verification_evidence() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_expired_verification_evidence() TO service_role;

-- 3. Restrict public reads on business_subscriptions (005) — hide payment_reference, amount_inr, billing internals
DROP POLICY IF EXISTS "Public can view business subscriptions" ON public.business_subscriptions;
-- Public badge status should be exposed via a safe view instead of raw billing rows
CREATE OR REPLACE VIEW public.public_business_subscription_badges AS
SELECT
    business_id,
    plan,
    status,
    expires_at
FROM public.business_subscriptions
WHERE status IN ('ACTIVE', 'TRIAL')
  AND (expires_at IS NULL OR expires_at > NOW());

GRANT SELECT ON public.public_business_subscription_badges TO anon, authenticated;

-- 4. Prevent authors from self-publishing or forging verification/metrics columns (004)
CREATE OR REPLACE FUNCTION public.guard_community_contribution_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Service role and verified admins can mutate any column
    IF auth.role() = 'service_role' OR public.is_admin() THEN
        RETURN NEW;
    END IF;

    -- Non-admin INSERT: force safe initial moderation & reputation fields
    IF TG_OP = 'INSERT' THEN
        NEW.status := 'PENDING_MODERATION';
        NEW.verification_state := 'UNVERIFIED';
        NEW.author_badge := 'LOCAL_CONTRIBUTOR';
        NEW.confirmations_count := 0;
        NEW.disputes_count := 0;
        NEW.ratings_count := 0;
        NEW.average_rating := 0;
        NEW.comments_count := 0;
        RETURN NEW;
    END IF;

    -- Non-admin UPDATE: freeze protected moderation & metric fields
    IF TG_OP = 'UPDATE' THEN
        NEW.status := OLD.status;
        NEW.verification_state := OLD.verification_state;
        NEW.author_badge := OLD.author_badge;
        NEW.confirmations_count := OLD.confirmations_count;
        NEW.disputes_count := OLD.disputes_count;
        NEW.ratings_count := OLD.ratings_count;
        NEW.average_rating := OLD.average_rating;
        NEW.comments_count := OLD.comments_count;
        RETURN NEW;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_community_contribution ON public.community_contributions;
CREATE TRIGGER trg_guard_community_contribution
    BEFORE INSERT OR UPDATE ON public.community_contributions
    FOR EACH ROW
    EXECUTE FUNCTION public.guard_community_contribution_mutation();

-- 5. Tighten verification_orders INSERT so anon users cannot spoof payment_status='PAID' or verification_status='VERIFIED' (006)
DROP POLICY IF EXISTS "Public can initiate verification order" ON public.verification_orders;
CREATE POLICY "Public can initiate pending verification order"
    ON public.verification_orders FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        payment_status = 'PENDING' AND
        verification_status = 'PAYMENT_PENDING' AND
        amount_inr >= 499.00
    );

-- 6. Tighten private_evidence_documents INSERT (003) — require authenticated owner or service_role
DROP POLICY IF EXISTS "Applicants or Admins can insert private evidence" ON public.private_evidence_documents;
CREATE POLICY "Applicants or Admins can insert private evidence"
    ON public.private_evidence_documents FOR INSERT
    TO authenticated
    WITH CHECK (
        applicant_user_id = auth.uid() OR public.is_admin()
    );

-- 7. Prevent self-escalation to ADMIN via profiles upsert/update (002/003)
CREATE OR REPLACE FUNCTION public.guard_profile_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF auth.role() = 'service_role' OR public.is_admin() THEN
        RETURN NEW;
    END IF;

    IF TG_OP = 'INSERT' AND NEW.role = 'ADMIN' THEN
        NEW.role := 'USER';
    END IF;

    IF TG_OP = 'UPDATE' AND NEW.role IS DISTINCT FROM OLD.role THEN
        NEW.role := OLD.role;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_role ON public.profiles;
CREATE TRIGGER trg_guard_profile_role
    BEFORE INSERT OR UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.guard_profile_role_escalation();
