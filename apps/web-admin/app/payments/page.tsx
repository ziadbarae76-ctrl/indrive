/**
 * Payments Admin Page
 * Lists all payments, allows refund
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
  fetchPayments,
  formatDate,
  formatCurrency,
  getStatusColor,
  getStatusLabel,
  type Payment,
} from "@/lib/api";
import Link from "next/link";

export const dynamic = "force-dynamic";

const providerLabels: Record<string, string> = {
  cash: "نقدا",
  tinkoff: "Tinkoff",
  yoomoney: "YooMoney",
  sber: "سبربنك",
};

export default async function PaymentsPage() {
  let payments: Payment[] = [];
  try {
    payments = await fetchPayments();
  } catch {
    payments = [];
  }

  // Stats
  const completed = payments.filter((p) => p.status === "completed");
  const pending = payments.filter((p) => p.status === "pending");
  const failed = payments.filter((p) => p.status === "failed");
  const refunded = payments.filter((p) => p.status === "refunded");

  const totalAmount = completed.reduce((sum, p) => sum + p.amount, 0);
  const refundedAmount = refunded.reduce((sum, p) => sum + p.amount, 0);

  // Group by provider
  const byProvider: Record<string, number> = {};
  completed.forEach((p) => {
    byProvider[p.provider] = (byProvider[p.provider] || 0) + p.amount;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">المدفوعات</h1>
        <Badge variant="outline">{payments.length} مدفوعات</Badge>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-600">
              مدفوع
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(totalAmount)}</p>
            <p className="text-xs text-muted-foreground">
              {completed.length} مدفوعات
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-600">
              في انتظار الدفع
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{pending.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600">
              الأخطاء
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{failed.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-600">
              الإرجاعات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatCurrency(refundedAmount)}</p>
            <p className="text-xs text-muted-foreground">
              {refunded.length} إرجاعات
            </p>
          </CardContent>
        </Card>
      </div>

      {/* By Provider */}
      <div className="grid gap-4 md:grid-cols-4">
        {Object.entries(byProvider).map(([provider, amount]) => (
          <Card key={provider}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                {providerLabels[provider] || provider}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold">{formatCurrency(amount)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>سجل المدفوعات</CardTitle>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              لا مدفوعات.
              <br />
              <span className="text-xs">
                تأكد أن ADMIN_JWT مضبوط و Payment API متاح.
              </span>
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>رحلة</TableHead>
                  <TableHead>المبلغ</TableHead>
                  <TableHead>الطريقة</TableHead>
                  <TableHead>المزود</TableHead>
                  <TableHead>الحالة</TableHead>
                  <TableHead>التاريخ</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs">
                      {p.id.slice(0, 8)}...
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {p.ride_id.slice(0, 8)}...
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(p.amount, p.currency)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {p.method === "cash" ? "نقدا" : "البطاقة"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {providerLabels[p.provider] || p.provider}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(p.status)}>
                        {getStatusLabel(p.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(p.created_at)}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/payments/${p.id}`}
                        className="text-primary hover:underline text-sm"
                      >
                        التفاصيل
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
