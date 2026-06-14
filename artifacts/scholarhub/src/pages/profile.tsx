import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Sparkles, Calendar } from "lucide-react";
import Navbar from "@/components/navbar";
import { useGetProfile, useUpdateProfile, useGetRecommendations } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

export default function Profile() {
  const { userId: paramUserId } = useParams();
  const userId = paramUserId ?? "user-1";
  const { t } = useTranslation();
  const { toast } = useToast();

  const { data: profile, isLoading, refetch } = useGetProfile(userId, { query: { queryKey: ["profile", userId] } });
  const { data: recommendations } = useGetRecommendations(userId, { query: { queryKey: ["recommendations", userId] } });

  const updateProfile = useUpdateProfile({
    mutation: {
      onSuccess: () => {
        refetch();
        toast({ title: t("profile.saved") });
      },
      onError: () => toast({ title: "Update failed", variant: "destructive" }),
    },
  });

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", nationality: "",
    currentCountry: "", degreeLevel: "", fieldOfStudy: "", gpa: "", bio: "",
  });

  useEffect(() => {
    if (profile) {
      setForm({
        firstName: profile.firstName ?? "",
        lastName: profile.lastName ?? "",
        email: profile.email ?? "",
        nationality: profile.nationality ?? "",
        currentCountry: profile.currentCountry ?? "",
        degreeLevel: profile.degreeLevel ?? "",
        fieldOfStudy: profile.fieldOfStudy ?? "",
        gpa: profile.gpa != null ? String(profile.gpa) : "",
        bio: profile.bio ?? "",
      });
    }
  }, [profile]);

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate({
      params: { userId },
      data: { ...form, gpa: form.gpa ? parseFloat(form.gpa) : undefined } as any,
    });
  };

  const completionScore = profile?.completionScore ?? 0;
  const recs = Array.isArray(recommendations) ? recommendations : [];

  function formatDate(str: string | null | undefined) {
    if (!str) return null;
    return new Date(str).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="flex items-center gap-4 mb-8">
            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <User className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-serif">
                {profile?.firstName ? `${profile.firstName} ${profile.lastName ?? ""}`.trim() : t("profile.title")}
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">{profile?.email}</p>
            </div>
          </div>

          {/* Profile completion */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">{t("profile.completion")}</span>
                <span className="text-sm font-bold text-primary">{completionScore}%</span>
              </div>
              <Progress value={completionScore} className="h-2" />
              {completionScore < 100 && (
                <p className="text-xs text-muted-foreground mt-2">{t("profile.completionHint")}</p>
              )}
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Profile form */}
            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t("profile.information")}</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="firstName">{t("profile.firstName")}</Label>
                          <Input id="firstName" value={form.firstName} onChange={set("firstName")} />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="lastName">{t("profile.lastName")}</Label>
                          <Input id="lastName" value={form.lastName} onChange={set("lastName")} />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="email">{t("profile.email")}</Label>
                        <Input id="email" type="email" value={form.email} onChange={set("email")} />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="nationality">{t("profile.nationality")}</Label>
                          <Input id="nationality" value={form.nationality} onChange={set("nationality")} placeholder={t("profile.nationalityPlaceholder")} />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="currentCountry">{t("profile.currentCountry")}</Label>
                          <Input id="currentCountry" value={form.currentCountry} onChange={set("currentCountry")} placeholder={t("profile.countryPlaceholder")} />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label>{t("profile.degreeLevel")}</Label>
                          <Select value={form.degreeLevel} onValueChange={(v) => setForm((f) => ({ ...f, degreeLevel: v }))}>
                            <SelectTrigger><SelectValue placeholder={t("submit.selectLevel")} /></SelectTrigger>
                            <SelectContent>
                              {["Bachelor", "Master", "PhD", "Postdoc"].map((l) => (
                                <SelectItem key={l} value={l}>{l}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="gpa">{t("profile.gpa")}</Label>
                          <Input id="gpa" type="number" step="0.01" min="0" max="4" value={form.gpa} onChange={set("gpa")} placeholder={t("profile.gpaTip")} />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="fieldOfStudy">{t("profile.fieldOfStudy")}</Label>
                        <Input id="fieldOfStudy" value={form.fieldOfStudy} onChange={set("fieldOfStudy")} placeholder={t("profile.fieldPlaceholder")} />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="bio">{t("profile.bio")}</Label>
                        <Textarea id="bio" rows={3} value={form.bio} onChange={set("bio")} placeholder={t("profile.bioPlaceholder")} />
                      </div>

                      <Button type="submit" className="w-full" disabled={updateProfile.isPending}>
                        {updateProfile.isPending ? t("profile.saving") : t("profile.save")}
                      </Button>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recommendations sidebar */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    {t("profile.recommendations")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 p-4">
                  {recs.length === 0 ? (
                    <p className="text-sm text-muted-foreground">{t("profile.recommendationsEmpty")}</p>
                  ) : (
                    recs.slice(0, 5).map((s) => (
                      <Link href={`/scholarships/${s.id}`} key={s.id}>
                        <div className="group cursor-pointer p-2 rounded-lg hover:bg-muted transition-colors">
                          <p className="text-sm font-medium group-hover:text-primary transition-colors line-clamp-2">{s.title}</p>
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            <Badge variant="secondary" className="text-xs py-0">{s.fundingType}</Badge>
                            {s.applicationDeadline && (
                              <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                                <Calendar className="h-2.5 w-2.5" />
                                {formatDate(s.applicationDeadline)}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
