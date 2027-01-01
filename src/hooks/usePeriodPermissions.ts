import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuthStore } from "@/stores/authStore";
import type { ActionPermissionKey } from "@/lib/permissions";

export type PermissionTarget =
  | { kind: "title"; id: string }
  | { kind: "user"; id: string };

export interface PeriodMenuPermissionRow {
  id: string;
  period_id: string;
  title_id: string | null;
  user_id: string | null;
  menu_id: string;
  created_at: string;
}

export interface PeriodActionPermissionRow {
  id: string;
  period_id: string;
  title_id: string | null;
  user_id: string | null;
  action_key: ActionPermissionKey;
  created_at: string;
}

// Use an untyped client handle for newly migrated tables/RPCs until supabase types are regenerated
const db = supabase as unknown as {
  from: (table: string) => ReturnType<typeof supabase.from>;
  rpc: (fn: string, args?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>;
};

export function usePeriodMenuPermissions(periodId: string | null) {
  return useQuery({
    queryKey: ["period-menu-permissions", periodId],
    enabled: !!periodId,
    queryFn: async () => {
      if (!periodId) return [] as PeriodMenuPermissionRow[];
      const { data, error } = await db
        .from("period_menu_permissions")
        .select("id, period_id, title_id, user_id, menu_id, created_at")
        .eq("period_id", periodId);
      if (error) throw error;
      return (data ?? []) as unknown as PeriodMenuPermissionRow[];
    },
  });
}

export function usePeriodActionPermissions(periodId: string | null) {
  return useQuery({
    queryKey: ["period-action-permissions", periodId],
    enabled: !!periodId,
    queryFn: async () => {
      if (!periodId) return [] as PeriodActionPermissionRow[];
      const { data, error } = await db
        .from("period_action_permissions")
        .select("id, period_id, title_id, user_id, action_key, created_at")
        .eq("period_id", periodId);
      if (error) throw error;
      return (data ?? []) as unknown as PeriodActionPermissionRow[];
    },
  });
}

export function useTogglePeriodMenuPermission() {
  const queryClient = useQueryClient();
  const fetchPermissions = useAuthStore((s) => s.fetchPermissions);
  const currentUserId = useAuthStore((s) => s.user?.id ?? null);

  return useMutation({
    mutationFn: async ({
      periodId,
      target,
      menuId,
      enabled,
    }: {
      periodId: string;
      target: PermissionTarget;
      menuId: string;
      enabled: boolean;
    }) => {
      if (enabled) {
        const payload =
          target.kind === "title"
            ? { period_id: periodId, title_id: target.id, user_id: null, menu_id: menuId, created_by: currentUserId }
            : { period_id: periodId, title_id: null, user_id: target.id, menu_id: menuId, created_by: currentUserId };
        const { error } = await db.from("period_menu_permissions").insert(payload as never);
        if (error) throw error;
      } else {
        const query = db
          .from("period_menu_permissions")
          .delete()
          .eq("period_id", periodId)
          .eq("menu_id", menuId);
        const { error } =
          target.kind === "title"
            ? await query.eq("title_id", target.id)
            : await query.eq("user_id", target.id);
        if (error) throw error;
      }
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["period-menu-permissions", vars.periodId] });
      fetchPermissions();
    },
  });
}

export function useTogglePeriodActionPermission() {
  const queryClient = useQueryClient();
  const fetchPermissions = useAuthStore((s) => s.fetchPermissions);
  const currentUserId = useAuthStore((s) => s.user?.id ?? null);

  return useMutation({
    mutationFn: async ({
      periodId,
      target,
      actionKey,
      enabled,
    }: {
      periodId: string;
      target: PermissionTarget;
      actionKey: ActionPermissionKey;
      enabled: boolean;
    }) => {
      if (enabled) {
        const payload =
          target.kind === "title"
            ? { period_id: periodId, title_id: target.id, user_id: null, action_key: actionKey, created_by: currentUserId }
            : { period_id: periodId, title_id: null, user_id: target.id, action_key: actionKey, created_by: currentUserId };
        const { error } = await db.from("period_action_permissions").insert(payload as never);
        if (error) throw error;
      } else {
        const query = db
          .from("period_action_permissions")
          .delete()
          .eq("period_id", periodId)
          .eq("action_key", actionKey);
        const { error } =
          target.kind === "title"
            ? await query.eq("title_id", target.id)
            : await query.eq("user_id", target.id);
        if (error) throw error;
      }
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["period-action-permissions", vars.periodId] });
      fetchPermissions();
    },
  });
}

