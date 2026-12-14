/**
 * Verification Detail Page
 * View documents, approve/reject verification
 */
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  fetchVerification,
  formatDate,
  getStatusColor,
  getStatusLabel,
} from "@/lib/api";
import { VerificationActions } from "./actions";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function VerificationDetailPage({ params }: PageProps) {
  const { id } = await params;
  const verification = await fetchVerification(id);

  if (!verification) {
    notFound();
  }

  const docTypeLabels: Record<string, string> = {
    license: "رخصة السياقة",
    passport: "جواز السفر",
    vehicle_reg: "البطاقة الرمادية",
    insurance: "التأمين",
    photo: "صورة السائق",
    vehicle_photo: "صورة السيارة",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/verifications"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← رجوع للقائمة
          </Link>
          <h1 className="text-2xl font-bold mt-2">طلب توثيق</h1>
        </div>
        <Badge className={getStatusColor(verification.status)}>
          {getStatusLabel(verification.status)}
        </Badge>
      </div>

      {/* Info Card */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>معلومات السائق</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">ID مستخدم</p>
              <p className="font-mono text-sm">{verification.user_id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">رقم الرخصة</p>
              <p className="font-medium">
                {verification.license_number || "غير محدد"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">تاريخ الإرسال</p>
              <p>{formatDate(verification.submitted_at)}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>السيارة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">الموديل</p>
              <p className="font-medium">
                {verification.vehicle_model || "غير محددة"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">رقم اللوحة</p>
              <p className="font-medium">
                {verification.vehicle_plate || "غير محدد"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">سنة الصنع</p>
              <p>{verification.vehicle_year || "غير محدد"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Documents */}
      <Card>
        <CardHeader>
          <CardTitle>الوثائق المرفوعة</CardTitle>
        </CardHeader>
        <CardContent>
          {!verification.documents || verification.documents.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              لم تُرفع الوثائق
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {verification.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="border rounded-lg p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm">
                      {docTypeLabels[doc.doc_type] || doc.doc_type}
                    </p>
                    <Badge className={getStatusColor(doc.status)}>
                      {getStatusLabel(doc.status)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {doc.file_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {(doc.file_size / 1024).toFixed(1)} KB •{" "}
                    {formatDate(doc.uploaded_at)}
                  </p>
                  {doc.storage_url && (
                    <a
                      href={doc.storage_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary text-sm hover:underline"
                    >
                      فتح الوثيقة →
                    </a>
                  )}
                  {doc.reject_reason && (
                    <p className="text-xs text-red-600 mt-2">
                      سبب الرفض: {doc.reject_reason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      {verification.status === "pending" && (
        <Card>
          <CardHeader>
            <CardTitle>إجراءات</CardTitle>
          </CardHeader>
          <CardContent>
            <VerificationActions verificationId={verification.id} />
          </CardContent>
        </Card>
      )}

      {/* Review Info */}
      {verification.reviewed_at && (
        <Card>
          <CardHeader>
            <CardTitle>نتيجة الفحص</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <p className="text-sm text-muted-foreground">تاريخ الفحص</p>
              <p>{formatDate(verification.reviewed_at)}</p>
            </div>
            {verification.reviewed_by && (
              <div>
                <p className="text-sm text-muted-foreground">فحص</p>
                <p className="font-mono text-sm">{verification.reviewed_by}</p>
              </div>
            )}
            {verification.reject_reason && (
              <div>
                <p className="text-sm text-muted-foreground">سبب الرفض</p>
                <p className="text-red-600">{verification.reject_reason}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
