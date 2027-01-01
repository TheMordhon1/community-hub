import { useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarRange,
  CheckCircle2,
  Copy,
  Info,
  Loader2,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMenus } from "@/hooks/useMenus";
import {
  formatPeriodRange,
  useAllProfiles,
  useOrganizationPeriods,
  usePengurusTitles,
  usePeriodMembers,
} from "@/hooks/useOrganizationPeriods";
import {
  useAdminAccessDelegations,
  useBulkSetTargetPermissions,
  useCopyPeriodPermissions,
  usePeriodActionPermissions,
  usePeriodMenuPermissions,
  useToggleAdminAccessDelegation,
  useTogglePeriodActionPermission,
  useTogglePeriodMenuPermission,
  type PermissionTarget,
} from "@/hooks/usePeriodPermissions";
import {
  ACTION_PERMISSIONS,
  ADMIN_ONLY_MENU_URLS,
  isLeadershipTitle,
  type ActionPermissionKey,
} from "@/lib/permissions";
import { DynamicIcon } from "@/components/DynamicIcon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn, getInitials } from "@/lib/utils";
import type { Menu } from "@/types/menu";

const ACTION_GROUPS = Array.from(
  ACTION_PERMISSIONS.reduce((map, perm) => {
    const list = map.get(perm.group) ?? [];
    list.push(perm);
    map.set(perm.group, list);
    return map;
  }, new Map<string, (typeof ACTION_PERMISSIONS)[number][]>()),
);

