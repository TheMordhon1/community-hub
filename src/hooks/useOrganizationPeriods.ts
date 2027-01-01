import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type OrganizationPeriod = Tables<"organization_periods">;
export type PengurusTitle = Tables<"pengurus_titles">;

export interface PeriodMember {
  id: string;
  period_id: string;
  user_id: string;
  title_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  title_name: string;
  title_display_name: string;
  title_description: string | null;
  order_index: number;
}

export interface PeriodInput {
  name: string;
  start_year: number;
  end_year: number | null;
  /** ISO date (yyyy-MM-dd). */
  start_date: string;
  /** ISO date (yyyy-MM-dd), null = open-ended. */
  end_date: string | null;
  notes?: string | null;
}

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as { message: unknown }).message) : "Terjadi kesalahan";

export { errorMessage as getPeriodErrorMessage };

const KEYS = {
  periods: ["organization-periods"] as const,
  members: (periodId: string | null) => ["organization-period-members", periodId] as const,
};

/** Parse a yyyy-MM-dd string as a local date (avoids timezone shifts). */
export function parseIsoDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const shortDate = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });

type PeriodRange = Pick<OrganizationPeriod, "start_year" | "end_year" | "start_date" | "end_date">;

/** Format "1 Jan 2026 – 31 Des 2026", falling back to years for periods without dates. */
export function formatPeriodRange(p: PeriodRange): string {
  const start = parseIsoDate(p.start_date);
  const end = parseIsoDate(p.end_date);
  if (start) {
    return end ? `${shortDate.format(start)} – ${shortDate.format(end)}` : `Mulai ${shortDate.format(start)}`;
  }
  if (!p.end_year || p.end_year === p.start_year) return String(p.start_year);
  return `${p.start_year} - ${p.end_year}`;
}

export function useOrganizationPeriods() {
  return useQuery({
    queryKey: KEYS.periods,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("organization_periods")
        .select("*")
        .order("start_date", { ascending: false, nullsFirst: false })
        .order("start_year", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function usePengurusTitles() {
  return useQuery({
    queryKey: ["pengurus-titles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pengurus_titles")
        .select("*")
        .order("order_index", { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

export function usePeriodMembers(periodId: string | null) {
  return useQuery({
    queryKey: KEYS.members(periodId),
    enabled: !!periodId,
    queryFn: async (): Promise<PeriodMember[]> => {
      if (!periodId) return [];
      const { data: members, error } = await supabase
        .from("organization_period_members")
        .select("*")
        .eq("period_id", periodId);
      if (error) throw error;
      if (!members.length) return [];

      const [{ data: profiles, error: pErr }, { data: titles, error: tErr }] = await Promise.all([
        supabase.from("profiles").select("id, full_name, email, phone, avatar_url").in("id", members.map((m) => m.user_id)),
        supabase.from("pengurus_titles").select("*"),
      ]);
      if (pErr) throw pErr;
      if (tErr) throw tErr;

      const profileMap = new Map(profiles.map((p) => [p.id, p]));
      const titleMap = new Map(titles.map((t) => [t.id, t]));

      return members
        .map((m): PeriodMember | null => {
          const profile = profileMap.get(m.user_id);
          const title = titleMap.get(m.title_id);
          if (!profile || !title) return null;
          return {
            id: m.id,
            period_id: m.period_id,
            user_id: m.user_id,
            title_id: m.title_id,
            full_name: profile.full_name,
            email: profile.email,
            phone: profile.phone,
            avatar_url: profile.avatar_url,
            title_name: title.name,
            title_display_name: title.display_name,
            title_description: title.description,
            order_index: title.order_index ?? 0,
          };
        })
        .filter((m): m is PeriodMember => m !== null)
        .sort((a, b) => a.order_index - b.order_index || a.full_name.localeCompare(b.full_name));
    },
  });
}

export function useAllProfiles(enabled: boolean) {
  return useQuery({
    queryKey: ["organization-all-profiles"],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, avatar_url")
        .order("full_name", { ascending: true });
      if (error) throw error;
      return data;
    },
  });
}

function useInvalidateAll() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: KEYS.periods });
    qc.invalidateQueries({ queryKey: ["organization-period-members"] });
    qc.invalidateQueries({ queryKey: ["organization-structure"] });
    qc.invalidateQueries({ queryKey: ["admin-users"] });
  };
}

export function useCreatePeriod() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: async ({ input, copyFromPeriodId }: { input: PeriodInput; copyFromPeriodId: string | null }) => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: period, error } = await supabase
        .from("organization_periods")
        .insert({ ...input, is_active: false, created_by: user?.id ?? null })
        .select()
        .single();
      if (error) throw error;

      if (copyFromPeriodId) {
        const { data: src, error: srcErr } = await supabase
          .from("organization_period_members")
          .select("user_id, title_id")
          .eq("period_id", copyFromPeriodId);
        if (srcErr) throw srcErr;
        if (src.length) {
          const { error: insErr } = await supabase
            .from("organization_period_members")
            .insert(src.map((m) => ({ period_id: period.id, user_id: m.user_id, title_id: m.title_id })));
          if (insErr) throw insErr;
        }
      }
      return period;
    },
    onSuccess: invalidate,
  });
}

export function useUpdatePeriod() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: PeriodInput }) => {
      const { error } = await supabase.from("organization_periods").update(input).eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeletePeriod() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("organization_periods").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useActivatePeriod() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.rpc("activate_organization_period", { _period_id: id });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useUpsertPeriodMember() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: async (input: { period_id: string; user_id: string; title_id: string }) => {
      const { error } = await supabase
        .from("organization_period_members")
        .upsert(input, { onConflict: "period_id,user_id" });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useTitleUsageHistory(enabled = true) {
  return useQuery({
    queryKey: ["pengurus-titles-period-history"],
    enabled,
    queryFn: async () => {
      const [{ data: members, error: mErr }, { data: periods, error: pErr }] = await Promise.all([
        supabase.from("organization_period_members").select("title_id, period_id"),
        supabase.from("organization_periods").select("id, name"),
      ]);
      if (mErr) throw mErr;
      if (pErr) throw pErr;

      const periodNameById = new Map((periods ?? []).map((p) => [p.id, p.name]));
      const historyMap: Record<string, string[]> = {};
      (members ?? []).forEach((row) => {
        const periodName = periodNameById.get(row.period_id);
        if (!periodName) return;
        const list = historyMap[row.title_id] ?? [];
        if (!list.includes(periodName)) {
          list.push(periodName);
          historyMap[row.title_id] = list;
        }
      });
      return historyMap;
    },
  });
}

export function useCreatePengurusTitle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (displayName: string) => {
      const trimmed = displayName.trim();
      const slug = trimmed
        .toLowerCase()
        .replace(/[^a-z0-9\s_]+/g, "")
        .replace(/\s+/g, "_");
      if (!slug) {
        throw new Error("Nama jabatan tidak valid");
      }

      const { data: maxRow } = await supabase
        .from("pengurus_titles")
        .select("order_index")
        .order("order_index", { ascending: false })
        .limit(1)
        .maybeSingle();

      const nextOrder = (maxRow?.order_index ?? 0) + 1;
      const { data, error } = await supabase
        .from("pengurus_titles")
        .insert({
          name: slug,
          display_name: trimmed,
          has_finance_access: false,
          order_index: nextOrder,
        })
        .select("*")
        .single();
      if (error) throw error;
      return data as PengurusTitle;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pengurus-titles"] });
    },
  });
}

export function useRemovePeriodMember() {
  const invalidate = useInvalidateAll();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("organization_period_members").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}
