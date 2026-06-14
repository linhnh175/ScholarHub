import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, BookOpen, FileText, Mail, Clock, GraduationCap, Bookmark } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import Navbar from "@/components/navbar";
import { useTranslation } from "react-i18next";
import {
  useGetAdminStats,
  useListSubmissions,
  useReviewSubmission,
  useListAdminUsers,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const COLORS = ["#1a56db", "#059669", "#d97706", "#7c3aed", "#dc2626"];

export default function Admin() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: submissions, refetch: refetchSubmissions } = useListSubmissions(
    { status: "pending" },
    { query: { queryKey: ["submissions", "pending"] } }
  );
  const { data: users } = useListAdminUsers({ page: 1, limit: 10 });

  const reviewSubmission = useReviewSubmission({
    mutation: {
      onSuccess: () => {
        refetchSubmissions();
        toast({ title: "Submission updated" });
      },
    },
  });

  const submissionList = Array.isArray(submissions) ? submissions : [];
  const userList = users?.data ?? [];

  const fundingTypeData = stats?.scholarshipsByFundingType?.map((d: any) => ({ name: d.label ?? "Unknown", value: d.count })) ?? [];
  const degreeLevelData = stats?.scholarshipsByDegreeLevel?.map((d: any) => ({ name: d.label ?? "Unknown", value: d.count })) ?? [];
  const appStatusData = stats?.applicationsByStatus?.map((d: any) => ({ name: d.label ?? "Unknown", value: d.count })) ?? [];

  const statCards = [
    { key: "totalUsers", value: stats?.totalUsers ?? 0, icon: Users },
    { key: "scholarships", value: stats?.totalScholarships ?? 0, icon: GraduationCap },
    { key: "applications", value: stats?.totalApplications ?? 0, icon: FileText },
    { key: "blogPosts", value: stats?.totalBlogPosts ?? 0, icon: BookOpen },
    { key: "pendingReviews", value: stats?.pendingSubmissions ?? 0, icon: Clock },
    { key: "newsletterSubs", value: stats?.newsletterSubscribers ?? 0, icon: Mail },
    { key: "saved", value: stats?.savedScholarships ?? 0, icon: Bookmark },
    { key: "totalItems", value: (stats?.totalScholarships ?? 0) + (stats?.totalBlogPosts ?? 0), icon: GraduationCap },
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="mb-8">
            <h1 className="text-3xl font-bold font-serif mb-1">{t("admin.title")}</h1>
            <p className="text-muted-foreground">{t("admin.subtitle")}</p>
          </div>

          {/* Stat cards */}
          {statsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {statCards.map(({ key, value, icon: Icon }) => (
                <Card key={key}>
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{value}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{t(`admin.${key}`)}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Charts */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader><CardTitle className="text-sm">{t("admin.fundingType")}</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={fundingTypeData} cx="50%" cy="50%" outerRadius={70} dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                      {fundingTypeData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">{t("admin.byDegree")}</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={degreeLevelData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#1a56db" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">{t("admin.byStatus")}</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={appStatusData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#059669" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Pending submissions */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">{t("admin.pendingSubmissions")} ({submissionList.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {submissionList.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">{t("admin.noPending")}</p>
              ) : (
                <div className="space-y-3">
                  {submissionList.map((sub) => (
                    <div key={sub.id} className="flex items-start gap-3 p-3 border border-border rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{sub.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{sub.organization} · {sub.submitterName || "Anonymous"}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-1">{sub.description}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-green-600 border-green-200 hover:bg-green-50 h-7 text-xs"
                          onClick={() => reviewSubmission.mutate({ params: { id: sub.id }, data: { status: "approved" } })}
                        >
                          {t("admin.approve")}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-200 hover:bg-red-50 h-7 text-xs"
                          onClick={() => reviewSubmission.mutate({ params: { id: sub.id }, data: { status: "rejected" } })}
                        >
                          {t("admin.reject")}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent users */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("admin.recentUsers")}</CardTitle>
            </CardHeader>
            <CardContent>
              {userList.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">{t("admin.noUsers")}</p>
              ) : (
                <div className="divide-y divide-border">
                  {userList.map((user) => (
                    <div key={user.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="text-sm font-medium">
                          {user.firstName ? `${user.firstName} ${user.lastName ?? ""}`.trim() : user.userId}
                        </p>
                        <p className="text-xs text-muted-foreground">{user.email ?? user.userId}</p>
                      </div>
                      <Badge variant="secondary" className="text-xs capitalize">{user.role ?? "student"}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
