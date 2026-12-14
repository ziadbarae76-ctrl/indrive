/**
 * Payment Detail Page
 * View payment details, process refund
 */
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  fetchPayment,
  formatDate,
  formatCurrency,
  getStatusColor,
  getStatusLabel,
} from "@/lib/api";
import { RefundActions } from "./actions";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

const providerLabels: Record<string, string> = {
  cash: "نقدا",
  tinkoff: "Tinkoff",
  yoomoney: "YooMoney",
  sber: "سبربنك",
};

export default async function PaymentDetailPage({ params }: PageProps) {
  const { id } = await params;
  const payment = await fetchPayment(id);

  if (!payment) {
    notFound();
  }

  const canRefund =
    payment.status === "completed" && payment.provider !== "cash";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/payments"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← رجوع للقائمة
          </Link>
          <h1 className="text-2xl font-bold mt-2">دفعة</h1>
        </div>
        <Badge className={getStatusColor(payment.status)}>
          {getStatusLabel(payment.status)}
        </Badge>
      </div>

      {/* Payment Info */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>المعلومات الأساسية</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">ID الدفعة</p>
              <p className="font-mono text-sm">{payment.id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ID رحلة</p>
              <p className="font-mono text-sm">{payment.ride_id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">ID مستخدم</p>
              <p className="font-mono text-sm">{payment.user_id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">المبلغ</p>
              <p className="text-2xl font-bold">
                {formatCurrency(payment.amount, payment.currency)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>تفاصيل الدفع</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">طريقة الدفع</p>
              <p className="font-medium">
                {payment.method === "cash" ? "نقدا" : "البطاقة"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">المزود</p>
              <p className="font-medium">
                {providerLabels[payment.provider] || payment.provider}
              </p>
            </div>
            {payment.external_id && (
              <div>
                <p className="text-sm text-muted-foreground">
                  ID في نظام الدفع
                </p>
                <p className="font-mono text-xs">{payment.external_id}</p>
              </div>
            )}
            {payment.description && (
              <div>
                <p className="text-sm text-muted-foreground">الوصف</p>
                <p>{payment.description}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Dates */}
      <Card>
        <CardHeader>
          <CardTitle>التواريخ</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-sm text-muted-foreground">تم الإنشاء</p>
            <p>{formatDate(payment.created_at)}</p>
          </div>
          {payment.paid_at && (
            <div>
              <p className="text-sm text-muted-foreground">مدفوع</p>
              <p>{formatDate(payment.paid_at)}</p>
            </div>
          )}
          {payment.refunded_at && (
            <div>
              <p className="text-sm text-muted-foreground">تم الإرجاع</p>
              <p>{formatDate(payment.refunded_at)}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Error Info */}
      {payment.fail_reason && (
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-600">خطأ</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-600">{payment.fail_reason}</p>
          </CardContent>
        </Card>
      )}

      {/* Refund Actions */}
      {canRefund && (
        <Card>
          <CardHeader>
            <CardTitle>إرجاع المبالغ</CardTitle>
          </CardHeader>
          <CardContent>
            <RefundActions paymentId={payment.id} amount={payment.amount} />
          </CardContent>
        </Card>
      )}

      {/* Confirm URL */}
      {payment.confirm_url && payment.status === "pending" && (
        <Card>
          <CardHeader>
            <CardTitle>رابط الدفع</CardTitle>
          </CardHeader>
          <CardContent>
            <a
              href={payment.confirm_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline break-all"
            >
              {payment.confirm_url}
            </a>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
