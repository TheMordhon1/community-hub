import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Megaphone, Loader2, Share2, Search,
  ExternalLink,
  Link as LinkIcon,
  Copy,
  Check,
  ThumbsUp,
  Heart,
  Eye,
  Plus,
  X,
  Edit,
  Trash2,
} from "lucide-react";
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
import { useAnnouncementLikes, useAnnouncementLikers } from "@/hooks/useAnnouncementLikes";
import { useAnnouncementReads, useAnnouncementReaders } from "@/hooks/useAnnouncementReads";
import type { Announcement, Profile } from "@/types/database";
import { ShareDialog } from "@/components/ShareDialog";
import { getInitials } from "@/lib/utils";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { REACTION_EMOJIS, EXTENDED_REACTION_EMOJIS, ALL_REACTIONS } from "@/lib/reaction-constants";


interface AnnouncementWithAuthor extends Announcement {
  author?: Profile;
  title_display_name?: string;
}



export default function AnnouncementDetail() {
  const { id } = useParams();
  const { hasAction } = useAuth();
  const canManageAnnouncements = hasAction("announcements.manage");
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isImageOpen, setIsImageOpen] = useState(false);
  const [showLikers, setShowLikers] = useState(false);
  const [showReaders, setShowReaders] = useState(false);
  const [showAllEmojis, setShowAllEmojis] = useState(false);
  const [isReactionPickerOpen, setIsReactionPickerOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const announcementIds = id ? [id] : [];
  const { reactionCounts, userReactions, toggleReaction } = useAnnouncementLikes(announcementIds);
  const { data: likers = [] } = useAnnouncementLikers(id, showLikers);
  const { readSet, markAsRead } = useAnnouncementReads(announcementIds);
  const { data: readers = [] } = useAnnouncementReaders(id, showReaders);

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!id) return;
      const { error } = await supabase.from("announcements").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      toast.success("Pengumuman berhasil dihapus");
      navigate("/announcements");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Gagal menghapus pengumuman");
    },
  });

  const handleCopyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setIsCopied(true);
      toast.success("Link berhasil disalin");
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      toast.error("Gagal menyalin link");
    }
  };

  const { data: announcement, isLoading } = useQuery({
    queryKey: ["announcement", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;

      // Fetch author if exists
      if (data.author_id) {
        const { data: authorData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.author_id)
          .single();

        let titleDisplayName: string | undefined;
        if (authorData) {
          const { data: userRole } = await supabase
            .from("user_roles")
            .select("title_id")
            .eq("user_id", data.author_id)
            .single();

          if (userRole?.title_id) {
            const { data: titleData } = await supabase
              .from("pengurus_titles")
              .select("display_name")
              .eq("id", userRole.title_id)
              .single();

            if (titleData) {
              titleDisplayName = titleData.display_name;
            }
          }
        }

        return {
          ...data,
          author: authorData,
          title_display_name: titleDisplayName,
        } as AnnouncementWithAuthor;
      }

      return data as AnnouncementWithAuthor;
    },
    enabled: !!id,
  });

  // Mark as read when announcement is loaded
  useEffect(() => {
    if (id && !readSet.has(id) && !markAsRead.isPending && !markAsRead.isError && !markAsRead.isSuccess) {
      markAsRead.mutate(id);
    }
  }, [id, readSet, markAsRead]);

  if (isLoading) {
    return (
      <section className="min-h-screen bg-background p-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  if (!announcement) {
    return (
      <section className="min-h-screen bg-background p-6">
        <Card className="py-12">
          <CardContent className="flex flex-col items-center justify-center text-center">
            <Megaphone className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              Pengumuman Tidak Ditemukan
            </h3>
            <Button asChild className="mt-4">
              <Link to="/announcements">Kembali ke Pengumuman</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  const shareText = `📢 ${announcement.title}\n\n${announcement.content}`;
  const shareUrl = `${window.location.origin}/announcements/${id}`;

  return (
    <section className="min-h-screen bg-background p-6 overflow-x-hidden">
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <Link to="/announcements">
              <ArrowLeft className="w-5 h-5" />
            </Link>

            <h1 className="font-display text-xl md:text-2xl font-bold">
              Detail Pengumuman
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {canManageAnnouncements && (
              <>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => navigate(`/announcements?edit=${id}`)}
                  title="Edit"
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => setIsDeleteOpen(true)}
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </>
            )}
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsShareOpen(true)}
            >
              <Share2 className="w-5 h-5" />
            </Button>
          </div>
        </motion.div>

        {/* Announcement Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            {announcement.image_url && (
              <div className="w-full h-64 overflow-hidden rounded-t-lg relative group">
                <Dialog open={isImageOpen} onOpenChange={setIsImageOpen}>
                  <DialogTrigger asChild>
                    <div className="w-full h-full cursor-zoom-in">
                      <img
                        src={announcement.image_url || "/placeholder.svg"}
                        alt={announcement.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Search className="w-10 h-10 text-white" />
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl p-0 overflow-hidden bg-transparent border-none">
                    <img
                      src={announcement.image_url}
                      alt={announcement.title}
                      className="w-full h-auto max-h-[90vh] object-contain rounded-lg"
                    />
                  </DialogContent>
                </Dialog>
              </div>
            )}
            <CardHeader>
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    variant={announcement.is_published ? "default" : "secondary"}
                    className={
                      announcement.is_published
                        ? "bg-primary/10 text-primary"
                        : ""
                    }
                  >
                    {announcement.is_published ? "Publik" : "Draft"}
                  </Badge>
                  {announcement.category && (
                    <Badge variant="outline">{announcement.category}</Badge>
                  )}
                </div>
                <CardTitle className="text-3xl break-words whitespace-pre-wrap">
                  {announcement.title}
                </CardTitle>
                <CardDescription className="text-base">
                  {announcement.published_at &&
                    format(
                      new Date(announcement.published_at),
                      "d MMMM yyyy, HH:mm",
                      { locale: idLocale }
                    )}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="prose prose-sm dark:prose-invert max-w-none overflow-hidden">
                <p className="whitespace-pre-wrap text-foreground break-words overflow-wrap-anywhere">
                  {announcement.content}
                </p>
              </div>

              {(() => {
                const urls = (announcement.related_urls && announcement.related_urls.length > 0
                  ? announcement.related_urls
                  : announcement.related_url
                    ? [announcement.related_url]
                    : []
                ).filter((u) => u && u.trim().length > 0);
                if (urls.length === 0) return null;
                return (
                  <div className="mt-4 pt-4 border-t border-dashed">
                    <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                      <LinkIcon className="w-4 h-4 text-primary" />
                      Link Terkait
                    </h4>
                    <div className="flex flex-col gap-2">
                      {urls.map((url, idx) => (
                        <div key={idx} className="flex flex-wrap gap-2">
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-primary/5 hover:bg-primary/10 text-primary border border-primary/20 rounded-lg transition-colors group max-w-full flex-1 min-w-0"
                          >
                            <span className="line-clamp-1 break-all">{url}</span>
                            <ExternalLink className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                          </a>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-[42px] px-3 gap-2"
                            onClick={() => handleCopyLink(url)}
                          >
                            {isCopied ? (
                              <Check className="w-4 h-4 text-green-500" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                            <span>Salin</span>
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Reactions Section */}
              {id && (
                <div className="flex flex-wrap items-center gap-3 pt-4 border-t">
                  <Popover open={isReactionPickerOpen} onOpenChange={setIsReactionPickerOpen}>
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        className="flex items-center gap-2 px-4 py-2 rounded-full border transition-all hover:bg-muted hover:scale-105 active:scale-95"
                      >
                        <ThumbsUp
                          className={`w-5 h-5 transition-colors ${
                            Object.keys(ALL_REACTIONS).some(type => userReactions.has(`${id}:${type}`))
                              ? "fill-primary text-primary"
                              : "text-muted-foreground"
                          }`}
                        />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent 
                      className="w-[95vw] max-w-[320px] p-2 sm:w-auto sm:max-w-none" 
                      align="start" 
                      side="top"
                      sideOffset={8}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pr-1 relative">
                          {Object.entries(REACTION_EMOJIS).map(([type, emoji]) => {
                            const hasReaction = userReactions.has(`${id}:${type}`);
                            return (
                              <button
                                key={type}
                                type="button"
                                className={`text-xl p-1 rounded-full transition-all hover:scale-100 scale-80 flex-shrink-0 hover:bg-transparent ${
                                  hasReaction ? "bg-primary/10 shadow-inner ring-1 ring-primary/20" : ""
                                }`}
                                onClick={() => {
                                  toggleReaction.mutate({ announcementId: id, reactionType: type });
                                  setIsReactionPickerOpen(false);
                                }}
                                title={type}
                              >
                                {emoji}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            className="p-2 rounded-lg hover:scale-125 transition-all flex items-center justify-center flex-shrink-0 hover:bg-transparent"
                            onClick={() => setShowAllEmojis(!showAllEmojis)}
                          >
                            <Plus className="w-6 h-6 text-muted-foreground transition-transform" />
                          </button>
                          
                          <div className="flex-shrink-0 w-8 flex items-center justify-center">
                            <button 
                              onClick={() => setIsReactionPickerOpen(false)}
                              className="p-2 hover:scale-125 transition-all flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg hover:bg-transparent"
                            >
                              <X className="w-5 h-5 text-muted-foreground" />
                            </button>
                          </div>
                        </div>
                        
                        {showAllEmojis && (
                          <div className="grid grid-cols-6 gap-1 border-t pt-2 max-h-48 overflow-y-auto">
                            {Object.entries(EXTENDED_REACTION_EMOJIS).map(([type, emoji]) => {
                              if (REACTION_EMOJIS[type]) return null;
                              const hasReaction = userReactions.has(`${id}:${type}`);
                              return (
                                <button
                                  key={type}
                                  type="button"
                                  className={`text-xl p-2 rounded-lg transition-all hover:scale-125 active:scale-90 flex items-center justify-center hover:bg-transparent ${
                                    hasReaction ? "bg-primary/10 shadow-inner ring-1 ring-primary/20" : ""
                                  }`}
                                  onClick={() => {
                                    toggleReaction.mutate({ announcementId: id, reactionType: type });
                                    setIsReactionPickerOpen(false);
                                  }}
                                  title={type}
                                >
                                  {emoji}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </PopoverContent>
                  </Popover>

                  {(() => {
                    const counts = reactionCounts[id] || {};
                    const total = Object.values(counts).reduce((a, b) => a + b, 0);
                    if (total === 0) return null;

                    return (
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1">
                          {Object.entries(counts)
                            .filter(([_, count]) => count > 0)
                            .sort((a, b) => b[1] - a[1]) // Sort by count descending
                            .slice(0, 1) // Only show the top reaction
                            .map(([type, _]) => (
                              <span key={type} className="text-base flex items-center justify-center">
                                {ALL_REACTIONS[type] || "👍"}
                              </span>
                            ))
                          }
                        </div>
                        <Popover open={showLikers} onOpenChange={setShowLikers}>
                          <PopoverTrigger asChild>
                            <button
                              type="button"
                              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors h-9 px-2"
                            >
                              {total}
                            </button>
                          </PopoverTrigger>
                          <PopoverContent className="w-64 p-3" align="start">
                            <p className="text-sm font-semibold mb-2">Reaksi dari</p>
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                              {likers.map((liker) => (
                                <div key={`${liker.user_id}-${liker.reaction_type}`} className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 truncate">
                                    <Avatar className="w-7 h-7">
                                      <AvatarImage src={liker.avatar_url || ""} />
                                      <AvatarFallback className="text-xs">
                                        {getInitials(liker.full_name)}
                                      </AvatarFallback>
                                    </Avatar>
                                    <span className="text-sm truncate">{liker.full_name}</span>
                                  </div>
                                  <span className="text-sm shrink-0">
                                    {ALL_REACTIONS[liker.reaction_type] || "❤️"}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                    );
                  })()}

                  {canManageAnnouncements && readers.length > 0 && (
                    <Popover open={showReaders} onOpenChange={setShowReaders}>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          className="flex items-center gap-2 px-4 py-2 rounded-full border transition-colors hover:bg-muted ml-auto"
                        >
                          <Eye className="w-5 h-5 text-muted-foreground" />
                          <span className="text-sm font-medium">
                            {readers.length} Dilihat
                          </span>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-64 p-3" align="end">
                        <p className="text-sm font-semibold mb-2">Dilihat oleh</p>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {readers.map((reader) => (
                            <div key={reader.user_id} className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 truncate">
                                <Avatar className="w-7 h-7">
                                  <AvatarImage src={reader.avatar_url || ""} />
                                  <AvatarFallback className="text-xs">
                                    {getInitials(reader.full_name)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-sm truncate">{reader.full_name}</span>
                              </div>
                              <span className="text-[10px] text-muted-foreground shrink-0">
                                {format(new Date(reader.read_at), "HH:mm", { locale: idLocale })}
                              </span>
                            </div>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                </div>
              )}

              {announcement.author && (
                <div className="flex items-center gap-3 pt-4 border-t">
                  <Avatar>
                    <AvatarImage src={announcement.author.avatar_url || ""} />
                    <AvatarFallback>
                      {getInitials(announcement.author.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">
                      {announcement.author.full_name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {announcement.title_display_name || "Penulis"}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Share Dialog */}
      <ShareDialog
        open={isShareOpen}
        onOpenChange={setIsShareOpen}
        title={announcement.title}
        description="Bagikan pengumuman ini ke warga lain"
        url={shareUrl}
        shareText={shareText}
      />

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Pengumuman?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus pengumuman "
              <span className="font-semibold break-all">{announcement.title}</span>
              "? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
