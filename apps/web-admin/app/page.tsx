/**
 * Dashboard — analytics basics (rides stats)
 */
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchRides } from "@/lib/api";

export default async function DashboardPage() {
  let rides: Awaited<ReturnType<typeof fetchRides>> = [];
  try {
    rides = await fetchRides();
  } catch {
    rides = [];
  }

  const completed = rides.filter((r) => r.status === "completed");
  const inProgress = rides.filter(
    (r) => r.status === "in_progress" || r.status === "matched"
  );
  const today = new Date().toISOString().slice(0, 10);
  const completedToday = completed.filter((r) =>
    r.updated_at.startsWith(today)
  );
  const totalRevenue = completed.reduce((sum, r) => sum + (r.price ?? 0), 0);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">نعملوحة القيادة</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              مجموع الرحلات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{rides.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              مكتمل اليوم
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{completedToday.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              قيد التنفيذ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{inProgress.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Выруسка (завершённые)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalRevenue.toFixed(0)} ₽</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>التحليلات</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            تُحمّل البيانات من Ride API. لتحليلات كاملة، اربط
            TimescaleDB والوحات Grafana.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
