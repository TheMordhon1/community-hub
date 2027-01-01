import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Check, ChevronsUpDown, Loader2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { isCoreTitle } from "@/lib/permissions";
import type { PengurusTitle, PeriodMember } from "@/hooks/useOrganizationPeriods";

interface ProfileOption {
  id: string;
  full_name: string;
  email: string;
}

interface PeriodMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member?: PeriodMember | null;
  existingUserIds: string[];
  profiles: ProfileOption[];
  titles: PengurusTitle[];
  titleHistory?: Record<string, string[]>;
  canCreateTitle?: boolean;
  isCreatingTitle?: boolean;
  onCreateTitle?: (displayName: string) => Promise<PengurusTitle | null>;
  isSaving: boolean;
  onSubmit: (userId: string, titleId: string) => void;
}

export function PeriodMemberDialog({
  open,
  onOpenChange,
  member,
  existingUserIds,
  profiles,
  titles,
  titleHistory = {},
  canCreateTitle = false,
  isCreatingTitle = false,
  onCreateTitle,
  isSaving,
  onSubmit,
}: PeriodMemberDialogProps) {
  const isEdit = !!member;
  const [userId, setUserId] = useState("");
  const [titleId, setTitleId] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [titlePickerOpen, setTitlePickerOpen] = useState(false);
  const [titleSearch, setTitleSearch] = useState("");

  useEffect(() => {
    if (!open) return;
    setUserId(member?.user_id ?? "");
    setTitleId(member?.title_id ?? "");
    setTitleSearch("");
  }, [open, member]);

  const available = useMemo(() => {
    const taken = new Set(existingUserIds);
    return profiles.filter((p) => p.id === member?.user_id || !taken.has(p.id));
  }, [profiles, existingUserIds, member]);

  const { coreTitles, reusableTitles } = useMemo(() => {
    const core: PengurusTitle[] = [];
    const reusable: PengurusTitle[] = [];
    titles.forEach((t) => {
      if (isCoreTitle(t.name)) core.push(t);
      else reusable.push(t);
    });
    return { coreTitles: core, reusableTitles: reusable };
  }, [titles]);

  const trimmedTitleSearch = titleSearch.trim();
  const hasExactTitleMatch = useMemo(() => {
    if (!trimmedTitleSearch) return true;
    const normalized = trimmedTitleSearch.toLowerCase();
    return titles.some(
      (t) =>
        t.display_name.toLowerCase() === normalized ||
        t.name.toLowerCase() === normalized.replace(/\s+/g, "_"),
    );
  }, [titles, trimmedTitleSearch]);

  const selected = profiles.find((p) => p.id === userId);
  const selectedTitle = titles.find((t) => t.id === titleId);

  const handleQuickCreateTitle = async () => {
    if (!onCreateTitle || !trimmedTitleSearch || isCreatingTitle) return;
    const created = await onCreateTitle(trimmedTitleSearch);
    if (created) {
      setTitleId(created.id);
      setTitleSearch("");
      setTitlePickerOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Ubah Jabatan" : "Tambah Pengurus"}</DialogTitle>
          <DialogDescription>
            Pilih warga terdaftar dan gunakan jabatan inti, jabatan yang pernah ada, atau buat nama jabatan baru.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Warga</Label>
            <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  disabled={isEdit}
                  className="w-full justify-between font-normal"
                >
                  <span className="truncate">{selected ? selected.full_name || selected.email : "Pilih warga..."}</span>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-[var(--radix-popover-trigger-width)]" align="start">
                <Command>
                  <CommandInput placeholder="Cari nama atau email..." />
                  <CommandList className="max-h-64">
                    <CommandEmpty>Warga tidak ditemukan.</CommandEmpty>
                    <CommandGroup>
                      {available.map((p) => (
                        <CommandItem
                          key={p.id}
                          value={`${p.full_name} ${p.email}`}
                          onSelect={() => {
                            setUserId(p.id);
                            setPickerOpen(false);
                          }}
                        >
                          <Check className={cn("mr-2 h-4 w-4", userId === p.id ? "opacity-100" : "opacity-0")} />
                          <div className="min-w-0">
                            <p className="truncate">{p.full_name || "(tanpa nama)"}</p>
                            <p className="text-xs text-muted-foreground truncate">{p.email}</p>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label>Jabatan</Label>
            <Popover open={titlePickerOpen} onOpenChange={setTitlePickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className="w-full justify-between font-normal"
                >
                  <span className="truncate">
                    {selectedTitle ? selectedTitle.display_name : "Pilih atau cari jabatan..."}
                  </span>
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-[var(--radix-popover-trigger-width)]" align="start">
                <Command>
                  <CommandInput
                    value={titleSearch}
                    onValueChange={setTitleSearch}
                    placeholder={
                      canCreateTitle
                        ? "Cari jabatan yang pernah ada atau ketik baru..."
                        : "Cari jabatan..."
                    }
                  />
                  <CommandList className="max-h-64">
                    <CommandEmpty>
                      <div className="py-2 px-3 text-center space-y-2">
                        <p className="text-xs text-muted-foreground">Jabatan belum ditemukan.</p>
                        {canCreateTitle && onCreateTitle && trimmedTitleSearch && (
                          <Button
                            size="sm"
                            variant="secondary"
                            className="w-full"
                            disabled={isCreatingTitle}
                            onClick={handleQuickCreateTitle}
                          >
                            {isCreatingTitle ? (
                              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                            ) : (
                              <Plus className="w-3.5 h-3.5 mr-1.5" />
                            )}
                            Buat "{trimmedTitleSearch}"
                          </Button>
                        )}
                      </div>
                    </CommandEmpty>

                    {coreTitles.length > 0 && (
                      <CommandGroup heading="Jabatan Inti">
                        {coreTitles.map((t) => (
                          <CommandItem
                            key={t.id}
                            value={`${t.display_name} ${t.name}`}
                            onSelect={() => {
                              setTitleId(t.id);
                              setTitlePickerOpen(false);
                            }}
                          >
                            <Check className={cn("mr-2 h-4 w-4 shrink-0", titleId === t.id ? "opacity-100" : "opacity-0")} />
                            <span className="truncate flex-1">{t.display_name}</span>
                            <Badge variant="outline" className="text-[10px] py-0 h-4 ml-2 shrink-0">
                              Inti
                            </Badge>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}

                    {reusableTitles.length > 0 && (
                      <>
                        <CommandSeparator />
                        <CommandGroup heading="Jabatan yang Pernah Ada">
                          {reusableTitles.map((t) => {
                            const usedIn = titleHistory[t.id];
                            return (
                              <CommandItem
                                key={t.id}
                                value={`${t.display_name} ${t.name}`}
                                onSelect={() => {
                                  setTitleId(t.id);
                                  setTitlePickerOpen(false);
                                }}
                              >
                                <Check className={cn("mr-2 h-4 w-4 shrink-0", titleId === t.id ? "opacity-100" : "opacity-0")} />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate">{t.display_name}</p>
                                  {usedIn && usedIn.length > 0 && (
                                    <p className="text-[11px] text-muted-foreground truncate">
                                      Pernah dipakai: {usedIn.join(", ")}
                                    </p>
                                  )}
                                </div>
                              </CommandItem>
                            );
                          })}
                        </CommandGroup>
                      </>
                    )}

                    {canCreateTitle && onCreateTitle && trimmedTitleSearch && !hasExactTitleMatch && (
                      <>
                        <CommandSeparator />
                        <CommandGroup heading="Buat Baru">
                          <CommandItem
                            value={`__create__ ${trimmedTitleSearch}`}
                            onSelect={handleQuickCreateTitle}
                            disabled={isCreatingTitle}
                          >
                            {isCreatingTitle ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <Plus className="mr-2 h-4 w-4 text-primary" />
                            )}
                            <span>Buat jabatan baru "{trimmedTitleSearch}"</span>
                          </CommandItem>
                        </CommandGroup>
                      </>
                    )}
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving || isCreatingTitle}>
            Batal
          </Button>
          <Button
            onClick={() => onSubmit(userId, titleId)}
            disabled={isSaving || isCreatingTitle || !userId || !titleId}
          >
            {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