export default function AdminAccessControl() {
  const {
    user,
    role,
    isAdmin,
    canManageAccess,
    isInitialized,
    isLoading: authLoading,
    permissionsLoaded,
  } = useAuth();
  const isCurrentUserAdmin = isAdmin();
  const baseCanManage = canManageAccess();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [mode, setMode] = useState<"title" | "user">("title");
  const [selectedTitleId, setSelectedTitleId] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [copyDialogOpen, setCopyDialogOpen] = useState(false);
  const [copySourcePeriodId, setCopySourcePeriodId] = useState<string>("");

  const { data: periods = [], isLoading: periodsLoading } = useOrganizationPeriods();
  const activePeriod = periods.find((p) => p.is_active) ?? null;
  const requestedPeriodId = searchParams.get("periode");
  const selectedPeriod =
    periods.find((p) => p.id === requestedPeriodId) ?? activePeriod ?? periods[0] ?? null;

  const { data: titles = [], isLoading: titlesLoading } = usePengurusTitles();
  const { data: periodMembers = [], isLoading: membersLoading } = usePeriodMembers(selectedPeriod?.id ?? null);
  const isSelectedPeriodLeadership = periodMembers.some(
    (m) => m.user_id === user?.id && isLeadershipTitle(m.title_name),
  );
  const canManage = baseCanManage || isSelectedPeriodLeadership;

  const { data: profiles = [], isLoading: profilesLoading } = useAllProfiles(canManage);
  const { data: allMenus = [], isLoading: menusLoading } = useMenus();

  const { data: menuPerms = [], isLoading: menuPermsLoading } = usePeriodMenuPermissions(
    selectedPeriod?.id ?? null,
  );
  const { data: actionPerms = [], isLoading: actionPermsLoading } = usePeriodActionPermissions(
    selectedPeriod?.id ?? null,
  );
  const { data: adminDelegations = [] } = useAdminAccessDelegations(isCurrentUserAdmin);

  const toggleMenuMutation = useTogglePeriodMenuPermission();
  const toggleActionMutation = useTogglePeriodActionPermission();
  const toggleAdminDelegationMutation = useToggleAdminAccessDelegation();
  const bulkSetMutation = useBulkSetTargetPermissions();
  const copyPeriodMutation = useCopyPeriodPermissions();

  const adminDelegatedUserIds = useMemo(
    () => new Set(adminDelegations.map((d) => d.user_id)),
    [adminDelegations],
  );

  // Delegatable menus: active pengurus & admin menus (excluding strictly admin-only /admin/access)
  const delegatableMenus = useMemo(() => {
    const active = allMenus.filter((m) => m.is_active && !ADMIN_ONLY_MENU_URLS.has(m.url));
    const pengurusMenus = active.filter(
      (m) => m.show_in_sidebar_pengurus || m.show_in_pengurus_menu,
    );
    const adminMenus = active.filter(
      (m) =>
        (m.show_in_sidebar_admin || m.show_in_admin_menu) &&
        !pengurusMenus.some((pm) => pm.id === m.id),
    );
    return {
      pengurusMenus,
      adminMenus,
      all: [...pengurusMenus, ...adminMenus],
    };
  }, [allMenus]);

  const effectiveTitleId = selectedTitleId ?? titles[0]?.id ?? null;
  const selectedTitle = titles.find((t) => t.id === effectiveTitleId) ?? null;

  const filteredProfiles = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    const list = q
      ? profiles.filter(
          (p) =>
            p.full_name.toLowerCase().includes(q) ||
            p.email.toLowerCase().includes(q),
        )
      : profiles;

    const userIdsWithDirectPerms = new Set([
      ...menuPerms.filter((p) => p.user_id).map((p) => p.user_id!),
      ...actionPerms.filter((p) => p.user_id).map((p) => p.user_id!),
    ]);
    const periodMemberUserIds = new Set(periodMembers.map((m) => m.user_id));

    return [...list].sort((a, b) => {
      const aScore =
        (adminDelegatedUserIds.has(a.id) ? 4 : 0) +
        (userIdsWithDirectPerms.has(a.id) ? 2 : 0) +
        (periodMemberUserIds.has(a.id) ? 1 : 0);
      const bScore =
        (adminDelegatedUserIds.has(b.id) ? 4 : 0) +
        (userIdsWithDirectPerms.has(b.id) ? 2 : 0) +
        (periodMemberUserIds.has(b.id) ? 1 : 0);
      if (aScore !== bScore) return bScore - aScore;
      return a.full_name.localeCompare(b.full_name);
    });
  }, [profiles, userSearch, menuPerms, actionPerms, periodMembers, adminDelegatedUserIds]);

  const effectiveUserId = selectedUserId ?? filteredProfiles[0]?.id ?? null;
  const selectedProfile = profiles.find((p) => p.id === effectiveUserId) ?? null;
  const selectedUserPeriodMember = periodMembers.find((m) => m.user_id === effectiveUserId) ?? null;

  const activeTarget: PermissionTarget | null =
    mode === "title"
      ? effectiveTitleId
        ? { kind: "title", id: effectiveTitleId }
        : null
      : effectiveUserId
        ? { kind: "user", id: effectiveUserId }
        : null;

  const isSelectedTitleFullAdmin =
    mode === "title" && selectedTitle?.name === "menteri_sisdigi";

  const isSelectedUserDelegatedAdmin =
    mode === "user" && !!effectiveUserId && adminDelegatedUserIds.has(effectiveUserId);

  const isSelectedUserFullAdmin =
    mode === "user" &&
    (selectedUserPeriodMember?.title_name === "menteri_sisdigi" || isSelectedUserDelegatedAdmin);

  const targetMenuSet = useMemo(() => {
    if (!activeTarget) return new Set<string>();
    return new Set(
      menuPerms
        .filter((p) =>
          activeTarget.kind === "title"
            ? p.title_id === activeTarget.id
            : p.user_id === activeTarget.id,
        )
        .map((p) => p.menu_id),
    );
  }, [activeTarget, menuPerms]);

  const targetActionSet = useMemo(() => {
    if (!activeTarget) return new Set<ActionPermissionKey>();
    return new Set(
      actionPerms
        .filter((p) =>
          activeTarget.kind === "title"
            ? p.title_id === activeTarget.id
            : p.user_id === activeTarget.id,
        )
        .map((p) => p.action_key),
    );
  }, [activeTarget, actionPerms]);

  // For user mode, also compute permissions inherited from their title in this period
  const inheritedMenuSet = useMemo(() => {
    if (mode !== "user" || !selectedUserPeriodMember) return new Set<string>();
    return new Set(
      menuPerms
        .filter((p) => p.title_id === selectedUserPeriodMember.title_id)
        .map((p) => p.menu_id),
    );
  }, [mode, selectedUserPeriodMember, menuPerms]);

  const inheritedActionSet = useMemo(() => {
    if (mode !== "user" || !selectedUserPeriodMember) return new Set<ActionPermissionKey>();
    return new Set(
      actionPerms
        .filter((p) => p.title_id === selectedUserPeriodMember.title_id)
        .map((p) => p.action_key),
    );
  }, [mode, selectedUserPeriodMember, actionPerms]);

  const titleStats = useMemo(() => {
    const memberCount = new Map<string, number>();
    periodMembers.forEach((m) => {
      memberCount.set(m.title_id, (memberCount.get(m.title_id) ?? 0) + 1);
    });
    const permCount = new Map<string, number>();
    menuPerms.forEach((p) => {
      if (p.title_id) permCount.set(p.title_id, (permCount.get(p.title_id) ?? 0) + 1);
    });
    actionPerms.forEach((p) => {
      if (p.title_id) permCount.set(p.title_id, (permCount.get(p.title_id) ?? 0) + 1);
    });
    return { memberCount, permCount };
  }, [periodMembers, menuPerms, actionPerms]);

  const userDirectPermCount = useMemo(() => {
    const map = new Map<string, number>();
    menuPerms.forEach((p) => {
      if (p.user_id) map.set(p.user_id, (map.get(p.user_id) ?? 0) + 1);
    });
    actionPerms.forEach((p) => {
      if (p.user_id) map.set(p.user_id, (map.get(p.user_id) ?? 0) + 1);
    });
    return map;
  }, [menuPerms, actionPerms]);

  const memberByUserId = useMemo(
    () => new Map(periodMembers.map((m) => [m.user_id, m])),
    [periodMembers],
  );

  if (!isInitialized || authLoading || !permissionsLoaded || (!baseCanManage && (periodsLoading || membersLoading))) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!canManage) {
    return <Navigate to="/dashboard" replace />;
  }

  const selectPeriod = (id: string) => {
    if (activePeriod && id === activePeriod.id) setSearchParams({});
    else setSearchParams({ periode: id });
  };

  const handleToggleMenu = (menu: Menu, nextChecked: boolean) => {
    if (!selectedPeriod || !activeTarget) return;
    toggleMenuMutation.mutate(
      {
        periodId: selectedPeriod.id,
        target: activeTarget,
        menuId: menu.id,
        enabled: nextChecked,
      },
      {
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Gagal menyimpan akses menu",
            description: err instanceof Error ? err.message : "Terjadi kesalahan",
          });
        },
      },
    );
  };

  const handleToggleAction = (actionKey: ActionPermissionKey, nextChecked: boolean) => {
    if (!selectedPeriod || !activeTarget) return;
    toggleActionMutation.mutate(
      {
        periodId: selectedPeriod.id,
        target: activeTarget,
        actionKey,
        enabled: nextChecked,
      },
      {
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Gagal menyimpan akses aksi",
            description: err instanceof Error ? err.message : "Terjadi kesalahan",
          });
        },
      },
    );
  };

  const handleGrantAll = () => {
    if (!selectedPeriod || !activeTarget) return;
    bulkSetMutation.mutate(
      {
        periodId: selectedPeriod.id,
        target: activeTarget,
        menuIds: delegatableMenus.pengurusMenus.map((m) => m.id),
        actionKeys: ACTION_PERMISSIONS.map((a) => a.key),
      },
      {
        onSuccess: () => {
          toast({
            title: "Hak akses diperbarui",
            description: "Semua menu pengurus dan aksi modul telah diaktifkan.",
          });
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Gagal memperbarui hak akses",
            description: err instanceof Error ? err.message : "Terjadi kesalahan",
          });
        },
      },
    );
  };

  const handleClearAll = () => {
    if (!selectedPeriod || !activeTarget) return;
    bulkSetMutation.mutate(
      {
        periodId: selectedPeriod.id,
        target: activeTarget,
        menuIds: [],
        actionKeys: [],
      },
      {
        onSuccess: () => {
          toast({
            title: "Hak akses dikosongkan",
            description: "Semua delegasi langsung pada target ini telah dihapus.",
          });
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Gagal menghapus hak akses",
            description: err instanceof Error ? err.message : "Terjadi kesalahan",
          });
        },
      },
    );
  };

  const handleCopyFromPeriod = () => {
    if (!selectedPeriod || !copySourcePeriodId) return;
    copyPeriodMutation.mutate(
      {
        sourcePeriodId: copySourcePeriodId,
        targetPeriodId: selectedPeriod.id,
      },
      {
        onSuccess: () => {
          toast({
            title: "Hak akses disalin",
            description: "Pengaturan menu dan aksi dari periode sumber telah disalin.",
          });
          setCopyDialogOpen(false);
          setCopySourcePeriodId("");
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Gagal menyalin hak akses",
            description: err instanceof Error ? err.message : "Terjadi kesalahan",
          });
        },
      },
    );
  };

  const handleToggleAdminDelegation = (userId: string, nextChecked: boolean) => {
    toggleAdminDelegationMutation.mutate(
      { userId, enabled: nextChecked },
      {
        onSuccess: () => {
          toast({
            title: nextChecked ? "Akses setara admin diberikan" : "Akses setara admin dicabut",
            description: nextChecked
              ? "Pengguna kini memiliki seluruh hak akses setara admin di aplikasi dan database."
              : "Pengguna kembali mengikuti hak akses jabatan atau delegasi per periode.",
          });
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Gagal memperbarui akses admin",
            description: err instanceof Error ? err.message : "Terjadi kesalahan",
          });
        },
      },
    );
  };

  const isBusy =
    toggleMenuMutation.isPending ||
    toggleActionMutation.isPending ||
    toggleAdminDelegationMutation.isPending ||
    bulkSetMutation.isPending;

  const isMatrixLoading =
    periodsLoading ||
    titlesLoading ||
    menusLoading ||
    menuPermsLoading ||
    actionPermsLoading ||
    (mode === "user" && profilesLoading);

  const otherPeriods = periods.filter((p) => p.id !== selectedPeriod?.id);

  return (
    <section className="min-h-screen bg-background p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <Link to="/dashboard" aria-label="Kembali" className="shrink-0">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-primary" />
                Kelola Hak Akses
              </h1>
              <p className="text-sm text-muted-foreground">
                Delegasikan akses menu dan aksi modul per jabatan atau pengguna berdasarkan periode kepengurusan
              </p>
            </div>
          </div>
          {otherPeriods.length > 0 && selectedPeriod && (
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto shrink-0"
              onClick={() => {
                setCopySourcePeriodId(otherPeriods[0]?.id ?? "");
                setCopyDialogOpen(true);
              }}
            >
              <Copy className="w-4 h-4 mr-2" />
              Salin dari Periode Lain
            </Button>
          )}
        </motion.div>

        {/* Period Selector */}
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <CalendarRange className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground mb-1">Periode Kepengurusan</p>
                  {periodsLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  ) : periods.length > 0 ? (
                    <Select value={selectedPeriod?.id} onValueChange={selectPeriod}>
                      <SelectTrigger className="w-full md:w-80 h-auto min-h-10 py-2 text-left">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {periods.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            <span className="flex flex-col">
                              <span className="font-medium">
                                {p.name}
                                {p.is_active ? " • Aktif" : ""}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {formatPeriodRange(p)}
                              </span>
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="text-sm text-muted-foreground">Belum ada periode kepengurusan</p>
                  )}
                </div>
              </div>

              {selectedPeriod && (
                <div className="flex flex-wrap items-center gap-2">
                  {selectedPeriod.is_active ? (
                    <Badge className="bg-primary text-primary-foreground">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Periode Aktif
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Tidak Aktif</Badge>
                  )}
                  <Badge variant="outline">{periodMembers.length} pengurus</Badge>
                </div>
              )}
            </div>

            {selectedPeriod && !selectedPeriod.is_active && (
              <div className="flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Periode ini belum aktif. Pengaturan hak akses tetap tersimpan dan akan otomatis berlaku ketika periode ini diaktifkan di halaman{" "}
                  <Link to="/organization" className="underline text-foreground font-medium">
                    Pengurus Paguyuban
                  </Link>
                  .
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Main Workspace */}
        <Tabs value={mode} onValueChange={(v) => setMode(v as "title" | "user")}>
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="title" className="gap-2">
              <BadgeCheck className="w-4 h-4" />
              Per Jabatan
            </TabsTrigger>
            <TabsTrigger value="user" className="gap-2">
              <UserCheck className="w-4 h-4" />
              Per Pengguna
            </TabsTrigger>
          </TabsList>

          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
            {/* Left Sidebar: Target Selector */}
            <Card className="lg:col-span-4">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-display">
                  {mode === "title" ? "Daftar Jabatan" : "Daftar Pengguna"}
                </CardTitle>
                <CardDescription>
                  {mode === "title"
                    ? "Pilih jabatan untuk mengatur hak akses delegasinya"
                    : "Pilih pengguna untuk memberi hak akses khusus pada periode ini"}
                </CardDescription>
                {mode === "user" && (
                  <div className="relative pt-2">
                    <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 mt-1" />
                    <Input
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Cari nama atau email..."
                      className="pl-9"
                    />
                  </div>
                )}
              </CardHeader>
              <CardContent className="p-2 pt-0 max-h-[540px] overflow-y-auto space-y-1">
                {mode === "title" ? (
                  titlesLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    </div>
                  ) : titles.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">
                      Belum ada jabatan
                    </p>
                  ) : (
                    titles.map((title) => {
                      const isSelected = title.id === effectiveTitleId;
                      const membersCount = titleStats.memberCount.get(title.id) ?? 0;
                      const permsCount = titleStats.permCount.get(title.id) ?? 0;
                      const isFullAdmin = title.name === "menteri_sisdigi";

                      return (
                        <button
                          key={title.id}
                          type="button"
                          onClick={() => setSelectedTitleId(title.id)}
                          className={cn(
                            "w-full text-left rounded-lg px-3 py-2.5 transition-colors border",
                            isSelected
                              ? "bg-primary/10 border-primary/40 text-foreground"
                              : "border-transparent hover:bg-muted/60",
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-sm truncate">
                              {title.display_name}
                            </span>
                            {isFullAdmin ? (
                              <Badge variant="default" className="text-[10px] shrink-0">
                                Admin
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="text-[10px] shrink-0">
                                {permsCount} akses
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {membersCount} orang di periode ini
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )
                ) : profilesLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  </div>
                ) : filteredProfiles.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">
                    Pengguna tidak ditemukan
                  </p>
                ) : (
                  filteredProfiles.map((person) => {
                    const isSelected = person.id === effectiveUserId;
                    const member = memberByUserId.get(person.id);
                    const directCount = userDirectPermCount.get(person.id) ?? 0;

                    return (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() => setSelectedUserId(person.id)}
                        className={cn(
                          "w-full text-left rounded-lg px-3 py-2.5 transition-colors border flex items-center gap-3",
                          isSelected
                            ? "bg-primary/10 border-primary/40 text-foreground"
                            : "border-transparent hover:bg-muted/60",
                        )}
                      >
                        <Avatar className="w-8 h-8 shrink-0">
                          {person.avatar_url ? (
                            <AvatarImage src={person.avatar_url} alt={person.full_name} />
                          ) : (
                            <AvatarFallback className="text-xs bg-primary/10 text-primary">
                              {getInitials(person.full_name)}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{person.full_name}</p>
                          <div className="flex flex-wrap items-center gap-1 mt-0.5">
                            {adminDelegatedUserIds.has(person.id) && (
                              <Badge variant="default" className="text-[10px] py-0 h-4">
                                Setara Admin
                              </Badge>
                            )}
                            {member && (
                              <Badge variant="outline" className="text-[10px] py-0 h-4">
                                {member.title_display_name}
                              </Badge>
                            )}
                            {directCount > 0 && (
                              <Badge variant="secondary" className="text-[10px] py-0 h-4">
                                +{directCount} khusus
                              </Badge>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </CardContent>
            </Card>

            {/* Right Panel: Permission Matrix */}
            <div className="lg:col-span-8 space-y-4">
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle className="font-display text-lg">
                        {mode === "title"
                          ? selectedTitle?.display_name ?? "Pilih Jabatan"
                          : selectedProfile?.full_name ?? "Pilih Pengguna"}
                      </CardTitle>
                      <CardDescription>
                        {mode === "title"
                          ? selectedTitle?.description ||
                            "Semua pemegang jabatan ini pada periode aktif akan menerima hak akses di bawah."
                          : selectedUserPeriodMember
                            ? `Menjabat sebagai ${selectedUserPeriodMember.title_display_name} di periode ini. Akses khusus di bawah menambah akses bawaan jabatannya.`
                            : "Hak akses khusus untuk pengguna ini selama periode terpilih aktif."}
                      </CardDescription>
                    </div>

                    {activeTarget && !isSelectedTitleFullAdmin && !isSelectedUserFullAdmin && (
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={handleGrantAll}
                        >
                          Aktifkan Standar Pengurus
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          disabled={isBusy}
                          onClick={handleClearAll}
                        >
                          Kosongkan
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {isMatrixLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : !selectedPeriod || !activeTarget ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      Pilih periode dan target untuk mengatur hak akses.
                    </p>
                  ) : isSelectedTitleFullAdmin || isSelectedUserFullAdmin ? (
                    <div className="space-y-4">
                      {mode === "user" && isCurrentUserAdmin && selectedProfile && selectedUserPeriodMember?.title_name !== "menteri_sisdigi" && (
                        <div className="flex items-center justify-between gap-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
                          <div className="space-y-1 min-w-0">
                            <p className="text-sm font-semibold flex items-center gap-2">
                              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                              Akses Setara Admin
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Pengguna ini diberi akses penuh setara Super Admin (seluruh menu, aksi modul, dan RLS database).
                              {selectedProfile.id === user?.id && role !== "admin"
                                ? " Anda tidak dapat mencabut delegasi admin milik sendiri."
                                : ""}
                            </p>
                          </div>
                          <Switch
                            checked={isSelectedUserDelegatedAdmin}
                            disabled={
                              isBusy ||
                              (selectedProfile.id === user?.id && role !== "admin")
                            }
                            onCheckedChange={(checked) =>
                              handleToggleAdminDelegation(selectedProfile.id, checked)
                            }
                            aria-label={`Akses setara admin untuk ${selectedProfile.full_name}`}
                          />
                        </div>
                      )}

                      <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 flex items-start gap-3">
                        <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div className="space-y-1 text-sm">
                          <p className="font-semibold">Akses Penuh (Setara Admin)</p>
                          <p className="text-muted-foreground">
                            {isSelectedUserDelegatedAdmin
                              ? "Pengguna ini memiliki delegasi Akses Setara Admin, sehingga seluruh menu dan aksi modul aktif secara otomatis."
                              : (
                                <>
                                  Jabatan <span className="font-medium text-foreground">Menteri Sistem & Digital</span>{" "}
                                  otomatis memiliki seluruh akses menu dan aksi modul layaknya Super Admin, sehingga tidak perlu didelegasikan manual.
                                </>
                              )}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Admin-only toggle to grant admin-equivalent access to a user */}
                      {mode === "user" && isCurrentUserAdmin && selectedProfile && (
                        <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/40 p-4">
                          <div className="space-y-1 min-w-0">
                            <p className="text-sm font-semibold flex items-center gap-2">
                              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                              Akses Setara Admin
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Aktifkan jika pengguna ini perlu seluruh hak akses setara Super Admin (semua menu, aksi modul, dan pengelolaan sistem).
                            </p>
                          </div>
                          <Switch
                            checked={isSelectedUserDelegatedAdmin}
                            disabled={isBusy}
                            onCheckedChange={(checked) =>
                              handleToggleAdminDelegation(selectedProfile.id, checked)
                            }
                            aria-label={`Akses setara admin untuk ${selectedProfile.full_name}`}
                          />
                        </div>
                      )}
                      {/* Menu Permissions */}
                      <div className="space-y-4">
                        <div>
                          <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                            Akses Menu (Sidebar & Dashboard)
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Menu Utama selalu tampil untuk semua warga. Atur menu Pengurus atau menu Admin yang dapat diakses target ini.
                          </p>
                        </div>

                        {delegatableMenus.pengurusMenus.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-foreground">Menu Pengurus</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {delegatableMenus.pengurusMenus.map((menu) => {
                                const isDirect = targetMenuSet.has(menu.id);
                                const isInherited = inheritedMenuSet.has(menu.id);
                                return (
                                  <div
                                    key={menu.id}
                                    className="flex items-center justify-between gap-3 rounded-lg border p-3 bg-card"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <DynamicIcon
                                        name={menu.icon}
                                        className={cn("w-4 h-4 shrink-0", menu.color || "text-primary")}
                                      />
                                      <div className="min-w-0">
                                        <p className="text-sm font-medium truncate">{menu.title}</p>
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[11px] text-muted-foreground font-mono truncate">
                                            {menu.url}
                                          </span>
                                          {isInherited && (
                                            <Badge variant="outline" className="text-[9px] h-4 px-1">
                                              Dari Jabatan
                                            </Badge>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                    <Switch
                                      checked={isDirect}
                                      disabled={isBusy}
                                      onCheckedChange={(checked) => handleToggleMenu(menu, checked)}
                                      aria-label={`Akses menu ${menu.title}`}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {delegatableMenus.adminMenus.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-foreground">Menu Admin (Delegasi Khusus)</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {delegatableMenus.adminMenus.map((menu) => {
                                const isDirect = targetMenuSet.has(menu.id);
                                const isInherited = inheritedMenuSet.has(menu.id);
                                return (
                                  <div
                                    key={menu.id}
                                    className="flex items-center justify-between gap-3 rounded-lg border p-3 bg-card"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <DynamicIcon
                                        name={menu.icon}
                                        className={cn("w-4 h-4 shrink-0", menu.color || "text-primary")}
                                      />
                                      <div className="min-w-0">
                                        <p className="text-sm font-medium truncate">{menu.title}</p>
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[11px] text-muted-foreground font-mono truncate">
                                            {menu.url}
                                          </span>
                                          {isInherited && (
                                            <Badge variant="outline" className="text-[9px] h-4 px-1">
                                              Dari Jabatan
                                            </Badge>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                    <Switch
                                      checked={isDirect}
                                      disabled={isBusy}
                                      onCheckedChange={(checked) => handleToggleMenu(menu, checked)}
                                      aria-label={`Akses menu ${menu.title}`}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Permissions */}
                      <div className="space-y-4 pt-2 border-t">
                        <div>
                          <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                            Akses Aksi Modul (Ditegakkan di Database & UI)
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Mengontrol tombol kelola di aplikasi sekaligus kebijakan keamanan database (RLS).
                          </p>
                        </div>

                        {ACTION_GROUPS.map(([groupName, perms]) => (
                          <div key={groupName} className="space-y-2">
                            <p className="text-xs font-medium text-foreground">{groupName}</p>
                            <div className="grid grid-cols-1 gap-2">
                              {perms.map((perm) => {
                                const isDirect = targetActionSet.has(perm.key);
                                const isInherited = inheritedActionSet.has(perm.key);
                                return (
                                  <div
                                    key={perm.key}
                                    className="flex items-center justify-between gap-3 rounded-lg border p-3 bg-card"
                                  >
                                    <div className="min-w-0">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <p className="text-sm font-medium">{perm.label}</p>
                                        {isInherited && (
                                          <Badge variant="outline" className="text-[10px] h-4 px-1.5">
                                            Dari Jabatan
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-xs text-muted-foreground mt-0.5">
                                        {perm.description}
                                      </p>
                                    </div>
                                    <Switch
                                      checked={isDirect}
                                      disabled={isBusy}
                                      onCheckedChange={(checked) =>
                                        handleToggleAction(perm.key, checked)
                                      }
                                      aria-label={perm.label}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </Tabs>
      </div>

      {/* Copy From Period Dialog */}
      <Dialog open={copyDialogOpen} onOpenChange={setCopyDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Salin Hak Akses dari Periode Lain</DialogTitle>
            <DialogDescription>
              Salin seluruh pengaturan akses menu dan aksi dari periode lain ke{" "}
              <span className="font-medium text-foreground">{selectedPeriod?.name}</span>.
              Hak akses yang sudah ada tidak akan tertimpa.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="source-period">Periode Sumber</Label>
            <Select value={copySourcePeriodId} onValueChange={setCopySourcePeriodId}>
              <SelectTrigger id="source-period">
                <SelectValue placeholder="Pilih periode sumber" />
              </SelectTrigger>
              <SelectContent>
                {otherPeriods.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} ({formatPeriodRange(p)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCopyDialogOpen(false)}>
              Batal
            </Button>
            <Button
              disabled={!copySourcePeriodId || copyPeriodMutation.isPending}
              onClick={handleCopyFromPeriod}
            >
              {copyPeriodMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Salin Hak Akses
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