export function useBulkSetTargetPermissions() {
  const queryClient = useQueryClient();
  const fetchPermissions = useAuthStore((s) => s.fetchPermissions);
  const currentUserId = useAuthStore((s) => s.user?.id ?? null);

  return useMutation({
    mutationFn: async ({
      periodId,
      target,
      menuIds,
      actionKeys,
    }: {
      periodId: string;
      target: PermissionTarget;
      menuIds?: string[];
      actionKeys?: ActionPermissionKey[];
    }) => {
      if (menuIds !== undefined) {
        const del = db.from("period_menu_permissions").delete().eq("period_id", periodId);
        const { error: delErr } =
          target.kind === "title"
            ? await del.eq("title_id", target.id)
            : await del.eq("user_id", target.id);
        if (delErr) throw delErr;

        if (menuIds.length > 0) {
          const rows = menuIds.map((menuId) =>
            target.kind === "title"
              ? { period_id: periodId, title_id: target.id, user_id: null, menu_id: menuId, created_by: currentUserId }
              : { period_id: periodId, title_id: null, user_id: target.id, menu_id: menuId, created_by: currentUserId },
          );
          const { error: insErr } = await db.from("period_menu_permissions").insert(rows as never);
          if (insErr) throw insErr;
        }
      }

      if (actionKeys !== undefined) {
        const del = db.from("period_action_permissions").delete().eq("period_id", periodId);
        const { error: delErr } =
          target.kind === "title"
            ? await del.eq("title_id", target.id)
            : await del.eq("user_id", target.id);
        if (delErr) throw delErr;

        if (actionKeys.length > 0) {
          const rows = actionKeys.map((actionKey) =>
            target.kind === "title"
              ? { period_id: periodId, title_id: target.id, user_id: null, action_key: actionKey, created_by: currentUserId }
              : { period_id: periodId, title_id: null, user_id: target.id, action_key: actionKey, created_by: currentUserId },
          );
          const { error: insErr } = await db.from("period_action_permissions").insert(rows as never);
          if (insErr) throw insErr;
        }
      }
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["period-menu-permissions", vars.periodId] });
      queryClient.invalidateQueries({ queryKey: ["period-action-permissions", vars.periodId] });
      fetchPermissions();
    },
  });
}

export interface AdminAccessDelegationRow {
  user_id: string;
  granted_by: string | null;
  created_at: string;
}

export function useAdminAccessDelegations(enabled: boolean) {
  return useQuery({
    queryKey: ["admin-access-delegations"],
    enabled,
    queryFn: async () => {
      const { data, error } = await db
        .from("admin_access_delegations")
        .select("user_id, granted_by, created_at");
      if (error) throw error;
      return (data ?? []) as unknown as AdminAccessDelegationRow[];
    },
  });
}

export function useToggleAdminAccessDelegation() {
  const queryClient = useQueryClient();
  const fetchPermissions = useAuthStore((s) => s.fetchPermissions);
  const currentUserId = useAuthStore((s) => s.user?.id ?? null);

  return useMutation({
    mutationFn: async ({
      userId,
      enabled,
    }: {
      userId: string;
      enabled: boolean;
    }) => {
      if (enabled) {
        const { error } = await db
          .from("admin_access_delegations")
          .insert({ user_id: userId, granted_by: currentUserId } as never);
        if (error) throw error;
      } else {
        const { error } = await db
          .from("admin_access_delegations")
          .delete()
          .eq("user_id", userId);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-access-delegations"] });
      fetchPermissions();
    },
  });
}

export function useCopyPeriodPermissions() {
  const queryClient = useQueryClient();
  const fetchPermissions = useAuthStore((s) => s.fetchPermissions);

  return useMutation({
    mutationFn: async ({
      sourcePeriodId,
      targetPeriodId,
    }: {
      sourcePeriodId: string;
      targetPeriodId: string;
    }) => {
      const { error } = await db.rpc("copy_period_permissions", {
        _source_period_id: sourcePeriodId,
        _target_period_id: targetPeriodId,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["period-menu-permissions", vars.targetPeriodId] });
      queryClient.invalidateQueries({ queryKey: ["period-action-permissions", vars.targetPeriodId] });
      fetchPermissions();
    },
  });
}
