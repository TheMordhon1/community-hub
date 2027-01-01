import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Info,
  Pencil,
  Plus,
  Settings2,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatPeriodRange,
  type OrganizationPeriod,
} from "@/hooks/useOrganizationPeriods";

interface OrganizationHeroProps {
  readonly periods: readonly OrganizationPeriod[];
  readonly selectedPeriod: OrganizationPeriod | null;
  readonly periodsLoading: boolean;
  readonly totalMembers: number;
  readonly coreFilledCount: number;
  readonly admin: boolean;
  readonly canManageMembers: boolean;
  readonly manageTitles: boolean;
  readonly manageAccess: boolean;
  readonly onSelectPeriod: (periodId: string) => void;
  readonly onAddMember: () => void;
  readonly onCreatePeriod: () => void;
  readonly onEditPeriod: (period: OrganizationPeriod) => void;
  readonly onActivatePeriod: (period: OrganizationPeriod) => void;
  readonly onDeletePeriod: (period: OrganizationPeriod) => void;
}

export function OrganizationHero({
  periods,
  selectedPeriod,
  periodsLoading,
  totalMembers,
  coreFilledCount,
  admin,
  canManageMembers,
  manageTitles,
  manageAccess,
  onSelectPeriod,
  onAddMember,
  onCreatePeriod,
  onEditPeriod,
  onActivatePeriod,
  onDeletePeriod,
}: OrganizationHeroProps) {
  const hasOverflowActions = admin || manageTitles || manageAccess;

  return (
    <header className="space-y-4">
      <div className="rounded-2xl border border-border/80 bg-gradient-to-br from-primary/[0.06] via-card to-card p-5 sm:p-6 shadow-[var(--shadow-soft)]">
        <div className="flex flex-col gap-5">
          {/* Top Row: Title + Single Primary CTA + Overflow Menu */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 shrink-0 rounded-xl bg-background"
                asChild
              >
                <Link to="/dashboard" aria-label="Kembali ke Dashboard">
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </Link>
              </Button>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                    Pengurus Paguyuban
                  </h1>
                  {selectedPeriod && (
                    selectedPeriod.is_active ? (
                      <Badge className="bg-primary/15 text-primary border border-primary/25 hover:bg-primary/15 gap-1">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        Aktif
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-muted-foreground">
                        Tidak Aktif
                      </Badge>
                    )
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Susunan pengurus {selectedPeriod?.name ?? "paguyuban"} beserta kontak langsung.
                </p>
              </div>
            </div>

            {(canManageMembers || hasOverflowActions) && (
              <div className="flex items-center gap-2 shrink-0">
                {canManageMembers && selectedPeriod && (
                  <Button
                    className="flex-1 sm:flex-none min-h-10 rounded-xl"
                    onClick={onAddMember}
                  >
                    <UserPlus className="w-4 h-4 mr-2" aria-hidden="true" />
                    Tambah Pengurus
                  </Button>
                )}

                {hasOverflowActions && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="min-h-10 rounded-xl bg-background gap-1.5"
                        aria-label="Menu kelola kepengurusan dan periode"
                      >
                        <Settings2 className="w-4 h-4" aria-hidden="true" />
                        <span>Kelola</span>
                        <ChevronDown className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      {(manageTitles || manageAccess) && (
                        <DropdownMenuGroup>
                          <DropdownMenuLabel className="text-xs text-muted-foreground">
                            Kepengurusan
                          </DropdownMenuLabel>
                          {manageTitles && (
                            <DropdownMenuItem asChild>
                              <Link to="/admin/titles" className="cursor-pointer">
                                <BadgeCheck className="w-4 h-4 mr-2" aria-hidden="true" />
                                Kelola Jabatan
                              </Link>
                            </DropdownMenuItem>
                          )}
                          {manageAccess && selectedPeriod && (
                            <DropdownMenuItem asChild>
                              <Link
                                to={`/admin/access?periode=${selectedPeriod.id}`}
                                className="cursor-pointer"
                              >
                                <ShieldCheck className="w-4 h-4 mr-2" aria-hidden="true" />
                                Kelola Hak Akses
                              </Link>
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuGroup>
                      )}

                      {admin && (manageTitles || manageAccess) && <DropdownMenuSeparator />}

                      {admin && (
                        <DropdownMenuGroup>
                          <DropdownMenuLabel className="text-xs text-muted-foreground">
                            Periode
                          </DropdownMenuLabel>
                          <DropdownMenuItem onClick={onCreatePeriod} className="cursor-pointer">
                            <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
                            Periode Baru
                          </DropdownMenuItem>
                          {selectedPeriod && !selectedPeriod.is_active && (
                            <DropdownMenuItem
                              onClick={() => onActivatePeriod(selectedPeriod)}
                              className="cursor-pointer text-primary focus:text-primary font-medium"
                            >
                              <CheckCircle2 className="w-4 h-4 mr-2" aria-hidden="true" />
                              Jadikan Periode Aktif
                            </DropdownMenuItem>
                          )}
                          {selectedPeriod && (
                            <DropdownMenuItem
                              onClick={() => onEditPeriod(selectedPeriod)}
                              className="cursor-pointer"
                            >
                              <Pencil className="w-4 h-4 mr-2" aria-hidden="true" />
                              Ubah Periode
                            </DropdownMenuItem>
                          )}
                          {selectedPeriod && !selectedPeriod.is_active && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => onDeletePeriod(selectedPeriod)}
                                className="cursor-pointer text-destructive focus:text-destructive"
                              >
                                <Trash2 className="w-4 h-4 mr-2" aria-hidden="true" />
                                Hapus Periode
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuGroup>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            )}
          </div>

          {/* Bottom Row: Period Selector + Clean Inline Metrics */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
            <div className="w-full sm:max-w-sm space-y-1.5">
              <Label
                htmlFor="org-period-select"
                className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Masa Bakti
              </Label>
              {periodsLoading ? (
                <Skeleton className="h-11 w-full rounded-xl" />
              ) : periods.length > 0 ? (
                <Select value={selectedPeriod?.id} onValueChange={onSelectPeriod}>
                  <SelectTrigger
                    id="org-period-select"
                    className="w-full min-h-11 py-2 bg-background text-left [&>span]:min-w-0 rounded-xl"
                  >
                    <SelectValue placeholder="Pilih periode kepengurusan" />
                  </SelectTrigger>
                  <SelectContent>
                    {periods.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        <span className="flex flex-col min-w-0">
                          <span className="truncate font-medium">
                            {p.name}
                            {p.is_active ? " • Aktif" : ""}
                          </span>
                          <span className="truncate text-xs text-muted-foreground">
                            {formatPeriodRange(p)}
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-sm text-muted-foreground py-2">Belum ada periode kepengurusan</p>
              )}
            </div>

            {selectedPeriod && (
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <div className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-background/80 px-3.5 py-2">
                  <Users className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-foreground">{totalMembers}</span>
                  <span className="text-muted-foreground">pengurus</span>
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-background/80 px-3.5 py-2">
                  <BadgeCheck className="w-4 h-4 text-secondary-foreground shrink-0" aria-hidden="true" />
                  <span className="font-semibold text-foreground">{coreFilledCount}/4</span>
                  <span className="text-muted-foreground">jabatan inti</span>
                </div>
              </div>
            )}
          </div>

          {selectedPeriod?.notes && (
            <p className="text-xs sm:text-sm text-muted-foreground border-t border-border/60 pt-3 break-words">
              {selectedPeriod.notes}
            </p>
          )}

          {/* Contextual Inactive Period Banner with Quiet Inline Action */}
          {(admin || manageAccess) && selectedPeriod && !selectedPeriod.is_active && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-warning/30 bg-warning/10 px-3.5 py-2.5 text-xs text-foreground">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Periode ini belum aktif. Susunan pengurus dan hak akses di sini baru berlaku saat diaktifkan.
                </span>
              </div>
              {admin && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="self-start sm:self-auto h-8 px-2.5 text-xs font-semibold text-primary hover:bg-primary/10 hover:text-primary shrink-0"
                  onClick={() => onActivatePeriod(selectedPeriod)}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                  Aktifkan periode
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
