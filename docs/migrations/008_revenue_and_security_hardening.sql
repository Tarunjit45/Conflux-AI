-- ==============================================================================
-- 008: CONFLUX REVENUE & SECURITY HARDENING MIGRATION (100% Defensive & Idempotent)
-- Fixes RLS gaps discovered in 003, 004, 005, and 006.
-- Safe to run regardless of which earlier migrations exist on the target database.
-- ==============================================================================

-- 1. Lock down SECURITY DEFINER receipt RPC (006) — only if it exists
DO $$
BEGIN
    IF to_regprocedure('public.get_verification_order_receipt(text)') IS NOT NULL THEN
        EXECUTE 'REVOKE EXECUTE ON FUNCTION public.get_verification_order_receipt(TEXT) FROM PUBLIC, anon';
        EXECUTE 'GRANT EXECUTE ON FUNCTION public.get_verification_order_receipt(TEXT) TO service_role';
        RAISE NOTICE 'Hardened public.get_verification_order_receipt(text)';
    ELSE
        RAISE NOTICE 'Skipping public.get_verification_order_receipt(text) — not present';
    END IF;
END $$;

-- 2. Harden purge_expired_verification_evidence search_path (006) — only if it exists
DO $$
BEGIN
    IF to_regprocedure('public.purge_expired_verification_evidence()') IS NOT NULL THEN
        EXECUTE 'ALTER FUNCTION public.purge_expired_verification_evidence() SET search_path = public';
        EXECUTE 'REVOKE EXECUTE ON FUNCTION public.purge_expired_verification_evidence() FROM PUBLIC, anon, authenticated';
        EXECUTE 'GRANT EXECUTE ON FUNCTION public.purge_expired_verification_evidence() TO service_role';
        RAISE NOTICE 'Hardened public.purge_expired_verification_evidence()';
    ELSE
        RAISE NOTICE 'Skipping public.purge_expired_verification_evidence() — not present';
    END IF;
END $$;

-- 3. Restrict public reads on business_subscriptions (005) — hide billing internals
DO $$
BEGIN
    IF to_regclass('public.business_subscriptions') IS NOT NULL THEN
        EXECUTE 'DROP POLICY IF EXISTS "Public can view business subscriptions" ON public.business_subscriptions';
        EXECUTE $v$
            CREATE OR REPLACE VIEW public.public_business_subscription_badges AS
            SELECT business_id, plan, status, expires_at
            FROM public.business_subscriptions
            WHERE status IN ('ACTIVE', 'TRIAL')
              AND (expires_at IS NULL OR expires_at > NOW())
        $v$;
        EXECUTE 'GRANT SELECT ON public.public_business_subscription_badges TO anon, authenticated';
        RAISE NOTICE 'Hardened public.business_subscriptions';
    ELSE
        RAISE NOTICE 'Skipping public.business_subscriptions — table not present';
    END IF;
END $$;

-- 4. Prevent authors from self-publishing or forging verification/metrics columns (004)
DO $$
BEGIN
    IF to_regclass('public.community_contributions') IS NOT NULL THEN
        CREATE OR REPLACE FUNCTION public.guard_community_contribution_mutation()
        RETURNS TRIGGER
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $fn$
        BEGIN
            IF auth.role() = 'service_role' OR public.is_admin() THEN
                RETURN NEW;
            END IF;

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
        $fn$;

        DROP TRIGGER IF EXISTS trg_guard_community_contribution ON public.community_contributions;
        CREATE TRIGGER trg_guard_community_contribution
            BEFORE INSERT OR UPDATE ON public.community_contributions
            FOR EACH ROW
            EXECUTE FUNCTION public.guard_community_contribution_mutation();
        RAISE NOTICE 'Hardened public.community_contributions';
    ELSE
        RAISE NOTICE 'Skipping public.community_contributions — table not present';
    END IF;
END $$;

-- 5. Tighten verification_orders INSERT so anon cannot spoof PAID/VERIFIED (006)
DO $$
BEGIN
    IF to_regclass('public.verification_orders') IS NOT NULL THEN
        DROP POLICY IF EXISTS "Public can initiate verification order" ON public.verification_orders;
        DROP POLICY IF EXISTS "Public can initiate pending verification order" ON public.verification_orders;
        CREATE POLICY "Public can initiate pending verification order"
            ON public.verification_orders FOR INSERT
            TO anon, authenticated
            WITH CHECK (
                payment_status = 'PENDING' AND
                verification_status = 'PAYMENT_PENDING' AND
                amount_inr >= 499.00
            );
        RAISE NOTICE 'Hardened public.verification_orders INSERT policy';
    ELSE
        RAISE NOTICE 'Skipping public.verification_orders — table not present';
    END IF;
END $$;

-- 6. Tighten private_evidence_documents INSERT (003)
DO $$
BEGIN
    IF to_regclass('public.private_evidence_documents') IS NOT NULL THEN
        DROP POLICY IF EXISTS "Applicants or Admins can insert private evidence" ON public.private_evidence_documents;
        CREATE POLICY "Applicants or Admins can insert private evidence"
            ON public.private_evidence_documents FOR INSERT
            TO authenticated
            WITH CHECK (
                applicant_user_id = auth.uid() OR public.is_admin()
            );
        RAISE NOTICE 'Hardened public.private_evidence_documents INSERT policy';
    ELSE
        RAISE NOTICE 'Skipping public.private_evidence_documents — table not present';
    END IF;
END $$;

-- 7. Prevent self-escalation to ADMIN via profiles upsert/update (002/003)
DO $$
BEGIN
    IF to_regclass('public.profiles') IS NOT NULL THEN
        CREATE OR REPLACE FUNCTION public.guard_profile_role_escalation()
        RETURNS TRIGGER
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $fn$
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
        $fn$;

        DROP TRIGGER IF EXISTS trg_guard_profile_role ON public.profiles;
        CREATE TRIGGER trg_guard_profile_role
            BEFORE INSERT OR UPDATE ON public.profiles
            FOR EACH ROW
            EXECUTE FUNCTION public.guard_profile_role_escalation();
        RAISE NOTICE 'Hardened public.profiles role escalation guard';
    ELSE
        RAISE NOTICE 'Skipping public.profiles — table not present';
    END IF;
END $$;
