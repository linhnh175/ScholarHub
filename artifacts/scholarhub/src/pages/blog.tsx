import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, User } from "lucide-react";
import Navbar from "@/components/navbar";
import { useListBlogPosts } from "@workspace/api-client-react";
import { useTranslation } from "react-i18next";

const CATEGORIES = ["All", "Scholarships", "Application Tips", "Country Guides", "Study Abroad"];

function formatDate(str: string | null | undefined) {
  if (!str) return "";
  return new Date(str).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default function Blog() {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useListBlogPosts(
    { page, limit: 9, category: activeCategory },
    { query: { queryKey: ["blog", page, activeCategory] } }
  );

  const posts = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="mb-8">
            <h1 className="text-3xl font-bold font-serif mb-2">{t("blog.title")}</h1>
            <p className="text-muted-foreground">{t("blog.subtitle")}</p>
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap gap-2 mb-8">
            {CATEGORIES.map((cat) => {
              const val = cat === "All" ? undefined : cat;
              return (
                <Button
                  key={cat}
                  variant={activeCategory === val ? "default" : "outline"}
                  size="sm"
                  onClick={() => { setActiveCategory(val); setPage(1); }}
                >
                  {cat === "All" ? t("blog.all") : cat}
                </Button>
              );
            })}
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64" />)}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <p>{t("blog.noArticles")}</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Link href={`/blog/${post.slug}`}>
                    <Card className="h-full hover:shadow-md hover:border-primary/30 transition-all cursor-pointer group">
                      <CardContent className="p-6 flex flex-col gap-3 h-full">
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary" className="text-xs">{post.category}</Badge>
                          {post.readTime && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" /> {t("blog.minRead", { min: post.readTime })}
                            </span>
                          )}
                        </div>
                        <h2 className="font-semibold text-base leading-snug group-hover:text-primary transition-colors line-clamp-2">
                          {post.title}
                        </h2>
                        <p className="text-sm text-muted-foreground line-clamp-3 flex-1">{post.excerpt}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t border-border">
                          <User className="h-3 w-3" />
                          <span>{post.authorName}</span>
                          <span>·</span>
                          <span>{formatDate(String(post.createdAt))}</span>
                        </div>
                        {Array.isArray(post.tags) && post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {post.tags.slice(0, 3).map((tag: string) => (
                              <span key={tag} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                {t("blog.previous")}
              </Button>
              <span className="text-sm text-muted-foreground">{t("blog.page", { page, total: totalPages })}</span>
              <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                {t("blog.next")}
              </Button>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
