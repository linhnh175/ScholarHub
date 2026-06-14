import Navbar from "@/components/navbar";
import { useParams, Link } from "wouter";
import { useTranslation } from "react-i18next";
import {
  useGetScholarship,
  useGetSimilarScholarships,
  useSaveScholarship,
  useCreateApplication,
  getGetScholarshipQueryKey,
  getGetSimilarScholarshipsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, ExternalLink, Calendar, GraduationCap, Banknote, BookmarkPlus, BookmarkCheck, Bell, BellOff } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { saveReminder, removeReminder, hasReminder } from "@/components/deadline-reminders";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const userId = localStorage.getItem("userId") || "user-1";

export default function ScholarshipDetail() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { toast } = useToast();
  const numId = Number(id);
  const [isSaved, setIsSaved] = useState(false);
  const [isTracked, setIsTracked] = useState(false);
  const [reminderSet, setReminderSet] = useState(() => !!hasReminder(numId));
  const [reminderOpen, setReminderOpen] = useState(false);
  const [reminderDate, setReminderDate] = useState(() => {
    const existing = hasReminder(numId);
    return existing?.reminderDate ?? "";
  });

  const { data: scholarship, isLoading } = useGetScholarship(numId, { query: { enabled: !!numId, queryKey: getGetScholarshipQueryKey(numId) } });
  const { data: similar } = useGetSimilarScholarships(numId, { query: { enabled: !!numId, queryKey: getGetSimilarScholarshipsQueryKey(numId) } });

  const saveScholarship = useSaveScholarship({
    mutation: {
      onSuccess: () => {
        setIsSaved(true);
        toast({ title: t("scholarshipDetail.saved") });
      },
    },
  });

  const createApplication = useCreateApplication({
    mutation: {
      onSuccess: () => {
        setIsTracked(true);
        toast({ title: t("scholarshipDetail.addedToTracker") });
      },
    },
  });

  function handleSetReminder() {
    if (!reminderDate || !scholarship) return;
    saveReminder({
      scholarshipId: numId,
      scholarshipTitle: scholarship.title,
      applicationDeadline: scholarship.applicationDeadline,
      reminderDate,
    });
    setReminderSet(true);
    setReminderOpen(false);
    toast({ title: t("reminder.set"), description: t("reminder.setDesc", { date: new Date(reminderDate).toLocaleDateString() }) });
  }

  function handleClearReminder() {
    removeReminder(numId);
    setReminderSet(false);
    setReminderDate("");
    toast({ title: t("reminder.cleared") });
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto p-8">
          <Skeleton className="h-12 w-1/2 mb-8" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!scholarship) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container p-8">{t("common.notFound")}</div>
      </div>
    );
  }

  const deadlineDate = new Date(scholarship.applicationDeadline);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysLeft = Math.ceil((deadlineDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Header Banner */}
      <div className="bg-primary/5 border-b border-primary/10">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <Link href="/scholarships" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> {t("scholarshipDetail.back")}
          </Link>
          <div className="flex flex-wrap gap-3 mb-4">
            <Badge className="bg-accent text-accent-foreground">{scholarship.fundingType}</Badge>
            <Badge variant="outline" className="bg-background">{scholarship.degreeLevel}</Badge>
            {scholarship.country && (
              <Badge variant="outline" className="bg-background">
                {scholarship.country.flagEmoji} {scholarship.country.name}
              </Badge>
            )}
          </div>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-foreground mb-4 max-w-4xl leading-tight">
            {scholarship.title}
          </h1>
          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            {scholarship.university && (
              <div className="flex items-center"><GraduationCap className="w-4 h-4 mr-2" /> {scholarship.university.name}</div>
            )}
            <div className={`flex items-center font-medium ${daysLeft <= 30 ? "text-orange-500" : "text-muted-foreground"}`}>
              <Calendar className="w-4 h-4 mr-2" />
              {t("scholarships.deadline", { date: deadlineDate.toLocaleDateString() })}
              {daysLeft > 0 && daysLeft <= 90 && (
                <span className="ml-2 text-xs bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 px-2 py-0.5 rounded-full">
                  {t("common.daysLeft", { days: daysLeft })}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-12 flex flex-col lg:flex-row gap-12">
        {/* Main Content */}
        <div className="flex-1 space-y-10">
          <section>
            <h2 className="text-2xl font-serif font-bold mb-4">{t("scholarshipDetail.about")}</h2>
            <div className="prose dark:prose-invert max-w-none text-muted-foreground text-lg leading-relaxed">
              <p>{scholarship.description}</p>
            </div>
          </section>

          <Separator />

          <section className="grid sm:grid-cols-2 gap-8">
            <div>
              <h3 className="font-bold mb-3 flex items-center">
                <Banknote className="w-5 h-5 mr-2 text-primary" /> {t("scholarshipDetail.coverage")}
              </h3>
              <p className="text-muted-foreground">{scholarship.coverageDetails || "Not specified"}</p>
            </div>
            <div>
              <h3 className="font-bold mb-3 flex items-center">
                <GraduationCap className="w-5 h-5 mr-2 text-primary" /> {t("scholarshipDetail.eligibility")}
              </h3>
              <p className="text-muted-foreground">{scholarship.eligibilityRequirements || "Not specified"}</p>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="w-full lg:w-80 space-y-6 shrink-0">
          <Card className="sticky top-24 border-primary/20 shadow-md">
            <CardContent className="p-6 space-y-3">
              <Button className="w-full" size="lg" asChild>
                <a href={scholarship.applicationLink || "#"} target="_blank" rel="noopener noreferrer">
                  {t("scholarshipDetail.applyNow")} <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              </Button>
              <Button
                variant="outline"
                className="w-full"
                size="lg"
                disabled={isSaved}
                onClick={() => saveScholarship.mutate({ data: { userId, scholarshipId: numId } })}
              >
                {isSaved
                  ? <><BookmarkCheck className="w-4 h-4 mr-2" /> {t("scholarshipDetail.saved")}</>
                  : <><BookmarkPlus className="w-4 h-4 mr-2" /> {t("scholarshipDetail.saveForLater")}</>
                }
              </Button>
              <Button
                variant="secondary"
                className="w-full"
                size="lg"
                disabled={isTracked}
                onClick={() => createApplication.mutate({ data: { userId, scholarshipId: numId, status: "wishlist" } })}
              >
                {isTracked ? t("scholarshipDetail.addedToTracker") : t("scholarshipDetail.addToTracker")}
              </Button>

              {/* Reminder Button */}
              {reminderSet ? (
                <Button
                  variant="ghost"
                  className="w-full text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:hover:bg-orange-950/30"
                  size="lg"
                  onClick={handleClearReminder}
                >
                  <BellOff className="w-4 h-4 mr-2" /> {t("reminder.active")}
                </Button>
              ) : (
                <Popover open={reminderOpen} onOpenChange={setReminderOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" className="w-full" size="lg">
                      <Bell className="w-4 h-4 mr-2" /> {t("reminder.set")}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-72 p-4" align="start">
                    <p className="text-sm font-medium mb-1">{t("reminder.pickDate")}</p>
                    <p className="text-xs text-muted-foreground mb-3">{t("reminder.pickDateDesc")}</p>
                    <input
                      type="date"
                      className="w-full border rounded-md px-3 py-2 text-sm bg-background mb-3"
                      value={reminderDate}
                      max={scholarship.applicationDeadline}
                      onChange={(e) => setReminderDate(e.target.value)}
                    />
                    <Button className="w-full" size="sm" disabled={!reminderDate} onClick={handleSetReminder}>
                      {t("reminder.confirm")}
                    </Button>
                  </PopoverContent>
                </Popover>
              )}
            </CardContent>
          </Card>

          {similar && similar.length > 0 && (
            <div>
              <h3 className="font-bold font-serif mb-4 text-lg">{t("scholarshipDetail.similar")}</h3>
              <div className="space-y-4">
                {similar.map((sim) => (
                  <Card key={sim.id} className="hover:border-primary/50 transition-colors">
                    <CardContent className="p-4">
                      <Link href={`/scholarships/${sim.id}`}>
                        <h4 className="font-semibold text-sm hover:text-primary cursor-pointer mb-2 leading-tight">{sim.title}</h4>
                      </Link>
                      <div className="text-xs text-muted-foreground flex justify-between">
                        <span>{sim.country?.name}</span>
                        <span>{sim.fundingType}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
