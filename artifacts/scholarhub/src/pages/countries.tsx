import { Link } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/navbar";
import { useListCountries } from "@workspace/api-client-react";
import { useTranslation } from "react-i18next";

export default function Countries() {
  const { t } = useTranslation();
  const { data: countries, isLoading } = useListCountries();
  const list = Array.isArray(countries) ? countries : [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="mb-8">
            <h1 className="text-3xl font-bold font-serif mb-2">{t("countries.title")}</h1>
            <p className="text-muted-foreground">{t("countries.subtitle", { count: list.length })}</p>
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-36" />)}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {list.map((country, i) => (
                <motion.div
                  key={country.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Link href={`/countries/${country.id}`}>
                    <Card className="hover:shadow-md hover:border-primary/30 transition-all cursor-pointer group h-full">
                      <CardContent className="p-6 text-center flex flex-col items-center gap-3">
                        <span className="text-5xl">{country.flagEmoji}</span>
                        <div>
                          <h3 className="font-semibold text-base group-hover:text-primary transition-colors">{country.name}</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">{country.continent}</p>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {(country as any).scholarshipCount ?? 0} {t("countries.scholarships")}
                        </Badge>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
