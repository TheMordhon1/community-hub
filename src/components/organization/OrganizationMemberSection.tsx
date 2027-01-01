import { motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { PeriodMember } from "@/hooks/useOrganizationPeriods";
import { OrganizationMemberCard } from "./OrganizationMemberCard";

interface OrganizationMemberSectionProps {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly members: readonly PeriodMember[];
  readonly isCoreSection: boolean;
  readonly canManage: boolean;
  readonly onEdit: (member: PeriodMember) => void;
  readonly onRemove: (member: PeriodMember) => void;
}

export function OrganizationMemberSection({
  id,
  title,
  subtitle,
  members,
  isCoreSection,
  canManage,
  onEdit,
  onRemove,
}: OrganizationMemberSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  if (members.length === 0) return null;

  return (
    <section aria-labelledby={id} className="space-y-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 id={id} className="font-display text-lg sm:text-xl font-bold text-foreground">
              {title}
            </h2>
            <Badge variant="secondary" className="text-xs font-semibold">
              {members.length}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">{subtitle}</p>
        </div>
      </div>

      <ul
        role="list"
        className={cn(
          "grid gap-4",
          isCoreSection ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3",
        )}
      >
        {members.map((person, index) => (
          <motion.li
            key={person.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.22, delay: Math.min(index, 8) * 0.04 }
            }
            className="h-full"
          >
            <OrganizationMemberCard
              member={person}
              isCore={isCoreSection}
              canManage={canManage}
              onEdit={onEdit}
              onRemove={onRemove}
            />
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

export function OrganizationLoadingSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat daftar pengurus">
      <div className="space-y-3">
        <Skeleton className="h-6 w-40 rounded-md" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border bg-card p-5 space-y-4">
              <div className="flex items-start gap-3.5">
                <Skeleton className="h-14 w-14 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-3/4 rounded-md" />
                  <Skeleton className="h-5 w-28 rounded-full" />
                </div>
              </div>
              <div className="flex gap-2 pt-3 border-t">
                <Skeleton className="h-10 flex-1 rounded-xl" />
                <Skeleton className="h-10 flex-1 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
