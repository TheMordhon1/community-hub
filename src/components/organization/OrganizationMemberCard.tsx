import { Crown, Mail, Pencil, Phone, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, getInitials } from "@/lib/utils";
import type { PeriodMember } from "@/hooks/useOrganizationPeriods";

interface OrganizationMemberCardProps {
  readonly member: PeriodMember;
  readonly isCore: boolean;
  readonly canManage: boolean;
  readonly onEdit: (member: PeriodMember) => void;
  readonly onRemove: (member: PeriodMember) => void;
}

function buildWhatsAppHref(phone: string): string {
  const digits = phone.replace(/\D/g, "").replace(/^0/, "62");
  return `https://wa.me/${digits}`;
}

export function OrganizationMemberCard({
  member,
  isCore,
  canManage,
  onEdit,
  onRemove,
}: OrganizationMemberCardProps) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col justify-between rounded-2xl border bg-card p-4 sm:p-5 transition-colors [container-type:inline-size]",
        "shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)]",
        isCore
          ? "border-primary/30 bg-gradient-to-b from-primary/[0.04] to-card"
          : "border-border/80 hover:border-primary/30",
      )}
    >
      {/* Top: Identity & Actions */}
      <div className="space-y-3">
        <header className="flex items-start gap-3.5">
          <Avatar
            className={cn(
              "shrink-0 ring-2 ring-offset-2 ring-offset-card",
              isCore ? "h-14 w-14 ring-primary/40" : "h-12 w-12 ring-border",
            )}
          >
            {member.avatar_url ? (
              <AvatarImage src={member.avatar_url} alt={member.full_name} />
            ) : (
              <AvatarFallback
                className={cn(
                  "font-semibold",
                  isCore
                    ? "bg-primary/15 text-primary text-base"
                    : "bg-muted text-foreground text-sm",
                )}
              >
                {getInitials(member.full_name)}
              </AvatarFallback>
            )}
          </Avatar>

          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-bold leading-snug text-foreground line-clamp-2 break-words">
              {member.full_name}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Badge
                className={cn(
                  "font-semibold",
                  isCore
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-accent text-accent-foreground hover:bg-accent/90",
                )}
              >
                {isCore && <Crown className="mr-1 h-3 w-3" aria-hidden="true" />}
                {member.title_display_name}
              </Badge>
            </div>
          </div>

          {canManage && (
            <div className="flex items-center gap-1 shrink-0">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-9 w-9 rounded-lg focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`Ubah jabatan ${member.full_name}`}
                onClick={() => onEdit(member)}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-9 w-9 rounded-lg text-destructive hover:text-destructive hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-destructive"
                aria-label={`Hapus ${member.full_name} dari periode`}
                onClick={() => onRemove(member)}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          )}
        </header>

        {member.title_description && (
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed line-clamp-2">
            {member.title_description}
          </p>
        )}
      </div>

      {/* Footer: Native Contact Links */}
      <footer className="mt-4 pt-3 border-t border-border/60 flex flex-wrap gap-2">
        {member.phone && (
          <Button
            variant="outline"
            size="sm"
            className="flex-1 min-h-10 rounded-xl border-primary/25 text-primary hover:bg-primary/10 hover:text-primary"
            asChild
          >
            <a
              href={buildWhatsAppHref(member.phone)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp ${member.full_name}`}
            >
              <Phone className="w-4 h-4 mr-1.5" aria-hidden="true" />
              WhatsApp
            </a>
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          className="flex-1 min-h-10 rounded-xl"
          asChild
        >
          <a
            href={`mailto:${member.email}`}
            aria-label={`Email ${member.full_name}`}
          >
            <Mail className="w-4 h-4 mr-1.5" aria-hidden="true" />
            Email
          </a>
        </Button>
      </footer>
    </article>
  );
}
