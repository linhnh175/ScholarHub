import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Calendar, BookOpen } from "lucide-react";
import Navbar from "@/components/navbar";
import { useGetCountry, useListScholarships, getGetCountryQueryKey, getListScholarshipsQueryKey } from "@workspace/api-client-react";
import { useTranslation } from "react-i18next";

function formatDate(str: string | null | undefined) {
  if (!str) return null;
  return new Date(str).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function CountryDetail() {
  const { id } = useParams();
  const { t } = useTranslation();
  const countryId = parseInt(id ?? "0", 10);

  const { data: country, isLoading: countryLoading } = useGetCountry(countryId, { query: { enabled: !!countryId, queryKey: getGetCountryQueryKey(countryId) } });
  const { data: scholarshipsData, isLoading: scholarshipsLoading } = useListScholarships(
    { countryId, limit: 20 },
    { query: { enabled: !!countryId, queryKey: getListScholarshipsQueryKey({ countryId, limit: 20 }) } }
  );

  const scholarships = scholarshipsData?.data ?? [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10">
        <Link href="/countries">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2">
            <ArrowLeft className="h-4 w-4 mr-1" /> {t("countryDetail.back")}
          </Button>
        </Link>

        {countryLoading ? (
          <Skeleton className="h-32 w-full mb-8" />
        ) : country ? (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
            <div className="flex items-center gap-4 mb-3">
              <span className="text-6xl">{country.flagEmoji}</span>
              <div>
                <h1 className="text-3xl font-bold font-serif">{country.name}</h1>
                <p className="text-muted-foreground">{country.continent}</p>
              </div>
            </div>
            {country.description && (
              <p className="text-muted-foreground max-w-2xl mt-2">{country.description}</p>
            )}
          </motion.div>
        ) : null}

        <h2 className="text-xl font-semibold font-serif mb-4">
          {t("countryDetail.available")} {scholarships.length > 0 && `(${scholarships.length})`}
        </h2>

        {scholarshipsLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 w-full" />)}
          </div>
        ) : scholarships.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p>{t("countryDetail.noScholarships")}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {scholarships.map((s, i) => (
              <motion.div key={s.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                <Card>
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <Link href={`/scholarships/${s.id}`}>
                        <h3 className="font-semibold hover:text-primary transition-colors cursor-pointer">{s.title}</h3>
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{s.description}</p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <Badge variant="secondary" className="text-xs">{s.fundingType}</Badge>
                        <Badge variant="secondary" className="text-xs">{s.degreeLevel}</Badge>
                        {s.applicationDeadline && (
                          <span className="text-xs text-orange-600 flex items-center gap-1">
                            <Calendar className="h-3 w-3" /> {formatDate(s.applicationDeadline)}
                          </span>
                        )}
                      </div>
                    </div>
                    <Link href={`/scholarships/${s.id}`}>
                      <Button size="sm" variant="outline">{t("countryDetail.view")}</Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
