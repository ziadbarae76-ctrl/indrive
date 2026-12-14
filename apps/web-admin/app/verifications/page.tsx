/**
 * Driver Verifications Admin Page
 * Lists pending verifications, allows approve/reject
 */
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  fetchVerifications,
  formatDate,
  getStatusColor,
  getStatusLabel,
  type DriverVerification,
} from "@/lib/api";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function VerificationsPage() {
  let verifications: DriverVerification[] = [];
  try {
    verifications = await fetchVerifications();
  } catch {
    verifications = [];
  }

  const pending = verifications.filter((v) => v.status === "pending");
  const approved = verifications.filter((v) => v.status === "approved");
  const rejected = verifications.filter((v) => v.status === "rejected");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">توثيق السائقين</h1>
        <Badge variant="outline">{verifications.length} طلبات</Badge>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-600">
              في انتظار الفحص
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{pending.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-600">
              موافق عليه
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{approved.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600">
              مرفوض
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{rejected.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>طلبات التوثيق</CardTitle>
        </CardHeader>
        <CardContent>
          {verifications.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              لا طلبات توثيق.
              <br />
              <span className="text-xs">
                تأكد أن ADMIN_JWT مضبوط و User API متاح.
              </span>
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>مستخدم</TableHead>
                  <TableHead>الرخصة</TableHead>
                  <TableHead>سيارة</TableHead>
                  <TableHead>الوثائق</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {verifications.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="font-mono text-xs">
                      {v.id.slice(0, 8)}...
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {v.user_id.slice(0, 8)}...
                    </TableCell>
                    <TableCell>{v.license_number || "—"}</TableCell>
                    <TableCell>
                      {v.vehicle_model ? (
                        <span>
                          {v.vehicle_model} {v.vehicle_plate}
                        </span>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {v.documents?.length ?? 0} وث.
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(v.status)}>
                        {getStatusLabel(v.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(v.submitted_at)}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/verifications/${v.id}`}
                        className="text-primary hover:underline text-sm"
                      >
                        فتح
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
