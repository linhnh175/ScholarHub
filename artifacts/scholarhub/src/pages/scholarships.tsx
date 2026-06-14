import Navbar from "@/components/navbar";
import { useListScholarships } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useState } from "react";
import { Search, MapPin, GraduationCap, Banknote, Calendar } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Scholarships() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [fundingType, setFundingType] = useState<string>("all");

  const { data, isLoading } = useListScholarships({
    search: search || undefined,
    fundingType: fundingType !== "all" ? fundingType : undefined,
    limit: 20,
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full md:w-64 space-y-6 shrink-0">
          <div>
            <h2 className="text-lg font-bold mb-4 font-serif">{t("scholarships.searchFilter")}</h2>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("scholarships.searchPlaceholder")}
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">{t("scholarships.fundingType")}</label>
                <Select value={fundingType} onValueChange={setFundingType}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("scholarships.allFunding")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("scholarships.allFunding")}</SelectItem>
                    <SelectItem value="Fully Funded">{t("scholarships.fullyFunded")}</SelectItem>
                    <SelectItem value="Partially Funded">{t("scholarships.partiallyFunded")}</SelectItem>
                    <SelectItem value="Tuition Waiver">{t("scholarships.tuitionWaiver")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="mb-6 flex justify-between items-center">
            <h1 className="text-3xl font-bold font-serif">{t("scholarships.title")}</h1>
            <p className="text-muted-foreground">
              {t("scholarships.resultsFound", { count: data?.total || 0 })}
            </p>
          </div>

          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map((i) => <Card key={i} className="h-48 animate-pulse bg-muted" />)}
            </div>
          ) : (
            <div className="grid gap-6">
              {data?.data.map((scholarship) => (
                <Card key={scholarship.id} className="overflow-hidden hover:shadow-md transition-all border-border/50">
                  <div className="flex flex-col md:flex-row">
                    <CardContent className="p-6 flex-1">
                      <div className="flex flex-wrap gap-2 mb-3">
                        <Badge variant="secondary" className="bg-accent/10 text-accent-foreground hover:bg-accent/20">
                          <Banknote className="w-3 h-3 mr-1" /> {scholarship.fundingType}
                        </Badge>
                        <Badge variant="outline">
                          <GraduationCap className="w-3 h-3 mr-1" /> {scholarship.degreeLevel}
                        </Badge>
                        {scholarship.country && (
                          <Badge variant="outline">
                            <MapPin className="w-3 h-3 mr-1" /> {scholarship.country.name}
                          </Badge>
                        )}
                      </div>
                      <Link href={`/scholarships/${scholarship.id}`}>
                        <h2 className="text-xl font-bold mb-2 hover:text-primary transition-colors cursor-pointer">{scholarship.title}</h2>
                      </Link>
                      <p className="text-muted-foreground line-clamp-2 text-sm mb-4">{scholarship.description}</p>
                      <div className="flex items-center text-sm text-muted-foreground gap-4">
                        {scholarship.university && (
                          <span className="flex items-center"><GraduationCap className="w-4 h-4 mr-1" /> {scholarship.university.name}</span>
                        )}
                        <span className="flex items-center text-destructive">
                          <Calendar className="w-4 h-4 mr-1" />
                          {t("scholarships.deadline", { date: new Date(scholarship.applicationDeadline).toLocaleDateString() })}
                        </span>
                      </div>
                    </CardContent>
                    <div className="bg-muted/30 p-6 flex flex-col justify-center items-center md:w-48 border-t md:border-t-0 md:border-l border-border/50">
                      <Link href={`/scholarships/${scholarship.id}`} className="w-full">
                        <Button className="w-full">{t("scholarships.viewDetails")}</Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
