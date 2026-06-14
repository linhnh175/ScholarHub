import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Clock, User, Eye } from "lucide-react";
import Navbar from "@/components/navbar";
import { useGetBlogPost, getGetBlogPostQueryKey } from "@workspace/api-client-react";
import { useTranslation } from "react-i18next";

function formatDate(str: string | null | undefined) {
  if (!str) return "";
  return new Date(str).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function renderMarkdown(content: string): string {
  return content
    .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold font-serif mt-8 mb-3">$1</h1>')
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-semibold font-serif mt-6 mb-2">$1</h2>')
    .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '</p><p class="mb-4">')
    .replace(/^(?!<[h])(.+)$/gm, (m) => m.startsWith('<') ? m : `<p class="mb-4">${m}</p>`);
}

export default function BlogPost() {
  const { slug } = useParams();
  const { t } = useTranslation();

  const { data: post, isLoading } = useGetBlogPost(slug ?? "", {
    query: { enabled: !!slug, queryKey: getGetBlogPostQueryKey(slug ?? "") }
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10 max-w-3xl">
        <Link href="/blog">
          <Button variant="ghost" size="sm" className="mb-6 -ml-2">
            <ArrowLeft className="h-4 w-4 mr-1" /> {t("blog.back")}
          </Button>
        </Link>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : post ? (
          <motion.article initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <Badge variant="secondary">{post.category}</Badge>
                {post.readTime && (
                  <span className="text-sm text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {t("blog.minRead", { min: post.readTime })}
                  </span>
                )}
                {post.viewCount != null && (
                  <span className="text-sm text-muted-foreground flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" /> {post.viewCount} views
                  </span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold font-serif leading-tight mb-4">{post.title}</h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>{post.authorName}</span>
                <span>·</span>
                <span>{formatDate(String(post.createdAt))}</span>
              </div>
            </div>

            {post.excerpt && (
              <p className="text-lg text-muted-foreground border-l-4 border-primary pl-4 mb-8 italic">
                {post.excerpt}
              </p>
            )}

            <div
              className="prose prose-slate max-w-none dark:prose-invert text-foreground leading-relaxed"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content ?? "") }}
            />

            {Array.isArray(post.tags) && post.tags.length > 0 && (
              <div className="mt-8 pt-6 border-t border-border">
                <p className="text-sm text-muted-foreground mb-2">Tags:</p>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag: string) => (
                    <span key={tag} className="text-sm bg-muted text-muted-foreground px-3 py-1 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.article>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            <p>{t("common.notFound")}</p>
            <Link href="/blog"><Button className="mt-4">{t("blog.back")}</Button></Link>
          </div>
        )}
      </main>
    </div>
  );
}
