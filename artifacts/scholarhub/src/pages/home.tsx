import Navbar from "@/components/navbar";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { useGetPlatformStats, useGetFeaturedScholarships, useGetTopDestinations } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Globe, GraduationCap, Users } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { t } = useTranslation();
  const { data: stats } = useGetPlatformStats();
  const { data: featured } = useGetFeaturedScholarships();
  const { data: destinations } = useGetTopDestinations({ limit: 4 });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="bg-primary text-primary-foreground py-24 px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-serif font-bold mb-6">{t("home.hero.title")}</h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-10">{t("home.hero.subtitle")}</p>
            <div className="flex gap-4 justify-center">
              <Link href="/scholarships">
                <Button size="lg" variant="secondary" className="font-semibold text-primary">{t("home.hero.browse")}</Button>
              </Link>
              <Link href="/countries">
                <Button size="lg" variant="outline" className="bg-primary text-primary-foreground border-primary-foreground/20 hover:bg-primary/90">{t("home.hero.explore")}</Button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Stats */}
        <section className="py-12 bg-secondary/30">
          <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: t("home.stats.scholarships"), value: stats?.totalScholarships || 0, icon: GraduationCap },
              { label: t("home.stats.countries"), value: stats?.totalCountries || 0, icon: Globe },
              { label: t("home.stats.universities"), value: stats?.totalUniversities || 0, icon: MapPin },
              { label: t("home.stats.students"), value: stats?.totalStudents || 0, icon: Users },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-3xl font-bold mb-1">{stat.value.toLocaleString()}</h3>
                <p className="text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Scholarships */}
        <section className="py-20 container mx-auto px-4">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-serif font-bold mb-2">{t("home.featured.title")}</h2>
              <p className="text-muted-foreground">{t("home.featured.subtitle")}</p>
            </div>
            <Link href="/scholarships">
              <Button variant="ghost">{t("home.featured.viewAll")}</Button>
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured?.map((scholarship) => (
              <Card key={scholarship.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-xs font-semibold px-2 py-1 bg-accent/20 text-accent-foreground rounded-full">
                      {scholarship.fundingType}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {new Date(scholarship.applicationDeadline).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg mb-2">{scholarship.title}</h3>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{scholarship.description}</p>
                  <Link href={`/scholarships/${scholarship.id}`}>
                    <Button variant="outline" className="w-full">{t("scholarships.viewDetails")}</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Top Destinations */}
        <section className="py-20 bg-secondary/20">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-serif font-bold mb-10 text-center">{t("home.destinations.title")}</h2>
            <div className="grid md:grid-cols-4 gap-6">
              {destinations?.map((dest) => (
                <Link key={dest.id} href={`/countries/${dest.id}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full border-transparent hover:border-primary/20">
                    <CardContent className="p-6 text-center">
                      <div className="text-4xl mb-4">{dest.flagEmoji}</div>
                      <h3 className="font-bold text-lg mb-1">{dest.name}</h3>
                      <p className="text-muted-foreground text-sm">{dest.scholarshipCount} {t("home.destinations.scholarships")}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
