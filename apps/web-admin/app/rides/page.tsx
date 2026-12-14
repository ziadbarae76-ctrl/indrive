/**
 * Ride monitoring — list rides, filter by status
 */
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchRides } from "@/lib/api";

const statusLabel: Record<string, string> = {
  requested: "في انتظار العروض",
  bidding: "العروض",
  matched: "تم إيجاد السائق",
  in_progress: "في الطريق",
  completed: "مكتملة",
  cancelled: "Отمенена",
};

export default async function RidesPage() {
  let rides: Awaited<ReturnType<typeof fetchRides>> = [];
  try {
    rides = await fetchRides();
  } catch {
    rides = [];
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">الرحلات</h1>

      <Card>
        <CardHeader>
          <CardTitle>قائمة الرحلات</CardTitle>
          <p className="text-sm text-muted-foreground">
            بيانات من Ride API (إلى 100 سجلا). في الإنتاج أضف ترقيما وفلترة حسب الحالة.</p>
          <p className="text-muted-foreground py-8 text-center">
              لا رحلات أو الخدمة غير متوفرة.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-2">ID</th>
                    <th className="text-left py-3 px-2">الحالة</th>
                    <th className="text-left py-3 px-2">من</th>
                    <th className="text-left py-3 px-2">إلى</th>
                    <th className="text-left py-3 px-2">السعر</th>
                    <th className="text-left py-3 px-2">تم الإنشاء</th>
                  </tr>
                </thead>
                <tbody>
                  {rides.map((r) => (
                    <tr key={r.id} className="border-b border-border/50">
                      <td className="py-3 px-2 font-mono text-xs">{r.id.slice(0, 8)}</td>
                      <td className="py-3 px-2">
                        <Badge
                          variant={
                            r.status === "completed"
                              ? "success"
                              : r.status === "cancelled"
                                ? "error"
                                : "default"
                          }
                        >
                          {statusLabel[r.status] ?? r.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-2">
                        {r.from.address ?? `${r.from.lat.toFixed(2)}, ${r.from.lng.toFixed(2)}`}
                      </td>
                      <td className="py-3 px-2">
                        {r.to.address ?? `${r.to.lat.toFixed(2)}, ${r.to.lng.toFixed(2)}`}
                      </td>
                      <td className="py-3 px-2">
                        {r.price != null ? `${r.price} ₽` : "—"}
                      </td>
                      <td className="py-3 px-2 text-muted-foreground">
                        {new Date(r.created_at).toLocaleString("ru")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
