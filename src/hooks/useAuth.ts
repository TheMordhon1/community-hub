import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuthStore } from '@/stores/authStore';

let authInitPromise: Promise<void> | null = null;
let authListenerBound = false;

async function hydrateUserSession(userId: string) {
  const { fetchProfile, fetchRole, fetchPermissions } = useAuthStore.getState();
  await Promise.all([
    fetchProfile(userId),
    fetchRole(userId),
    fetchPermissions(userId),
  ]);
}

function ensureAuthInitialized() {
  if (!authListenerBound) {
    authListenerBound = true;
    supabase.auth.onAuthStateChange((_event, session) => {
      const store = useAuthStore.getState();
      store.setSession(session);
      store.setUser(session?.user ?? null);

      if (session?.user) {
        // Defer Supabase calls with setTimeout to avoid auth lock deadlock
        setTimeout(() => {
          void hydrateUserSession(session.user.id).finally(() => {
            useAuthStore.getState().setIsLoading(false);
            useAuthStore.getState().setIsInitialized(true);
          });
        }, 0);
      } else {
        useAuthStore.setState({
          profile: null,
          role: null,
          pengurusTitle: null,
          hasFinanceAccess: false,
          hasAdminDelegation: false,
          activePeriodId: null,
          menuPermissions: [],
          actionPermissions: [],
          permissionsLoaded: true,
          isLoading: false,
          isInitialized: true,
        });
      }
    });
  }

  if (!authInitPromise) {
    authInitPromise = supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        const store = useAuthStore.getState();
        store.setSession(session);
        store.setUser(session?.user ?? null);

        if (session?.user) {
          await hydrateUserSession(session.user.id);
        } else {
          useAuthStore.setState({ permissionsLoaded: true });
        }
      })
      .finally(() => {
        useAuthStore.getState().setIsLoading(false);
        useAuthStore.getState().setIsInitialized(true);
      });
  }
}

export function useAuth() {
  const {
    user,
    session,
    profile,
    role,
    pengurusTitle,
    hasFinanceAccess,
    hasAdminDelegation,
    activePeriodId,
    menuPermissions,
    actionPermissions,
    permissionsLoaded,
    isLoading,
    isInitialized,
    fetchPermissions,
    signIn,
    signUp,
    signOut,
    isAdmin,
    isPengurus,
    isWarga,
    canManageContent,
    hasAction,
    hasMenu,
    hasAnyDelegatedAccess,
    canManageTitles,
    canManageAccess,
  } = useAuthStore();

  useEffect(() => {
    ensureAuthInitialized();
  }, []);

  return {
    user,
    session,
    profile,
    role,
    pengurusTitle,
    hasFinanceAccess,
    hasAdminDelegation,
    activePeriodId,
    menuPermissions,
    actionPermissions,
    permissionsLoaded,
    isLoading,
    isInitialized,
    isAuthenticated: !!user,
    signIn,
    signUp,
    signOut,
    fetchPermissions,
    isAdmin,
    isPengurus,
    isWarga,
    canManageContent,
    hasAction,
    hasMenu,
    hasAnyDelegatedAccess,
    canManageTitles,
    canManageAccess,
  };
}
