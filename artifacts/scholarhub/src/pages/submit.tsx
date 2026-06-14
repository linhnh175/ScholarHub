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

export default function Submit() {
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
            <h1 className="text-2xl font-bold font-serif mb-2">Thank You!</h1>
            <p className="text-muted-foreground mb-6">
              Your submission has been received and will be reviewed by our team within 2-3 business days.
            </p>
            <Button onClick={() => setSubmitted(false)}>Submit Another</Button>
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
            <h1 className="text-3xl font-bold font-serif mb-2">Submit an Opportunity</h1>
            <p className="text-muted-foreground">
              Know of a scholarship not listed here? Help the community by submitting it for review.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Scholarship Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="title">Scholarship Title *</Label>
                    <Input id="title" required value={form.title} onChange={set("title")} placeholder="e.g. Fulbright U.S. Student Program" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="organization">Organization *</Label>
                    <Input id="organization" required value={form.organization} onChange={set("organization")} placeholder="e.g. U.S. Department of State" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    required
                    rows={4}
                    value={form.description}
                    onChange={set("description")}
                    placeholder="Describe the scholarship, who it's for, and what it covers..."
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Funding Type</Label>
                    <Select onValueChange={(v) => setForm((f) => ({ ...f, fundingType: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Fully Funded">Fully Funded</SelectItem>
                        <SelectItem value="Partially Funded">Partially Funded</SelectItem>
                        <SelectItem value="Tuition Waiver">Tuition Waiver</SelectItem>
                        <SelectItem value="Living Stipend">Living Stipend</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Degree Level</Label>
                    <Select onValueChange={(v) => setForm((f) => ({ ...f, degreeLevel: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Bachelor">Bachelor</SelectItem>
                        <SelectItem value="Master">Master</SelectItem>
                        <SelectItem value="PhD">PhD</SelectItem>
                        <SelectItem value="Postdoc">Postdoc</SelectItem>
                        <SelectItem value="Any">Any</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="applicationLink">Application URL</Label>
                    <Input id="applicationLink" type="url" value={form.applicationLink} onChange={set("applicationLink")} placeholder="https://..." />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="applicationDeadline">Application Deadline</Label>
                    <Input id="applicationDeadline" type="date" value={form.applicationDeadline} onChange={set("applicationDeadline")} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="fieldOfStudy">Field of Study</Label>
                  <Input id="fieldOfStudy" value={form.fieldOfStudy} onChange={set("fieldOfStudy")} placeholder="e.g. Engineering, All Fields" />
                </div>

                <div className="border-t border-border pt-4 mt-2">
                  <p className="text-sm font-medium mb-3 text-muted-foreground">Your Contact Information</p>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="submitterName">Your Name</Label>
                      <Input id="submitterName" value={form.submitterName} onChange={set("submitterName")} placeholder="Full name" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="submitterEmail">Your Email</Label>
                      <Input id="submitterEmail" type="email" value={form.submitterEmail} onChange={set("submitterEmail")} placeholder="email@example.com" />
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={submitOpportunity.isPending}>
                  <Send className="h-4 w-4 mr-2" />
                  {submitOpportunity.isPending ? "Submitting..." : "Submit for Review"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
