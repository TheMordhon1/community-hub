import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, Search, UserPlus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import {
  getPeriodErrorMessage,
  useActivatePeriod,
  useAllProfiles,
  useCreatePengurusTitle,
  useCreatePeriod,
  useDeletePeriod,
  useOrganizationPeriods,
  usePengurusTitles,
  usePeriodMembers,
  useRemovePeriodMember,
  useTitleUsageHistory,
  useUpdatePeriod,
  useUpsertPeriodMember,
  type OrganizationPeriod,
  type PeriodMember,
} from "@/hooks/useOrganizationPeriods";
import { isCoreTitle, isLeadershipTitle } from "@/lib/permissions";
import { OrganizationHero } from "@/components/organization/OrganizationHero";
import {
  OrganizationLoadingSkeleton,
  OrganizationMemberSection,
} from "@/components/organization/OrganizationMemberSection";
import { PeriodFormDialog } from "@/components/organization/PeriodFormDialog";
import { PeriodMemberDialog } from "@/components/organization/PeriodMemberDialog";

type ConfirmAction =
  | { kind: "activate"; period: OrganizationPeriod }
  | { kind: "delete-period"; period: OrganizationPeriod }
  | { kind: "remove-member"; member: PeriodMember };

type MemberFilter = "all" | "core" | "division";

const FILTER_OPTIONS: ReadonlyArray<{ readonly value: MemberFilter; readonly label: string }> = [
  { value: "all", label: "Semua" },
  { value: "core", label: "Pengurus Inti" },
  { value: "division", label: "Bidang & Anggota" },
];

