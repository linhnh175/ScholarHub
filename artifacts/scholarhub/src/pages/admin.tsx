import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, BookOpen, FileText, Mail, Clock, GraduationCap, Bookmark } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import Navbar from "@/components/navbar";
import {
  useGetAdminStats,
  useListSubmissions,
  useReviewSubmission,
  useListAdminUsers,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

const COLORS = ["#1a56db", "#059669", "#d97706", "#7c3aed", "#dc2626"];

function StatCard({ title, value, icon: Icon, color = "text-primary" }: {
  title: string; value: number | string; icon: React.ElementType; color?: string;
}) {
  return (
    <Card>
      <CardContent className="p-5 flex items-center gap-4">
        <div className={`h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0`}>
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{title}</div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Admin() {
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

  const fundingTypeData = stats?.scholarshipsByFundingType?.map((d: any) => ({
    name: d.label ?? "Unknown",
    value: d.count,
  })) ?? [];

  const degreeLevelData = stats?.scholarshipsByDegreeLevel?.map((d: any) => ({
    name: d.label ?? "Unknown",
    value: d.count,
  })) ?? [];

  const appStatusData = stats?.applicationsByStatus?.map((d: any) => ({
    name: d.label ?? "Unknown",
    value: d.count,
  })) ?? [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="mb-8">
            <h1 className="text-3xl font-bold font-serif mb-1">Admin Dashboard</h1>
            <p className="text-muted-foreground">Platform overview and management</p>
          </div>

          {/* Stat cards */}
          {statsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard title="Total Users" value={stats?.totalUsers ?? 0} icon={Users} />
              <StatCard title="Scholarships" value={stats?.totalScholarships ?? 0} icon={GraduationCap} />
              <StatCard title="Applications" value={stats?.totalApplications ?? 0} icon={FileText} />
              <StatCard title="Blog Posts" value={stats?.totalBlogPosts ?? 0} icon={BookOpen} />
              <StatCard title="Pending Reviews" value={stats?.pendingSubmissions ?? 0} icon={Clock} color="text-orange-500" />
              <StatCard title="Newsletter Subs" value={stats?.newsletterSubscribers ?? 0} icon={Mail} />
              <StatCard title="Saved" value={stats?.savedScholarships ?? 0} icon={Bookmark} />
              <StatCard title="Total Items" value={(stats?.totalScholarships ?? 0) + (stats?.totalBlogPosts ?? 0)} icon={GraduationCap} />
            </div>
          )}

          {/* Charts */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader><CardTitle className="text-sm">Scholarships by Funding Type</CardTitle></CardHeader>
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
              <CardHeader><CardTitle className="text-sm">By Degree Level</CardTitle></CardHeader>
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
              <CardHeader><CardTitle className="text-sm">Applications by Status</CardTitle></CardHeader>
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
              <CardTitle className="text-base">Pending Submissions ({submissionList.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {submissionList.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No pending submissions</p>
              ) : (
                <div className="space-y-3">
                  {submissionList.map((sub) => (
                    <div key={sub.id} className="flex items-start gap-3 p-3 border border-border rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{sub.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{sub.organization} · Submitted by {sub.submitterName || "Anonymous"}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-1">{sub.description}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-green-600 border-green-200 hover:bg-green-50 h-7 text-xs"
                          onClick={() => reviewSubmission.mutate({ params: { id: sub.id }, data: { status: "approved" } })}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-200 hover:bg-red-50 h-7 text-xs"
                          onClick={() => reviewSubmission.mutate({ params: { id: sub.id }, data: { status: "rejected" } })}
                        >
                          Reject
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
              <CardTitle className="text-base">Recent Users</CardTitle>
            </CardHeader>
            <CardContent>
              {userList.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No users yet</p>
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
