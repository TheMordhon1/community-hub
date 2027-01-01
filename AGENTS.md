# Project rules

- Admin checks in the database go through `public.has_role(uid, 'admin')`, which also returns true for holders of the `menteri_sisdigi` title and users listed in `public.admin_access_delegations`; the client mirrors this in `authStore.isAdmin()`. Why: one place grants admin-equivalent access so RLS policies and UI stay in sync.
- Delegated menu/action access is stored per active organization period for either a dynamic title or a user, and enforced by database permission checks; admins retain full access. Why: changing committee titles must not bypass or lose authorization rules.
- Global library search uses fresh, minimal, role-scoped client queries and relies on database RLS; it never indexes broader page caches. Why: search must not widen existing data access or expose unneeded fields.
