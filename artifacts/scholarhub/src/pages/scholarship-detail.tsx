import Navbar from "@/components/navbar";
import { useParams, Link } from "wouter";
import { useGetScholarship, useGetSimilarScholarships } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, ExternalLink, Calendar, MapPin, GraduationCap, Banknote, BookmarkPlus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ScholarshipDetail() {
  const { id } = useParams();
  const numId = Number(id);
  const { data: scholarship, isLoading } = useGetScholarship(numId, { query: { enabled: !!numId } });
  const { data: similar } = useGetSimilarScholarships(numId, { query: { enabled: !!numId } });

  if (isLoading) return <div className="min-h-screen bg-background"><Navbar /><div className="container mx-auto p-8"><Skeleton className="h-12 w-1/2 mb-8" /><Skeleton className="h-96 w-full" /></div></div>;
  if (!scholarship) return <div className="min-h-screen bg-background"><Navbar /><div className="container p-8">Not found</div></div>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Header Banner */}
      <div className="bg-primary/5 border-b border-primary/10">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <Link href="/scholarships" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Scholarships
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
              <div className="flex items-center"><GraduationCap className="w-4 h-4 mr-2"/> {scholarship.university.name}</div>
            )}
            <div className="flex items-center text-destructive font-medium">
              <Calendar className="w-4 h-4 mr-2"/> Deadline: {new Date(scholarship.applicationDeadline).toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-12 flex flex-col lg:flex-row gap-12">
        {/* Main Content */}
        <div className="flex-1 space-y-10">
          <section>
            <h2 className="text-2xl font-serif font-bold mb-4">About this scholarship</h2>
            <div className="prose dark:prose-invert max-w-none text-muted-foreground text-lg leading-relaxed">
              <p>{scholarship.description}</p>
            </div>
          </section>

          <Separator />

          <section className="grid sm:grid-cols-2 gap-8">
            <div>
              <h3 className="font-bold mb-3 flex items-center"><Banknote className="w-5 h-5 mr-2 text-primary" /> Coverage Details</h3>
              <p className="text-muted-foreground">{scholarship.coverageDetails || "Not specified"}</p>
            </div>
            <div>
              <h3 className="font-bold mb-3 flex items-center"><GraduationCap className="w-5 h-5 mr-2 text-primary" /> Eligibility</h3>
              <p className="text-muted-foreground">{scholarship.eligibilityRequirements || "Not specified"}</p>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="w-full lg:w-80 space-y-6 shrink-0">
          <Card className="sticky top-24 border-primary/20 shadow-md">
            <CardContent className="p-6">
              <Button className="w-full mb-3" size="lg" asChild>
                <a href={scholarship.applicationLink || "#"} target="_blank" rel="noopener noreferrer">
                  Apply Now <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              </Button>
              <Button variant="outline" className="w-full" size="lg">
                <BookmarkPlus className="w-4 h-4 mr-2" /> Save for later
              </Button>
            </CardContent>
          </Card>

          {similar && similar.length > 0 && (
            <div>
              <h3 className="font-bold font-serif mb-4 text-lg">Similar Opportunities</h3>
              <div className="space-y-4">
                {similar.map(sim => (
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