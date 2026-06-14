import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, Send } from "lucide-react";
import Navbar from "@/components/navbar";
import { useSubmitOpportunity } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

export default function Submit() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    title: "",
    organization: "",
    description: "",
    applicationLink: "",
    fundingType: "",
    degreeLevel: "",
    fieldOfStudy: "",
    applicationDeadline: "",
    submitterEmail: "",
    submitterName: "",
  });

  const submitOpportunity = useSubmitOpportunity({
    mutation: {
      onSuccess: () => setSubmitted(true),
      onError: () => toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" }),
    },
  });

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitOpportunity.mutate({ data: form as any });
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-20 max-w-xl text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold font-serif mb-2">{t("submit.successTitle")}</h1>
            <p className="text-muted-foreground mb-6">{t("submit.successDesc")}</p>
            <Button onClick={() => setSubmitted(false)}>{t("submit.submitAnother")}</Button>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="mb-8">
            <h1 className="text-3xl font-bold font-serif mb-2">{t("submit.title")}</h1>
            <p className="text-muted-foreground">{t("submit.subtitle")}</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("submit.details")}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="title">{t("submit.scholarshipTitle")} *</Label>
                    <Input id="title" required value={form.title} onChange={set("title")} placeholder={t("submit.scholarshipTitlePlaceholder")} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="organization">{t("submit.organization")} *</Label>
                    <Input id="organization" required value={form.organization} onChange={set("organization")} placeholder={t("submit.organizationPlaceholder")} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description">{t("submit.description")} *</Label>
                  <Textarea
                    id="description"
                    required
                    rows={4}
                    value={form.description}
                    onChange={set("description")}
                    placeholder={t("submit.descriptionPlaceholder")}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>{t("submit.fundingType")}</Label>
                    <Select onValueChange={(v) => setForm((f) => ({ ...f, fundingType: v }))}>
                      <SelectTrigger><SelectValue placeholder={t("submit.selectType")} /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Fully Funded">{t("scholarships.fullyFunded")}</SelectItem>
                        <SelectItem value="Partially Funded">{t("scholarships.partiallyFunded")}</SelectItem>
                        <SelectItem value="Tuition Waiver">{t("scholarships.tuitionWaiver")}</SelectItem>
                        <SelectItem value="Living Stipend">{t("scholarships.livingStipend")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>{t("submit.degreeLevel")}</Label>
                    <Select onValueChange={(v) => setForm((f) => ({ ...f, degreeLevel: v }))}>
                      <SelectTrigger><SelectValue placeholder={t("submit.selectLevel")} /></SelectTrigger>
                      <SelectContent>
                        {["Bachelor", "Master", "PhD", "Postdoc", "Any"].map((l) => (
                          <SelectItem key={l} value={l}>{l}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="applicationLink">{t("submit.applicationUrl")}</Label>
                    <Input id="applicationLink" type="url" value={form.applicationLink} onChange={set("applicationLink")} placeholder="https://..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="applicationDeadline">{t("submit.applicationDeadline")}</Label>
                    <Input id="applicationDeadline" type="date" value={form.applicationDeadline} onChange={set("applicationDeadline")} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="fieldOfStudy">{t("submit.fieldOfStudy")}</Label>
                  <Input id="fieldOfStudy" value={form.fieldOfStudy} onChange={set("fieldOfStudy")} placeholder={t("submit.fieldPlaceholder")} />
                </div>

                <div className="border-t border-border pt-4 mt-2">
                  <p className="text-sm font-medium mb-3 text-muted-foreground">{t("submit.contact")}</p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="submitterName">{t("submit.yourName")}</Label>
                      <Input id="submitterName" value={form.submitterName} onChange={set("submitterName")} placeholder={t("submit.yourNamePlaceholder")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="submitterEmail">{t("submit.yourEmail")}</Label>
                      <Input id="submitterEmail" type="email" value={form.submitterEmail} onChange={set("submitterEmail")} placeholder="email@example.com" />
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={submitOpportunity.isPending}>
                  <Send className="h-4 w-4 mr-2" />
                  {submitOpportunity.isPending ? t("submit.submitting") : t("submit.submitButton")}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
