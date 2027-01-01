import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Calendar, MessageSquare, Vote, ShieldCheck, BadgeCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  useQuickMenus,
  usePengurusMenus,
  useAdminMenus,
} from "@/hooks/useMenus";
import { filterAccessibleMenus } from "@/lib/permissions";
import { DynamicIcon } from "@/components/DynamicIcon";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { profile, isAdmin, canManageTitles, canManageAccess, menuPermissions } = useAuth();
  const admin = isAdmin();
  const manageTitles = canManageTitles();
  const manageAccess = canManageAccess();

  const { data: quickMenus, isLoading: quickLoading } = useQuickMenus();
  const { data: pengurusMenus, isLoading: pengurusLoading } =
    usePengurusMenus();
  const { data: adminMenus, isLoading: adminLoading } = useAdminMenus();

  const extraAllowedUrls = new Set<string>();
  if (manageTitles) extraAllowedUrls.add("/admin/titles");
  if (manageAccess) extraAllowedUrls.add("/admin/access");

  const visiblePengurusMenus = filterAccessibleMenus(
    pengurusMenus,
    admin,
    menuPermissions,
    extraAllowedUrls,
  );
  const visibleAdminMenus = filterAccessibleMenus(
    adminMenus,
    admin,
    menuPermissions,
    extraAllowedUrls,
  );
  const hasTitlesInAdminMenus = visibleAdminMenus.some(
    (m) => m.url === "/admin/titles",
  );
  const hasAccessControlInAdminMenus = visibleAdminMenus.some(
    (m) => m.url === "/admin/access",
  );

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      const [ann, events, complaints, polls] = await Promise.all([
        supabase
          .from("announcements")
          .select("id", { count: "exact" })
          .eq("is_published", true),
        supabase.from("events").select("id", { count: "exact" }),
        supabase.from("complaints").select("id", { count: "exact" }),
        supabase.from("polls").select("id", { count: "exact" }),
      ]);

      if (ann.error) throw ann.error;
      if (events.error) throw events.error;
      if (complaints.error) throw complaints.error;
      if (polls.error) throw polls.error;

      return {
        announcements: ann.count ?? 0,
        events: events.count ?? 0,
        complaints: complaints.count ?? 0,
        polls: polls.count ?? 0,
      };
    },
    refetchOnWindowFocus: false,
  });

  const stats = [
    {
      label: "Pengumuman",
      value: statsLoading ? "..." : String(statsData?.announcements ?? 0),
      icon: FileText,
      color: "text-primary",
    },
    {
      label: "Acara",
      value: statsLoading ? "..." : String(statsData?.events ?? 0),
      icon: Calendar,
      color: "text-black",
    },
    {
      label: "Pengaduan",
      value: statsLoading ? "..." : String(statsData?.complaints ?? 0),
      icon: MessageSquare,
      color: "text-warning",
    },
    {
      label: "Polling",
      value: statsLoading ? "..." : String(statsData?.polls ?? 0),
      icon: Vote,
      color: "text-info",
    },
  ];

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="font-display text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Selamat datang kembali,{" "}
            <span className="font-medium text-foreground">
              {profile?.full_name || "User"}
            </span>
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4 flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center ${stat.color}`}
                  >
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">
                      {stat.label}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Menu Cepat</CardTitle>
            <CardDescription>Akses fitur-fitur utama</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {quickLoading ? (
              <MenuButtonSkeleton count={6} />
            ) : (
              quickMenus?.map((action) => (
                <Button
                  key={action.id}
                  variant="outline"
                  className="h-auto py-4 flex-col gap-2 hover:bg-slate-200"
                  asChild
                >
                  <Link to={action.url}>
                    <DynamicIcon
                      name={action.icon}
                      className={`w-6 h-6 ${action.color}`}
                    />
                    <span>{action.title}</span>
                  </Link>
                </Button>
              ))
            )}
          </CardContent>
        </Card>

        {/* Pengurus Actions */}
        {(pengurusLoading ? admin : visiblePengurusMenus.length > 0) && (
          <Card>
            <CardHeader>
              <CardTitle className="font-display">Menu Pengurus</CardTitle>
              <CardDescription>Kelola fitur khusus pengurus</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {pengurusLoading ? (
                <MenuButtonSkeleton count={2} />
              ) : (
                visiblePengurusMenus.map((action) => (
                  <Button
                    key={action.id}
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2 hover:bg-slate-100"
                    asChild
                  >
                    <Link to={action.url}>
                      <DynamicIcon
                        name={action.icon}
                        className={`w-6 h-6 ${action.color}`}
                      />
                      <span>{action.title}</span>
                    </Link>
                  </Button>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {/* Admin Actions */}
        {(admin || manageTitles || manageAccess || visibleAdminMenus.length > 0) && (
          <Card className="border-destructive/20">
            <CardHeader>
              <CardTitle className="font-display text-destructive">
                Menu Admin
              </CardTitle>
              <CardDescription>Kelola sistem dan pengguna</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {adminLoading ? (
                <MenuButtonSkeleton count={2} />
              ) : (
                <>
                  {visibleAdminMenus.map((action) => (
                    <Button
                      key={action.id}
                      variant="outline"
                      className="h-auto py-4 flex-col gap-2 hover:bg-slate-100"
                      asChild
                    >
                      <Link to={action.url}>
                        <DynamicIcon
                          name={action.icon}
                          className={`w-6 h-6 ${action.color}`}
                        />
                        <span>{action.title}</span>
                      </Link>
                    </Button>
                  ))}
                  {manageTitles && !hasTitlesInAdminMenus && (
                    <Button
                      variant="outline"
                      className="h-auto py-4 flex-col gap-2 hover:bg-slate-100"
                      asChild
                    >
                      <Link to="/admin/titles">
                        <BadgeCheck className="w-6 h-6 text-primary" />
                        <span>Kelola Jabatan</span>
                      </Link>
                    </Button>
                  )}
                  {manageAccess && !hasAccessControlInAdminMenus && (
                    <Button
                      variant="outline"
                      className="h-auto py-4 flex-col gap-2 hover:bg-slate-100"
                      asChild
                    >
                      <Link to="/admin/access">
                        <ShieldCheck className="w-6 h-6 text-primary" />
                        <span>Kelola Hak Akses</span>
                      </Link>
                    </Button>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
}

function MenuButtonSkeleton({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-md" />
      ))}
    </>
  );
}
