import { create } from 'zustand';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { AppRole, PengurusTitle, Profile } from '@/types/database';
import {
  hasActionPermission,
  hasMenuPermission,
  isLeadershipTitle,
  type ActionPermissionKey,
} from '@/lib/permissions';

interface ActivePermissionsRpcResult {
  active_period_id: string | null;
  is_admin: boolean;
  menu_ids: string[];
  action_keys: string[];
}

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: AppRole | null;
  pengurusTitle: PengurusTitle | null;
  hasFinanceAccess: boolean;
  activePeriodId: string | null;
  menuPermissions: string[];
  actionPermissions: string[];
  permissionsLoaded: boolean;
  isLoading: boolean;
  isInitialized: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  setProfile: (profile: Profile | null) => void;
  setRole: (role: AppRole | null) => void;
  setPengurusTitle: (title: PengurusTitle | null) => void;
  setHasFinanceAccess: (hasAccess: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setIsInitialized: (initialized: boolean) => void;

  // Auth operations
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null; userId?: string }>;
  signOut: () => Promise<void>;

  // Data fetching
  fetchProfile: (userId: string) => Promise<void>;
  fetchRole: (userId: string) => Promise<void>;
  fetchPermissions: () => Promise<void>;

  // Helpers
  isAdmin: () => boolean;
  isPengurus: () => boolean;
  isWarga: () => boolean;
  canManageContent: () => boolean;
  hasAction: (action: ActionPermissionKey) => boolean;
  hasMenu: (menuId: string) => boolean;
  hasAnyDelegatedAccess: () => boolean;
  canManageTitles: () => boolean;
  canManageAccess: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  profile: null,
  role: null,
  pengurusTitle: null,
  hasFinanceAccess: false,
  activePeriodId: null,
  menuPermissions: [],
  actionPermissions: [],
  permissionsLoaded: false,
  isLoading: true,
  isInitialized: false,

  setUser: (user) => set({ user }),
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  setRole: (role) => set({ role }),
  setPengurusTitle: (pengurusTitle) => set({ pengurusTitle }),
  setHasFinanceAccess: (hasFinanceAccess) => set({ hasFinanceAccess }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setIsInitialized: (isInitialized) => set({ isInitialized }),

  signIn: async (email, password) => {
    set({ isLoading: true });
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    set({ isLoading: false });
    return { error: error as Error | null };
  },

  signUp: async (email, password, fullName) => {
    set({ isLoading: true });
    const redirectUrl = `${window.location.origin}/`;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: fullName,
        },
      },
    });

    set({ isLoading: false });
    return { error: error as Error | null, userId: data?.user?.id };
  },

  signOut: async () => {
    set({ isLoading: true });
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Supabase signOut error:", err);
    } finally {
      // Force clear any supabase auth local storage values
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.startsWith("sb-") || key.includes("supabase"))) {
            localStorage.removeItem(key);
          }
        }
      } catch (storageErr) {
        console.error("Failed to clear local storage:", storageErr);
      }
      set({
        user: null,
        session: null,
        profile: null,
        role: null,
        pengurusTitle: null,
        hasFinanceAccess: false,
        activePeriodId: null,
        menuPermissions: [],
        actionPermissions: [],
        permissionsLoaded: false,
        isLoading: false,
      });
      window.location.href = "/login";
    }
  },

  fetchProfile: async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (!error && data) {
      set({ profile: data as Profile });
    }
  },

  fetchRole: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role, title_id, pengurus_titles(name, has_finance_access)')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Fetch role error:', error);
        return;
      }

      if (data) {
        const titleData = data.pengurus_titles as { name: string; has_finance_access: boolean } | null;
        set({
          role: data.role as AppRole,
          pengurusTitle: titleData?.name as PengurusTitle | null,
          hasFinanceAccess: titleData?.has_finance_access ?? false
        });
      } else {
        // Default to warga if no role found
        set({ role: 'warga', pengurusTitle: null, hasFinanceAccess: false });
      }
    } catch (err) {
      console.error('Fetch role unexpected error:', err);
    }
  },

  fetchPermissions: async () => {
    try {
      const rpc = supabase.rpc as unknown as (
        fn: string,
      ) => Promise<{ data: ActivePermissionsRpcResult | null; error: { message: string } | null }>;
      const { data, error } = await rpc('get_my_active_permissions');

      if (error) {
        console.warn('Fetch active permissions warning:', error.message);
        set({ permissionsLoaded: true });
        return;
      }

      if (data) {
        const menuIds = Array.isArray(data.menu_ids) ? data.menu_ids : [];
        const actionKeys = Array.isArray(data.action_keys) ? data.action_keys : [];
        const isAdminResult = Boolean(data.is_admin);
        set({
          activePeriodId: data.active_period_id ?? null,
          menuPermissions: menuIds,
          actionPermissions: actionKeys,
          hasFinanceAccess:
            isAdminResult ||
            actionKeys.includes('finance.manage') ||
            actionKeys.includes('payments.view_all') ||
            actionKeys.includes('payments.verify'),
          permissionsLoaded: true,
        });
      } else {
        set({
          activePeriodId: null,
          menuPermissions: [],
          actionPermissions: [],
          permissionsLoaded: true,
        });
      }
    } catch (err) {
      console.error('Fetch permissions unexpected error:', err);
      set({ permissionsLoaded: true });
    }
  },

  isAdmin: () => {
    const role = get().role;
    const title = get().pengurusTitle;
    return role === 'admin' || title === 'menteri_sisdigi';
  },
  isPengurus: () => get().role === 'pengurus',
  isWarga: () => get().role === 'warga',
  hasAction: (action) => hasActionPermission(get().isAdmin(), get().actionPermissions, action),
  hasMenu: (menuId) => hasMenuPermission(get().isAdmin(), get().menuPermissions, menuId),
  hasAnyDelegatedAccess: () =>
    get().isAdmin() ||
    get().menuPermissions.length > 0 ||
    get().actionPermissions.length > 0,
  canManageTitles: () => {
    const { isAdmin, role, pengurusTitle, hasAction } = get();
    return (
      isAdmin() ||
      (role === 'pengurus' && isLeadershipTitle(pengurusTitle)) ||
      hasAction('titles.manage')
    );
  },
  canManageAccess: () => {
    const { isAdmin, role, pengurusTitle, hasAction } = get();
    return (
      isAdmin() ||
      (role === 'pengurus' && isLeadershipTitle(pengurusTitle)) ||
      hasAction('access.manage')
    );
  },
  canManageContent: () => {
    const { isAdmin, actionPermissions } = get();
    return isAdmin() || actionPermissions.length > 0;
  },
}));
