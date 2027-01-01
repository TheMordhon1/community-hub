-- Active-period delegated menu & action permissions for dynamic titles and individual users

CREATE TABLE IF NOT EXISTS public.period_menu_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id uuid NOT NULL REFERENCES public.organization_periods(id) ON DELETE CASCADE,
  title_id uuid REFERENCES public.pengurus_titles(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  menu_id uuid NOT NULL REFERENCES public.menus(id) ON DELETE CASCADE,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT period_menu_permissions_target_xor CHECK (
    (title_id IS NOT NULL AND user_id IS NULL)
    OR (title_id IS NULL AND user_id IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_period_menu_perm_title
  ON public.period_menu_permissions (period_id, title_id, menu_id)
  WHERE title_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_period_menu_perm_user
  ON public.period_menu_permissions (period_id, user_id, menu_id)
  WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_period_menu_perm_period
  ON public.period_menu_permissions (period_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.period_menu_permissions TO authenticated;
GRANT ALL ON public.period_menu_permissions TO service_role;
ALTER TABLE public.period_menu_permissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view applicable menu permissions" ON public.period_menu_permissions;
CREATE POLICY "Users can view applicable menu permissions"
  ON public.period_menu_permissions FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR user_id = auth.uid()
    OR EXISTS (
      SELECT 1
      FROM public.organization_period_members opm
      WHERE opm.period_id = period_menu_permissions.period_id
        AND opm.user_id = auth.uid()
        AND opm.title_id = period_menu_permissions.title_id
    )
  );

DROP POLICY IF EXISTS "Admins can insert menu permissions" ON public.period_menu_permissions;
CREATE POLICY "Admins can insert menu permissions"
  ON public.period_menu_permissions FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can update menu permissions" ON public.period_menu_permissions;
CREATE POLICY "Admins can update menu permissions"
  ON public.period_menu_permissions FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can delete menu permissions" ON public.period_menu_permissions;
CREATE POLICY "Admins can delete menu permissions"
  ON public.period_menu_permissions FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

DROP TRIGGER IF EXISTS update_period_menu_permissions_updated_at ON public.period_menu_permissions;
CREATE TRIGGER update_period_menu_permissions_updated_at
  BEFORE UPDATE ON public.period_menu_permissions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Action permissions per period (title or user)
CREATE TABLE IF NOT EXISTS public.period_action_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id uuid NOT NULL REFERENCES public.organization_periods(id) ON DELETE CASCADE,
  title_id uuid REFERENCES public.pengurus_titles(id) ON DELETE CASCADE,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  action_key text NOT NULL,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT period_action_permissions_target_xor CHECK (
    (title_id IS NOT NULL AND user_id IS NULL)
    OR (title_id IS NULL AND user_id IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_period_action_perm_title
  ON public.period_action_permissions (period_id, title_id, action_key)
  WHERE title_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_period_action_perm_user
  ON public.period_action_permissions (period_id, user_id, action_key)
  WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_period_action_perm_period
  ON public.period_action_permissions (period_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.period_action_permissions TO authenticated;
GRANT ALL ON public.period_action_permissions TO service_role;
ALTER TABLE public.period_action_permissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view applicable action permissions" ON public.period_action_permissions;
CREATE POLICY "Users can view applicable action permissions"
  ON public.period_action_permissions FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR user_id = auth.uid()
    OR EXISTS (
      SELECT 1
      FROM public.organization_period_members opm
      WHERE opm.period_id = period_action_permissions.period_id
        AND opm.user_id = auth.uid()
        AND opm.title_id = period_action_permissions.title_id
    )
  );

DROP POLICY IF EXISTS "Admins can insert action permissions" ON public.period_action_permissions;
CREATE POLICY "Admins can insert action permissions"
  ON public.period_action_permissions FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can update action permissions" ON public.period_action_permissions;
CREATE POLICY "Admins can update action permissions"
  ON public.period_action_permissions FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins can delete action permissions" ON public.period_action_permissions;
CREATE POLICY "Admins can delete action permissions"
  ON public.period_action_permissions FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

DROP TRIGGER IF EXISTS update_period_action_permissions_updated_at ON public.period_action_permissions;
CREATE TRIGGER update_period_action_permissions_updated_at
  BEFORE UPDATE ON public.period_action_permissions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Admin-equivalent access delegations for specific users (admin-only management)
CREATE TABLE IF NOT EXISTS public.admin_access_delegations (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  granted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, DELETE ON public.admin_access_delegations TO authenticated;
GRANT ALL ON public.admin_access_delegations TO service_role;
ALTER TABLE public.admin_access_delegations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins and self can view admin delegations" ON public.admin_access_delegations;
CREATE POLICY "Admins and self can view admin delegations"
  ON public.admin_access_delegations FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.has_role(auth.uid(), 'admin'::app_role)
  );

DROP POLICY IF EXISTS "Only admins can grant admin delegations" ON public.admin_access_delegations;
CREATE POLICY "Only admins can grant admin delegations"
  ON public.admin_access_delegations FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Only admins can revoke admin delegations" ON public.admin_access_delegations;
CREATE POLICY "Only admins can revoke admin delegations"
  ON public.admin_access_delegations FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Extend public.has_role so admin-delegated users get full admin-equivalent access across all RLS policies
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
  OR (
    _role = 'admin'::app_role
    AND (
      public.is_menteri_sisdigi(_user_id)
      OR EXISTS (
        SELECT 1
        FROM public.admin_access_delegations aad
        WHERE aad.user_id = _user_id
      )
    )
  );
END;
$function$;

-- Permission evaluation functions (active period + admin override)
CREATE OR REPLACE FUNCTION public.has_action_permission(_user_id uuid, _action_key text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.has_role(_user_id, 'admin'::app_role)
    OR EXISTS (
      SELECT 1
      FROM public.organization_periods op
      JOIN public.period_action_permissions pap
        ON pap.period_id = op.id
      WHERE op.is_active = true
        AND pap.action_key = _action_key
        AND (
          pap.user_id = _user_id
          OR EXISTS (
            SELECT 1
            FROM public.organization_period_members opm
            WHERE opm.period_id = op.id
              AND opm.user_id = _user_id
              AND opm.title_id = pap.title_id
          )
        )
    );
$$;

REVOKE EXECUTE ON FUNCTION public.has_action_permission(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_action_permission(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.has_menu_permission(_user_id uuid, _menu_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.has_role(_user_id, 'admin'::app_role)
    OR EXISTS (
      SELECT 1
      FROM public.organization_periods op
      JOIN public.period_menu_permissions pmp
        ON pmp.period_id = op.id
      WHERE op.is_active = true
        AND pmp.menu_id = _menu_id
        AND (
          pmp.user_id = _user_id
          OR EXISTS (
            SELECT 1
            FROM public.organization_period_members opm
            WHERE opm.period_id = op.id
              AND opm.user_id = _user_id
              AND opm.title_id = pmp.title_id
          )
        )
    );
$$;

REVOKE EXECUTE ON FUNCTION public.has_menu_permission(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_menu_permission(uuid, uuid) TO authenticated;

-- Single RPC for the client to resolve active-period permissions cleanly
CREATE OR REPLACE FUNCTION public.get_my_active_permissions()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _is_admin boolean := false;
  _active_period_id uuid;
  _menu_ids jsonb := '[]'::jsonb;
  _action_keys jsonb := '[]'::jsonb;
BEGIN
  IF _uid IS NULL THEN
    RETURN jsonb_build_object(
      'active_period_id', NULL,
      'is_admin', false,
      'menu_ids', '[]'::jsonb,
      'action_keys', '[]'::jsonb
    );
  END IF;

  _is_admin := public.has_role(_uid, 'admin'::app_role);

  SELECT id INTO _active_period_id
  FROM public.organization_periods
  WHERE is_active = true
  LIMIT 1;

  IF _active_period_id IS NOT NULL AND NOT _is_admin THEN
    SELECT COALESCE(jsonb_agg(DISTINCT pmp.menu_id), '[]'::jsonb)
    INTO _menu_ids
    FROM public.period_menu_permissions pmp
    WHERE pmp.period_id = _active_period_id
      AND (
        pmp.user_id = _uid
        OR EXISTS (
          SELECT 1
          FROM public.organization_period_members opm
          WHERE opm.period_id = _active_period_id
            AND opm.user_id = _uid
            AND opm.title_id = pmp.title_id
        )
      );

    SELECT COALESCE(jsonb_agg(DISTINCT pap.action_key), '[]'::jsonb)
    INTO _action_keys
    FROM public.period_action_permissions pap
    WHERE pap.period_id = _active_period_id
      AND (
        pap.user_id = _uid
        OR EXISTS (
          SELECT 1
          FROM public.organization_period_members opm
          WHERE opm.period_id = _active_period_id
            AND opm.user_id = _uid
            AND opm.title_id = pap.title_id
        )
      );
  END IF;

  RETURN jsonb_build_object(
    'active_period_id', _active_period_id,
    'is_admin', _is_admin,
    'menu_ids', _menu_ids,
    'action_keys', _action_keys
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_my_active_permissions() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_active_permissions() TO authenticated;

CREATE OR REPLACE FUNCTION public.is_period_leadership(_user_id uuid, _period_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_period_members opm
    JOIN public.pengurus_titles pt ON pt.id = opm.title_id
    WHERE opm.period_id = _period_id
      AND opm.user_id = _user_id
      AND pt.name IN ('ketua', 'wakil_ketua')
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_period_leadership(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_period_leadership(uuid, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.has_active_title(_user_id uuid, _title_names text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_periods op
    JOIN public.organization_period_members opm ON opm.period_id = op.id
    JOIN public.pengurus_titles pt ON pt.id = opm.title_id
    WHERE op.is_active = true
      AND opm.user_id = _user_id
      AND pt.name = ANY(_title_names)
  );
$$;

REVOKE EXECUTE ON FUNCTION public.has_active_title(uuid, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_active_title(uuid, text[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.can_manage_titles(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.has_role(_user_id, 'admin'::app_role)
    OR public.has_active_title(_user_id, ARRAY['ketua', 'wakil_ketua'])
    OR EXISTS (
      SELECT 1
      FROM public.organization_period_members opm
      JOIN public.pengurus_titles pt ON pt.id = opm.title_id
      WHERE opm.user_id = _user_id
        AND pt.name IN ('ketua', 'wakil_ketua')
    )
    OR public.has_action_permission(_user_id, 'titles.manage');
$$;

REVOKE EXECUTE ON FUNCTION public.can_manage_titles(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_titles(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.can_manage_access(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.has_role(_user_id, 'admin'::app_role)
    OR public.has_active_title(_user_id, ARRAY['ketua', 'wakil_ketua'])
    OR public.has_action_permission(_user_id, 'access.manage');
$$;

REVOKE EXECUTE ON FUNCTION public.can_manage_access(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_access(uuid) TO authenticated;

-- Allow Admin or Ketua/Wakil of a period to manage that period's committee lineup
DROP POLICY IF EXISTS "Org managers can insert period members" ON public.organization_period_members;
CREATE POLICY "Org managers can insert period members"
  ON public.organization_period_members FOR INSERT TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.is_period_leadership(auth.uid(), period_id)
  );

DROP POLICY IF EXISTS "Org managers can update period members" ON public.organization_period_members;
CREATE POLICY "Org managers can update period members"
  ON public.organization_period_members FOR UPDATE TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.is_period_leadership(auth.uid(), period_id)
  )
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.is_period_leadership(auth.uid(), period_id)
  );

DROP POLICY IF EXISTS "Org managers can delete period members" ON public.organization_period_members;
CREATE POLICY "Org managers can delete period members"
  ON public.organization_period_members FOR DELETE TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::app_role)
    OR public.is_period_leadership(auth.uid(), period_id)
  );

-- Allow Admin, Ketua, Wakil Ketua (for their period), and delegated access managers to manage permissions
DROP POLICY IF EXISTS "Users can view applicable menu permissions" ON public.period_menu_permissions;
CREATE POLICY "Users can view applicable menu permissions"
  ON public.period_menu_permissions FOR SELECT TO authenticated
  USING (
    public.can_manage_access(auth.uid())
    OR public.is_period_leadership(auth.uid(), period_id)
    OR user_id = auth.uid()
    OR EXISTS (
      SELECT 1
      FROM public.organization_period_members opm
      WHERE opm.period_id = period_menu_permissions.period_id
        AND opm.user_id = auth.uid()
        AND opm.title_id = period_menu_permissions.title_id
    )
  );

DROP POLICY IF EXISTS "Admins can insert menu permissions" ON public.period_menu_permissions;
CREATE POLICY "Admins can insert menu permissions"
  ON public.period_menu_permissions FOR INSERT TO authenticated
  WITH CHECK (
    public.can_manage_access(auth.uid())
    OR public.is_period_leadership(auth.uid(), period_id)
  );

DROP POLICY IF EXISTS "Admins can update menu permissions" ON public.period_menu_permissions;
CREATE POLICY "Admins can update menu permissions"
  ON public.period_menu_permissions FOR UPDATE TO authenticated
  USING (
    public.can_manage_access(auth.uid())
    OR public.is_period_leadership(auth.uid(), period_id)
  )
  WITH CHECK (
    public.can_manage_access(auth.uid())
    OR public.is_period_leadership(auth.uid(), period_id)
  );

DROP POLICY IF EXISTS "Admins can delete menu permissions" ON public.period_menu_permissions;
CREATE POLICY "Admins can delete menu permissions"
  ON public.period_menu_permissions FOR DELETE TO authenticated
  USING (
    public.can_manage_access(auth.uid())
    OR public.is_period_leadership(auth.uid(), period_id)
  );

DROP POLICY IF EXISTS "Users can view applicable action permissions" ON public.period_action_permissions;
CREATE POLICY "Users can view applicable action permissions"
  ON public.period_action_permissions FOR SELECT TO authenticated
  USING (
    public.can_manage_access(auth.uid())
    OR public.is_period_leadership(auth.uid(), period_id)
    OR user_id = auth.uid()
    OR EXISTS (
      SELECT 1
      FROM public.organization_period_members opm
      WHERE opm.period_id = period_action_permissions.period_id
        AND opm.user_id = auth.uid()
        AND opm.title_id = period_action_permissions.title_id
    )
  );

DROP POLICY IF EXISTS "Admins can insert action permissions" ON public.period_action_permissions;
CREATE POLICY "Admins can insert action permissions"
  ON public.period_action_permissions FOR INSERT TO authenticated
  WITH CHECK (
    public.can_manage_access(auth.uid())
    OR public.is_period_leadership(auth.uid(), period_id)
  );

DROP POLICY IF EXISTS "Admins can update action permissions" ON public.period_action_permissions;
CREATE POLICY "Admins can update action permissions"
  ON public.period_action_permissions FOR UPDATE TO authenticated
  USING (
    public.can_manage_access(auth.uid())
    OR public.is_period_leadership(auth.uid(), period_id)
  )
  WITH CHECK (
    public.can_manage_access(auth.uid())
    OR public.is_period_leadership(auth.uid(), period_id)
  );

DROP POLICY IF EXISTS "Admins can delete action permissions" ON public.period_action_permissions;
CREATE POLICY "Admins can delete action permissions"
  ON public.period_action_permissions FOR DELETE TO authenticated
  USING (
    public.can_manage_access(auth.uid())
    OR public.is_period_leadership(auth.uid(), period_id)
  );

-- Allow Admin, Ketua, Wakil Ketua, and delegated title managers to manage pengurus_titles
DROP POLICY IF EXISTS "Admins can insert pengurus_titles" ON public.pengurus_titles;
CREATE POLICY "Admins can insert pengurus_titles"
  ON public.pengurus_titles FOR INSERT TO authenticated
  WITH CHECK (public.can_manage_titles(auth.uid()));

DROP POLICY IF EXISTS "Admins can update pengurus_titles" ON public.pengurus_titles;
CREATE POLICY "Admins can update pengurus_titles"
  ON public.pengurus_titles FOR UPDATE TO authenticated
  USING (public.can_manage_titles(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete pengurus_titles" ON public.pengurus_titles;
CREATE POLICY "Admins can delete pengurus_titles"
  ON public.pengurus_titles FOR DELETE TO authenticated
  USING (
    public.can_manage_titles(auth.uid())
    AND name NOT IN ('ketua', 'wakil_ketua', 'bendahara', 'sekretaris')
  );

-- Ensure core titles always exist and cannot be deleted or have their slug renamed
INSERT INTO public.pengurus_titles (name, display_name, has_finance_access, order_index)
VALUES
  ('ketua', 'Ketua', false, 1),
  ('wakil_ketua', 'Wakil Ketua', false, 2),
  ('sekretaris', 'Sekretaris', false, 3),
  ('bendahara', 'Bendahara', true, 4)
ON CONFLICT (name) DO NOTHING;

CREATE OR REPLACE FUNCTION public.protect_core_pengurus_titles()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.name IN ('ketua', 'wakil_ketua', 'bendahara', 'sekretaris') THEN
      RAISE EXCEPTION 'Jabatan inti (ketua, wakil_ketua, bendahara, sekretaris) tidak dapat dihapus';
    END IF;
    RETURN OLD;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF OLD.name IN ('ketua', 'wakil_ketua', 'bendahara', 'sekretaris')
       AND NEW.name IS DISTINCT FROM OLD.name THEN
      RAISE EXCEPTION 'Kode jabatan inti tidak dapat diubah';
    END IF;
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_core_pengurus_titles ON public.pengurus_titles;
CREATE TRIGGER trg_protect_core_pengurus_titles
  BEFORE UPDATE OR DELETE ON public.pengurus_titles
  FOR EACH ROW EXECUTE FUNCTION public.protect_core_pengurus_titles();

-- Admin/Ketua/Wakil helper to copy permissions from another period
CREATE OR REPLACE FUNCTION public.copy_period_permissions(_source_period_id uuid, _target_period_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT (public.can_manage_access(auth.uid()) OR public.is_period_leadership(auth.uid(), _target_period_id)) THEN
    RAISE EXCEPTION 'Hanya admin, ketua, atau wakil ketua yang dapat menyalin hak akses periode';
  END IF;

  IF _source_period_id = _target_period_id THEN
    RAISE EXCEPTION 'Periode sumber dan tujuan tidak boleh sama';
  END IF;

  INSERT INTO public.period_menu_permissions (period_id, title_id, user_id, menu_id, created_by)
  SELECT _target_period_id, title_id, user_id, menu_id, auth.uid()
  FROM public.period_menu_permissions
  WHERE period_id = _source_period_id
  ON CONFLICT DO NOTHING;

  INSERT INTO public.period_action_permissions (period_id, title_id, user_id, action_key, created_by)
  SELECT _target_period_id, title_id, user_id, action_key, auth.uid()
  FROM public.period_action_permissions
  WHERE period_id = _source_period_id
  ON CONFLICT DO NOTHING;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.copy_period_permissions(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.copy_period_permissions(uuid, uuid) TO authenticated;

-- Align legacy has_finance_access with active-period finance.manage permission
CREATE OR REPLACE FUNCTION public.has_finance_access(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_action_permission(_user_id, 'finance.manage');
$$;

-- Enforce delegated action permissions in core module RLS policies

-- Announcements
DROP POLICY IF EXISTS "Anyone can view published announcements" ON public.announcements;
CREATE POLICY "Anyone can view published announcements"
  ON public.announcements FOR SELECT TO authenticated
  USING (is_published = true OR public.has_action_permission(auth.uid(), 'announcements.manage'));

DROP POLICY IF EXISTS "Admins and Pengurus can insert announcements" ON public.announcements;
CREATE POLICY "Admins and Pengurus can insert announcements"
  ON public.announcements FOR INSERT TO authenticated
  WITH CHECK (public.has_action_permission(auth.uid(), 'announcements.manage'));

DROP POLICY IF EXISTS "Admins and Pengurus can update announcements" ON public.announcements;
CREATE POLICY "Admins and Pengurus can update announcements"
  ON public.announcements FOR UPDATE TO authenticated
  USING (public.has_action_permission(auth.uid(), 'announcements.manage'));

DROP POLICY IF EXISTS "Admins can delete announcements" ON public.announcements;
CREATE POLICY "Admins can delete announcements"
  ON public.announcements FOR DELETE TO authenticated
  USING (public.has_action_permission(auth.uid(), 'announcements.manage'));

-- Events
DROP POLICY IF EXISTS "Admins and Pengurus can view all events" ON public.events;
CREATE POLICY "Admins and Pengurus can view all events"
  ON public.events FOR SELECT TO authenticated
  USING (public.has_action_permission(auth.uid(), 'events.manage'));

DROP POLICY IF EXISTS "Admins and Pengurus can insert events" ON public.events;
DROP POLICY IF EXISTS "Admins and Pengurus can update events" ON public.events;
DROP POLICY IF EXISTS "Admins can delete events" ON public.events;
DROP POLICY IF EXISTS "Admins and Pengurus can manage events" ON public.events;
CREATE POLICY "Admins and Pengurus can manage events"
  ON public.events FOR ALL TO authenticated
  USING (public.has_action_permission(auth.uid(), 'events.manage'))
  WITH CHECK (public.has_action_permission(auth.uid(), 'events.manage'));

-- Finance records
DROP POLICY IF EXISTS "Bendahara and Admin can insert finance records" ON public.finance_records;
CREATE POLICY "Bendahara and Admin can insert finance records"
  ON public.finance_records FOR INSERT TO authenticated
  WITH CHECK (
    public.has_action_permission(auth.uid(), 'finance.manage')
    OR (payment_id IS NOT NULL AND public.has_action_permission(auth.uid(), 'payments.verify'))
  );

DROP POLICY IF EXISTS "Bendahara and Admin can update finance records" ON public.finance_records;
CREATE POLICY "Bendahara and Admin can update finance records"
  ON public.finance_records FOR UPDATE TO authenticated
  USING (public.has_action_permission(auth.uid(), 'finance.manage'));

DROP POLICY IF EXISTS "Bendahara and Admin can delete finance records" ON public.finance_records;
CREATE POLICY "Bendahara and Admin can delete finance records"
  ON public.finance_records FOR DELETE TO authenticated
  USING (public.has_action_permission(auth.uid(), 'finance.manage'));

-- Payments (residents keep own-house access; delegated actions control granular ops)
DROP POLICY IF EXISTS "Admins and Pengurus can insert payments" ON public.payments;
CREATE POLICY "Admins and Pengurus can insert payments"
  ON public.payments FOR INSERT TO authenticated
  WITH CHECK (
    public.has_action_permission(auth.uid(), 'payments.upload_other')
    OR public.has_action_permission(auth.uid(), 'payments.verify')
    OR public.has_action_permission(auth.uid(), 'payments.manage')
  );

DROP POLICY IF EXISTS "Admins and Pengurus can update payments" ON public.payments;
CREATE POLICY "Admins and Pengurus can update payments"
  ON public.payments FOR UPDATE TO authenticated
  USING (
    public.has_action_permission(auth.uid(), 'payments.verify')
    OR public.has_action_permission(auth.uid(), 'payments.manage')
    OR (auth.uid() = submitted_by AND status = 'pending')
  );

DROP POLICY IF EXISTS "Admins can delete payments" ON public.payments;
CREATE POLICY "Admins can delete payments"
  ON public.payments FOR DELETE TO authenticated
  USING (
    public.has_action_permission(auth.uid(), 'payments.manage')
    OR (auth.uid() = submitted_by AND status = 'pending')
  );

DROP POLICY IF EXISTS "payments_select_policy" ON public.payments;
DROP POLICY IF EXISTS "Users can view payments for their house" ON public.payments;
CREATE POLICY "payments_select_policy"
  ON public.payments FOR SELECT TO authenticated
  USING (
    public.has_action_permission(auth.uid(), 'payments.view_all')
    OR public.has_action_permission(auth.uid(), 'payments.verify')
    OR public.has_action_permission(auth.uid(), 'payments.manage')
    OR public.has_action_permission(auth.uid(), 'payments.export')
    OR public.has_action_permission(auth.uid(), 'finance.manage')
    OR EXISTS (
      SELECT 1
      FROM public.house_members hm
      WHERE hm.house_id = payments.house_id
        AND hm.user_id = auth.uid()
    )
  );

-- Complaints (residents keep own & public visibility; managers use complaints.manage)
DROP POLICY IF EXISTS "Users can view own complaints or admins/pengurus can view all" ON public.complaints;
DROP POLICY IF EXISTS "Users can view complaints based on visibility" ON public.complaints;
CREATE POLICY "Users can view complaints based on visibility"
  ON public.complaints FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    OR is_public = true
    OR public.has_action_permission(auth.uid(), 'complaints.manage')
  );

DROP POLICY IF EXISTS "Users can update own complaints or admins/pengurus can update all" ON public.complaints;
CREATE POLICY "Users can update own complaints or admins/pengurus can update all"
  ON public.complaints FOR UPDATE TO authenticated
  USING (
    auth.uid() = user_id
    OR public.has_action_permission(auth.uid(), 'complaints.manage')
  );

-- Polls
DROP POLICY IF EXISTS "Anyone can view active polls" ON public.polls;
CREATE POLICY "Anyone can view active polls"
  ON public.polls FOR SELECT TO authenticated
  USING (is_active = true OR public.has_action_permission(auth.uid(), 'polls.manage'));

DROP POLICY IF EXISTS "Admins and Pengurus can insert polls" ON public.polls;
CREATE POLICY "Admins and Pengurus can insert polls"
  ON public.polls FOR INSERT TO authenticated
  WITH CHECK (public.has_action_permission(auth.uid(), 'polls.manage'));

DROP POLICY IF EXISTS "Admins and Pengurus can update polls" ON public.polls;
CREATE POLICY "Admins and Pengurus can update polls"
  ON public.polls FOR UPDATE TO authenticated
  USING (public.has_action_permission(auth.uid(), 'polls.manage'));

DROP POLICY IF EXISTS "Admins can delete polls" ON public.polls;
CREATE POLICY "Admins can delete polls"
  ON public.polls FOR DELETE TO authenticated
  USING (public.has_action_permission(auth.uid(), 'polls.manage'));

-- Houses (residents keep own-house update policy; managers use houses.manage)
DROP POLICY IF EXISTS "Admins can insert houses" ON public.houses;
CREATE POLICY "Admins can insert houses"
  ON public.houses FOR INSERT TO authenticated
  WITH CHECK (public.has_action_permission(auth.uid(), 'houses.manage'));

DROP POLICY IF EXISTS "Admins can update houses" ON public.houses;
CREATE POLICY "Admins can update houses"
  ON public.houses FOR UPDATE TO authenticated
  USING (public.has_action_permission(auth.uid(), 'houses.manage'));

DROP POLICY IF EXISTS "Admins can delete houses" ON public.houses;
CREATE POLICY "Admins can delete houses"
  ON public.houses FOR DELETE TO authenticated
  USING (public.has_action_permission(auth.uid(), 'houses.manage'));

-- Gamification (if tables exist)
DO $$
BEGIN
  IF to_regclass('public.gamification_rules') IS NOT NULL THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins and Pengurus can manage gamification rules" ON public.gamification_rules';
    EXECUTE 'CREATE POLICY "Admins and Pengurus can manage gamification rules" ON public.gamification_rules FOR ALL TO authenticated USING (public.has_action_permission(auth.uid(), ''gamification.manage'')) WITH CHECK (public.has_action_permission(auth.uid(), ''gamification.manage''))';
  END IF;

  IF to_regclass('public.reward_items') IS NOT NULL THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins and Pengurus can manage reward items" ON public.reward_items';
    EXECUTE 'CREATE POLICY "Admins and Pengurus can manage reward items" ON public.reward_items FOR ALL TO authenticated USING (public.has_action_permission(auth.uid(), ''gamification.manage'')) WITH CHECK (public.has_action_permission(auth.uid(), ''gamification.manage''))';
  END IF;

  IF to_regclass('public.point_redemptions') IS NOT NULL THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins and Pengurus can manage point redemptions" ON public.point_redemptions';
    EXECUTE 'CREATE POLICY "Admins and Pengurus can manage point redemptions" ON public.point_redemptions FOR ALL TO authenticated USING (public.has_action_permission(auth.uid(), ''gamification.manage'')) WITH CHECK (public.has_action_permission(auth.uid(), ''gamification.manage''))';
  END IF;
END $$;

-- Seed admin menu entry for Kelola Hak Akses if missing
INSERT INTO public.menus (
  name, title, url, icon, is_active,
  show_in_sidebar_admin, show_in_admin_menu,
  order_index, color
)
SELECT
  'manage_access', 'Kelola Hak Akses', '/admin/access', 'ShieldCheck', true,
  true, true,
  COALESCE((SELECT MAX(order_index) + 1 FROM public.menus WHERE show_in_sidebar_admin = true), 5),
  'text-primary'
WHERE NOT EXISTS (
  SELECT 1 FROM public.menus WHERE url = '/admin/access'
);

-- Fix legacy functions/policies that checked user_roles directly instead of has_role / has_action_permission
DO $$
BEGIN
  IF to_regclass('public.schedules') IS NOT NULL THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins and pengurus can update schedules" ON public.schedules';
    EXECUTE 'DROP POLICY IF EXISTS "Admins and pengurus can delete schedules" ON public.schedules';
    EXECUTE 'CREATE POLICY "Admins and pengurus can update schedules" ON public.schedules FOR UPDATE TO authenticated USING (auth.uid() = created_by OR public.has_action_permission(auth.uid(), ''schedules.manage''))';
    EXECUTE 'CREATE POLICY "Admins and pengurus can delete schedules" ON public.schedules FOR DELETE TO authenticated USING (auth.uid() = created_by OR public.has_action_permission(auth.uid(), ''schedules.manage''))';
  END IF;

  IF to_regclass('public.app_settings') IS NOT NULL THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins and Pengurus can manage app settings" ON public.app_settings';
    EXECUTE 'CREATE POLICY "Admins and Pengurus can manage app settings" ON public.app_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), ''admin''::app_role) OR public.has_action_permission(auth.uid(), ''gamification.manage'')) WITH CHECK (public.has_role(auth.uid(), ''admin''::app_role) OR public.has_action_permission(auth.uid(), ''gamification.manage''))';
  END IF;

  IF to_regclass('public.match_participants') IS NOT NULL THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins and pengurus can manage match participants" ON public.match_participants';
    EXECUTE 'CREATE POLICY "Admins and pengurus can manage match participants" ON public.match_participants FOR ALL TO authenticated USING (public.has_action_permission(auth.uid(), ''competitions.manage'')) WITH CHECK (public.has_action_permission(auth.uid(), ''competitions.manage''))';
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.update_menu_orders(p_orders jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  item jsonb;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  FOR item IN SELECT * FROM jsonb_array_elements(p_orders)
  LOOP
    UPDATE public.menus
    SET order_index = (item->>'order_index')::integer
    WHERE id = (item->>'id')::uuid;
  END LOOP;
END;
$$;

-- Backfill active period permissions so existing pengurus retain their current access
DO $$
DECLARE
  _active_period_id uuid;
  _standard_actions text[] := ARRAY[
    'announcements.manage',
    'events.manage',
    'competitions.manage',
    'complaints.manage',
    'polls.manage',
    'houses.manage',
    'residents.manage',
    'inventory.manage',
    'rab.manage',
    'schedules.manage',
    'stores.manage',
    'contacts.manage',
    'gamification.manage'
  ];
BEGIN
  SELECT id INTO _active_period_id
  FROM public.organization_periods
  WHERE is_active = true
  LIMIT 1;

  IF _active_period_id IS NULL THEN
    RETURN;
  END IF;

  -- Backfill active pengurus menus for all existing pengurus titles
  INSERT INTO public.period_menu_permissions (period_id, title_id, menu_id)
  SELECT _active_period_id, pt.id, m.id
  FROM public.pengurus_titles pt
  CROSS JOIN public.menus m
  WHERE m.is_active = true
    AND (m.show_in_sidebar_pengurus = true OR m.show_in_pengurus_menu = true)
  ON CONFLICT DO NOTHING;

  -- Backfill standard pengurus actions for all existing pengurus titles
  INSERT INTO public.period_action_permissions (period_id, title_id, action_key)
  SELECT _active_period_id, pt.id, ak
  FROM public.pengurus_titles pt
  CROSS JOIN unnest(_standard_actions) AS ak
  ON CONFLICT DO NOTHING;

  -- Backfill finance & granular payment actions for titles with has_finance_access = true
  INSERT INTO public.period_action_permissions (period_id, title_id, action_key)
  SELECT _active_period_id, pt.id, ak
  FROM public.pengurus_titles pt
  CROSS JOIN unnest(ARRAY[
    'finance.manage',
    'payments.view_all',
    'payments.verify',
    'payments.upload_other',
    'payments.manage',
    'payments.export',
    'payments.reminder'
  ]) AS ak
  WHERE pt.has_finance_access = true
  ON CONFLICT DO NOTHING;
  -- Backfill title & access management for Ketua and Wakil Ketua in the active period
  INSERT INTO public.period_action_permissions (period_id, title_id, action_key)
  SELECT _active_period_id, pt.id, ak
  FROM public.pengurus_titles pt
  CROSS JOIN unnest(ARRAY['titles.manage', 'access.manage']) AS ak
  WHERE pt.name IN ('ketua', 'wakil_ketua')
  ON CONFLICT DO NOTHING;

  INSERT INTO public.period_menu_permissions (period_id, title_id, menu_id)
  SELECT _active_period_id, pt.id, m.id
  FROM public.pengurus_titles pt
  CROSS JOIN public.menus m
  WHERE pt.name IN ('ketua', 'wakil_ketua')
    AND m.is_active = true
    AND m.url IN ('/admin/titles', '/admin/access')
  ON CONFLICT DO NOTHING;
END $$;

NOTIFY pgrst, 'reload schema';