export default function OrganizationStructure() {
  const { user, isAdmin, canManageAccess, canManageTitles } = useAuth();
  const admin = isAdmin();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState("");
  const [memberFilter, setMemberFilter] = useState<MemberFilter>("all");

  const { data: periods = [], isLoading: periodsLoading } = useOrganizationPeriods();
  const activePeriod = periods.find((p) => p.is_active) ?? null;
  const requestedId = searchParams.get("periode");
  const selectedPeriod =
    periods.find((p) => p.id === requestedId) ?? activePeriod ?? periods[0] ?? null;

  const { data: members = [], isLoading: membersLoading } = usePeriodMembers(selectedPeriod?.id ?? null);
  const isSelectedPeriodLeadership = members.some(
    (m) => m.user_id === user?.id && isLeadershipTitle(m.title_name),
  );
  const canManageMembers = admin || isSelectedPeriodLeadership;
  const manageAccess = canManageAccess() || isSelectedPeriodLeadership;
  const manageTitles = canManageTitles() || isSelectedPeriodLeadership;

  const { data: titles = [] } = usePengurusTitles();
  const { data: titleHistory = {} } = useTitleUsageHistory(canManageMembers);
  const { data: profiles = [] } = useAllProfiles(canManageMembers);

  const createPeriod = useCreatePeriod();
  const createTitle = useCreatePengurusTitle();
  const updatePeriod = useUpdatePeriod();
  const deletePeriod = useDeletePeriod();
  const activatePeriod = useActivatePeriod();
  const upsertMember = useUpsertPeriodMember();
  const removeMember = useRemovePeriodMember();

  const [periodDialog, setPeriodDialog] = useState<{ open: boolean; period: OrganizationPeriod | null }>({
    open: false,
    period: null,
  });
  const [memberDialog, setMemberDialog] = useState<{ open: boolean; member: PeriodMember | null }>({
    open: false,
    member: null,
  });
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);

  const selectPeriod = (id: string) => {
    if (activePeriod && id === activePeriod.id) setSearchParams({});
    else setSearchParams({ periode: id });
  };

  const fail = (e: unknown) =>
    toast({ variant: "destructive", title: "Gagal", description: getPeriodErrorMessage(e) });

  const existingUserIds = useMemo(() => members.map((m) => m.user_id), [members]);

  const coreFilledCount = useMemo(() => {
    const filled = new Set(
      members.filter((m) => isCoreTitle(m.title_name)).map((m) => m.title_name),
    );
    return filled.size;
  }, [members]);

  const { coreMembers, divisionMembers, filteredTotal } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = q
      ? members.filter(
          (m) =>
            m.full_name.toLowerCase().includes(q) ||
            m.title_display_name.toLowerCase().includes(q) ||
            (m.title_description?.toLowerCase().includes(q) ?? false),
        )
      : members;

    const core =
      memberFilter === "division" ? [] : matched.filter((m) => isCoreTitle(m.title_name));
    const division =
      memberFilter === "core" ? [] : matched.filter((m) => !isCoreTitle(m.title_name));

    return {
      coreMembers: core,
      divisionMembers: division,
      filteredTotal: core.length + division.length,
    };
  }, [members, searchQuery, memberFilter]);

  const hasActiveFilter = searchQuery.trim().length > 0 || memberFilter !== "all";

  const handlePeriodSubmit = (
    input: Parameters<typeof createPeriod.mutate>[0]["input"],
    copyFrom: string | null,
  ) => {
    if (periodDialog.period) {
      updatePeriod.mutate(
        { id: periodDialog.period.id, input },
        {
          onSuccess: () => {
            toast({ title: "Periode diperbarui" });
            setPeriodDialog({ open: false, period: null });
          },
          onError: fail,
        },
      );
    } else {
      createPeriod.mutate(
        { input, copyFromPeriodId: copyFrom },
        {
          onSuccess: (period) => {
            toast({
              title: "Periode dibuat",
              description: "Periode belum aktif. Aktifkan saat siap digunakan.",
            });
            setPeriodDialog({ open: false, period: null });
            setSearchParams({ periode: period.id });
          },
          onError: fail,
        },
      );
    }
  };

  const handleMemberSubmit = (userId: string, titleId: string) => {
    if (!selectedPeriod) return;
    upsertMember.mutate(
      { period_id: selectedPeriod.id, user_id: userId, title_id: titleId },
      {
        onSuccess: () => {
          toast({ title: memberDialog.member ? "Jabatan diperbarui" : "Pengurus ditambahkan" });
          setMemberDialog({ open: false, member: null });
        },
        onError: fail,
      },
    );
  };

  const runConfirm = () => {
    if (!confirm) return;
    const done = () => setConfirm(null);
    if (confirm.kind === "activate") {
      activatePeriod.mutate(confirm.period.id, {
        onSuccess: () => {
          toast({
            title: "Periode diaktifkan",
            description: `${confirm.period.name} sekarang menjadi kepengurusan aktif.`,
          });
          setSearchParams({});
          done();
        },
        onError: (e) => {
          fail(e);
          done();
        },
      });
    } else if (confirm.kind === "delete-period") {
      deletePeriod.mutate(confirm.period.id, {
        onSuccess: () => {
          toast({ title: "Periode dihapus" });
          setSearchParams({});
          done();
        },
        onError: (e) => {
          fail(e);
          done();
        },
      });
    } else {
      removeMember.mutate(confirm.member.id, {
        onSuccess: () => {
          toast({ title: "Pengurus dihapus dari periode" });
          done();
        },
        onError: (e) => {
          fail(e);
          done();
        },
      });
    }
  };

  const confirmText = (() => {
    if (!confirm) return { title: "", desc: "", action: "" };
    if (confirm.kind === "activate")
      return {
        title: `Aktifkan ${confirm.period.name}?`,
        desc: "Hak akses pengurus akan dipindahkan ke anggota periode ini. Pengurus dari periode lain akan kembali menjadi warga biasa.",
        action: "Aktifkan",
      };
    if (confirm.kind === "delete-period")
      return {
        title: `Hapus ${confirm.period.name}?`,
        desc: "Periode beserta seluruh susunan pengurusnya akan dihapus permanen.",
        action: "Hapus",
      };
    return {
      title: `Hapus ${confirm.member.full_name}?`,
      desc: selectedPeriod?.is_active
        ? "Orang ini akan dihapus dari periode aktif dan kehilangan hak akses pengurus."
        : "Orang ini akan dihapus dari susunan pengurus periode ini.",
      action: "Hapus",
    };
  })();

  const isConfirmBusy =
    activatePeriod.isPending || deletePeriod.isPending || removeMember.isPending;

  return (
    <main className="min-h-screen bg-background p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6 min-w-0">
        <OrganizationHero
          periods={periods}
          selectedPeriod={selectedPeriod}
          periodsLoading={periodsLoading}
          totalMembers={members.length}
          coreFilledCount={coreFilledCount}
          admin={admin}
          canManageMembers={canManageMembers}
          manageTitles={manageTitles}
          manageAccess={manageAccess}
          onSelectPeriod={selectPeriod}
          onAddMember={() => setMemberDialog({ open: true, member: null })}
          onCreatePeriod={() => setPeriodDialog({ open: true, period: null })}
          onEditPeriod={(period) => setPeriodDialog({ open: true, period })}
          onActivatePeriod={(period) => setConfirm({ kind: "activate", period })}
          onDeletePeriod={(period) => setConfirm({ kind: "delete-period", period })}
        />

        {/* Calm Search & Segmented Filter Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="org-member-search" className="sr-only">
              Cari nama pengurus atau jabatan
            </label>
            <Search
              className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              id="org-member-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama pengurus atau jabatan..."
              className="pl-10 pr-9 min-h-10 rounded-xl bg-card"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter kategori pengurus"
            className="inline-flex items-center rounded-xl bg-muted/70 p-1 border border-border/60 self-start sm:self-auto"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = memberFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMemberFilter(opt.value)}
                  className="min-h-8 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm"
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Polite Screen-Reader Live Announcement for Search/Filter */}
        <p role="status" aria-live="polite" className="sr-only">
          {!periodsLoading && !membersLoading
            ? `Menampilkan ${filteredTotal} dari ${members.length} pengurus`
            : ""}
        </p>

        {/* Member Listing */}
        {periodsLoading || membersLoading ? (
          <OrganizationLoadingSkeleton />
        ) : members.length === 0 ? (
          <Card className="rounded-2xl border-dashed">
            <CardContent className="flex flex-col items-center justify-center text-center py-14 px-4 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
                <Users className="w-7 h-7 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h2 className="font-display text-lg font-bold">Belum Ada Pengurus</h2>
                <p className="text-sm text-muted-foreground">
                  Susunan pengurus untuk {selectedPeriod?.name ?? "periode ini"} belum ditambahkan.
                </p>
              </div>
              {canManageMembers && selectedPeriod && (
                <Button
                  className="mt-2 min-h-10 rounded-xl"
                  onClick={() => setMemberDialog({ open: true, member: null })}
                >
                  <UserPlus className="w-4 h-4 mr-2" aria-hidden="true" />
                  Tambah Pengurus Pertama
                </Button>
              )}
            </CardContent>
          </Card>
        ) : filteredTotal === 0 ? (
          <Card className="rounded-2xl border-dashed">
            <CardContent className="flex flex-col items-center justify-center text-center py-12 px-4 space-y-3">
              <p className="font-display text-base font-bold">Pengurus Tidak Ditemukan</p>
              <p className="text-sm text-muted-foreground">
                Tidak ada hasil yang cocok dengan pencarian atau filter yang dipilih.
              </p>
              {hasActiveFilter && (
                <Button
                  variant="outline"
                  size="sm"
                  className="min-h-9 rounded-xl"
                  onClick={() => {
                    setSearchQuery("");
                    setMemberFilter("all");
                  }}
                >
                  Reset Filter
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            <OrganizationMemberSection
              id="org-core-heading"
              title="Pengurus Inti"
              subtitle="Ketua, Wakil Ketua, Sekretaris, dan Bendahara paguyuban"
              members={coreMembers}
              isCoreSection={true}
              canManage={canManageMembers}
              onEdit={(member) => setMemberDialog({ open: true, member })}
              onRemove={(member) => setConfirm({ kind: "remove-member", member })}
            />

            <OrganizationMemberSection
              id="org-division-heading"
              title="Jajaran Bidang & Anggota"
              subtitle="Koordinator bidang dan anggota kepengurusan pada periode ini"
              members={divisionMembers}
              isCoreSection={false}
              canManage={canManageMembers}
              onEdit={(member) => setMemberDialog({ open: true, member })}
              onRemove={(member) => setConfirm({ kind: "remove-member", member })}
            />
          </div>
        )}
      </div>

      {admin && (
        <PeriodFormDialog
          open={periodDialog.open}
          onOpenChange={(open) => setPeriodDialog((s) => ({ ...s, open }))}
          period={periodDialog.period}
          periods={periods}
          defaultCopyFromId={activePeriod?.id ?? null}
          isSaving={createPeriod.isPending || updatePeriod.isPending}
          onSubmit={handlePeriodSubmit}
        />
      )}

      {canManageMembers && (
        <PeriodMemberDialog
          open={memberDialog.open}
          onOpenChange={(open) => setMemberDialog((s) => ({ ...s, open }))}
          member={memberDialog.member}
          existingUserIds={existingUserIds}
          profiles={profiles}
          titles={titles}
          titleHistory={titleHistory}
          canCreateTitle={manageTitles}
          isCreatingTitle={createTitle.isPending}
          onCreateTitle={async (displayName) => {
            try {
              const created = await createTitle.mutateAsync(displayName);
              toast({
                title: "Jabatan baru dibuat",
                description: `"${created.display_name}" siap digunakan.`,
              });
              return created;
            } catch (e) {
              fail(e);
              return null;
            }
          }}
          isSaving={upsertMember.isPending}
          onSubmit={handleMemberSubmit}
        />
      )}

      <AlertDialog
        open={!!confirm}
        onOpenChange={(open) => !open && !isConfirmBusy && setConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmText.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirmText.desc}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isConfirmBusy}>Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={isConfirmBusy}
              onClick={(e) => {
                e.preventDefault();
                runConfirm();
              }}
              className={
                confirm?.kind === "activate"
                  ? undefined
                  : "bg-destructive text-destructive-foreground hover:bg-destructive/90"
              }
            >
              {isConfirmBusy && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {confirmText.action}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
