import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { BookmarkX, ExternalLink, Calendar, GraduationCap, Trash2, Bell, BellOff } from "lucide-react";
import Navbar from "@/components/navbar";
import { useTranslation } from "react-i18next";
import {
  useListSavedScholarships,
  useRemoveSaved,
  useListApplications,
  useCreateApplication,
  useUpdateApplication,
  useDeleteApplication,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { DeadlineReminderBanner, saveReminder, removeReminder, hasReminder } from "@/components/deadline-reminders";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const userId = localStorage.getItem("userId") || "user-1";

const STATUS_COLORS: Record<string, string> = {
  wishlist: "bg-slate-100 text-slate-700",
  applied: "bg-blue-100 text-blue-700",
  interview: "bg-purple-100 text-purple-700",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

function formatDate(str: string | null | undefined) {
  if (!str) return null;
  return new Date(str).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function ReminderButton({ scholarshipId, scholarshipTitle, applicationDeadline }: { scholarshipId: number; scholarshipTitle: string; applicationDeadline?: string }) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isSet, setIsSet] = useState(() => !!hasReminder(scholarshipId));
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(() => hasReminder(scholarshipId)?.reminderDate ?? "");

  function handleSet() {
    if (!date) return;
    saveReminder({ scholarshipId, scholarshipTitle, applicationDeadline: applicationDeadline ?? "", reminderDate: date });
    setIsSet(true);
    setOpen(false);
    toast({ title: t("reminder.set"), description: t("reminder.setDesc", { date: new Date(date).toLocaleDateString() }) });
  }

  function handleClear() {
    removeReminder(scholarshipId);
    setIsSet(false);
    setDate("");
    toast({ title: t("reminder.cleared") });
  }

  if (isSet) {
    return (
      <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-500 hover:text-orange-600" title={t("reminder.active")} onClick={handleClear}>
        <BellOff className="h-3.5 w-3.5" />
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" title={t("reminder.set")}>
          <Bell className="h-3.5 w-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-4" align="end">
        <p className="text-sm font-medium mb-1">{t("reminder.pickDate")}</p>
        <p className="text-xs text-muted-foreground mb-3">{t("reminder.pickDateDesc")}</p>
        <input
          type="date"
          className="w-full border rounded-md px-3 py-2 text-sm bg-background mb-3"
          value={date}
          max={applicationDeadline}
          onChange={(e) => setDate(e.target.value)}
        />
        <Button className="w-full" size="sm" disabled={!date} onClick={handleSet}>
          {t("reminder.confirm")}
        </Button>
      </PopoverContent>
    </Popover>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [dismissedReminders, setDismissedReminders] = useState<number[]>([]);

  const STATUS_KEYS = ["wishlist", "applied", "interview", "accepted", "rejected"] as const;

  const { data: saved, isLoading: savedLoading, refetch: refetchSaved } = useListSavedScholarships(
    { userId },
    { query: { queryKey: ["saved", userId] } }
  );
  const { data: applications, isLoading: appsLoading, refetch: refetchApps } = useListApplications(
    { userId },
    { query: { queryKey: ["applications", userId] } }
  );

  const removeSaved = useRemoveSaved({
    mutation: { onSuccess: () => { refetchSaved(); toast({ title: "Removed from saved" }); } },
  });

  const createApplication = useCreateApplication({
    mutation: { onSuccess: () => { refetchApps(); toast({ title: t("dashboard.applications") }); } },
  });

  const updateApplication = useUpdateApplication({
    mutation: { onSuccess: () => { refetchApps(); toast({ title: "Status updated" }); } },
  });

  const deleteApplication = useDeleteApplication({
    mutation: { onSuccess: () => { refetchApps(); toast({ title: "Removed from tracker" }); } },
  });

  const savedList = Array.isArray(saved) ? saved : [];
  const appList = Array.isArray(applications) ? applications : [];

  const statusCounts = appList.reduce((acc: Record<string, number>, app) => {
    acc[app.status] = (acc[app.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <h1 className="text-3xl font-bold font-serif mb-1">{t("dashboard.title")}</h1>
          <p className="text-muted-foreground mb-6">{t("dashboard.subtitle")}</p>

          {/* Deadline Reminder Banners */}
          <DeadlineReminderBanner
            key={dismissedReminders.join(",")}
            onDismiss={(id) => setDismissedReminders((prev) => [...prev, id])}
          />

          {/* Status summary */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
            {STATUS_KEYS.map((key) => (
              <Card key={key} className="text-center py-4">
                <div className="text-2xl font-bold text-primary">{statusCounts[key] || 0}</div>
                <div className="text-xs text-muted-foreground mt-1">{t(`dashboard.status.${key}`)}</div>
              </Card>
            ))}
          </div>

          <Tabs defaultValue="applications">
            <TabsList className="mb-6">
              <TabsTrigger value="applications">{t("dashboard.applications")} ({appList.length})</TabsTrigger>
              <TabsTrigger value="saved">{t("dashboard.saved")} ({savedList.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="applications">
              {appsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
                </div>
              ) : appList.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <GraduationCap className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">{t("dashboard.noApplications")}</p>
                  <p className="text-sm mt-1">{t("dashboard.noApplicationsDesc")}</p>
                  <Link href="/scholarships">
                    <Button className="mt-4">{t("dashboard.browse")}</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {appList.map((app, i) => (
                    <motion.div
                      key={app.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Card>
                        <CardContent className="p-4 flex items-center gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold truncate">{app.scholarship?.title ?? "Unknown Scholarship"}</div>
                            <div className="text-sm text-muted-foreground mt-0.5">
                              {app.scholarship?.organization ?? ""} · {app.scholarship?.degreeLevel ?? ""}
                            </div>
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              {app.appliedAt && (
                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Calendar className="h-3 w-3" /> {t("dashboard.applied", { date: formatDate(String(app.appliedAt)) })}
                                </div>
                              )}
                              {app.scholarship?.applicationDeadline && (
                                <div className="text-xs text-orange-600 flex items-center gap-1">
                                  <Calendar className="h-3 w-3" /> {t("scholarships.deadline", { date: formatDate(app.scholarship.applicationDeadline) })}
                                </div>
                              )}
                            </div>
                            {app.notes && <div className="text-xs text-muted-foreground mt-1 italic">{app.notes}</div>}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Select
                              value={app.status}
                              onValueChange={(val) =>
                                updateApplication.mutate({ id: app.id, data: { status: val as "wishlist" | "applied" | "interview" | "accepted" | "rejected" } })
                              }
                            >
                              <SelectTrigger className="w-32 h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {STATUS_KEYS.map((val) => (
                                  <SelectItem key={val} value={val}>{t(`dashboard.status.${val}`)}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <ReminderButton
                              scholarshipId={app.scholarshipId}
                              scholarshipTitle={app.scholarship?.title ?? "Scholarship"}
                              applicationDeadline={app.scholarship?.applicationDeadline}
                            />
                            {app.scholarship?.applicationLink && (
                              <a href={app.scholarship.applicationLink} target="_blank" rel="noopener noreferrer">
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </Button>
                              </a>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => deleteApplication.mutate({ id: app.id })}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="saved">
              {savedLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
                </div>
              ) : savedList.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <BookmarkX className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">{t("dashboard.noSaved")}</p>
                  <p className="text-sm mt-1">{t("dashboard.noSavedDesc")}</p>
                  <Link href="/scholarships">
                    <Button className="mt-4">{t("dashboard.browse")}</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedList.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Card>
                        <CardContent className="p-4 flex items-center gap-4">
                          <div className="flex-1 min-w-0">
                            <Link href={`/scholarships/${item.scholarshipId}`}>
                              <div className="font-semibold hover:text-primary transition-colors truncate">
                                {item.scholarship?.title ?? "Unknown Scholarship"}
                              </div>
                            </Link>
                            <div className="text-sm text-muted-foreground mt-0.5">
                              {item.scholarship?.organization} · {item.scholarship?.country?.flagEmoji} {item.scholarship?.country?.name}
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="secondary" className="text-xs">{item.scholarship?.fundingType}</Badge>
                              <Badge variant="secondary" className="text-xs">{item.scholarship?.degreeLevel}</Badge>
                              {item.scholarship?.applicationDeadline && (
                                <span className="text-xs text-orange-600 flex items-center gap-1">
                                  <Calendar className="h-3 w-3" /> {formatDate(item.scholarship.applicationDeadline)}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <ReminderButton
                              scholarshipId={item.scholarshipId}
                              scholarshipTitle={item.scholarship?.title ?? "Scholarship"}
                              applicationDeadline={item.scholarship?.applicationDeadline}
                            />
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => createApplication.mutate({
                                data: { userId, scholarshipId: item.scholarshipId, status: "wishlist" }
                              })}
                            >
                              {t("dashboard.track")}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => removeSaved.mutate({ id: item.id })}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>
    </div>
  );
}
