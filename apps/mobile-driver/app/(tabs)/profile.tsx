/**
 * Driver profile — verification stub (doc upload later)
 */
import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Alert } from "react-native";
import { Button, Input, Card, Badge } from "@ridehail/ui";
import { useAuth } from "../../context/AuthContext";
import { createDriverProfile, getProfile } from "../../lib/api";
import { useEffect } from "react";

type ProfileData = {
  profile?: { user_id: string; display_name?: string; phone?: string };
  driver_profile?: { user_id: string; verified: boolean; license_number?: string };
};

export default function ProfileScreen() {
  const { token } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [licenseNumber, setLicenseNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const loadProfile = async () => {
    if (!token) return;
    try {
      const data = (await getProfile(token)) as ProfileData;
      setProfile(data);
      if (data?.driver_profile?.license_number) {
        setLicenseNumber(data.driver_profile.license_number);
      }
    } catch {
      setProfile(null);
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [token]);

  const handleCreateDriverProfile = async () => {
    if (!token || !licenseNumber.trim()) {
      Alert.alert("خطأ", "أدخل رقم الرخصة");
      return;
    }
    setLoading(true);
    try {
      await createDriverProfile(token, licenseNumber.trim());
      Alert.alert("تم", "تم إنشاء ملف السائق. التوثيق — مؤقت (رفع الوثائق في النسخة القادمة).");
      loadProfile();
    } catch (e) {
      Alert.alert("خطأ", e instanceof Error ? e.message : "فشل إنشاء الملف");
    } finally {
      setLoading(false);
    }
  };

  if (loadingProfile) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>جاري التحميل...</Text>
      </View>
    );
  }

  const hasDriverProfile = !!profile?.driver_profile;
  const verified = profile?.driver_profile?.verified ?? false;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>ملف السائق</Text>
        {hasDriverProfile ? (
          <>
            <View style={styles.row}>
              <Text style={styles.label}>الحالة</Text>
              <Badge
                label={verified ? "موثّق" : "قيد الفحص"}
                variant={verified ? "success" : "warning"}
              />
            </View>
            {profile?.driver_profile?.license_number ? (
              <Text style={styles.text}>الرخصة: {profile.driver_profile.license_number}</Text>
            ) : null}
            <Text style={styles.hint}>رفع الوثائق (الرخصة، الصور) — في النسخة القادمة.</Text>
          </>
        ) : (
          <>
            <Input
              label="رقم رخصة السياقة"
              placeholder="السلسلة والرقم"
              value={licenseNumber}
              onChangeText={setLicenseNumber}
            />
            <Button
              title={loading ? "جاري الإنشاء..." : "إنشاء ملف السائق"}
              onPress={handleCreateDriverProfile}
              variant="primary"
              disabled={loading}
            />
            <Text style={styles.hint}>بعد إنشاء الملف سيتاح التوثيق (رفع الوثائق).</Text>
          </>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0fdf4" },
  content: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  muted: { color: "#64748b" },
  card: { marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "600", marginBottom: 12, color: "#0f172a" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  label: { fontSize: 14, color: "#64748b" },
  text: { fontSize: 14, color: "#0f172a", marginBottom: 8 },
  hint: { fontSize: 12, color: "#64748b", marginTop: 8 },
});
