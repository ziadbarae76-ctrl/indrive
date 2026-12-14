/**
 * Tab layout — Available rides, My rides, Profile + logout
 */
import { Tabs, useRouter } from "expo-router";
import { TouchableOpacity, Text } from "react-native";
import { useAuth } from "../../context/AuthContext";

export default function TabsLayout() {
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace("/");
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerTitle: "Rydex سائق",
        headerRight: () => (
          <TouchableOpacity onPress={handleLogout} style={{ marginRight: 16 }}>
            <Text style={{ color: "#16a34a", fontSize: 14 }}>خروج</Text>
          </TouchableOpacity>
        ),
        tabBarLabelStyle: { fontSize: 12 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "الطلبات", tabBarLabel: "الطلبات" }} />
      <Tabs.Screen name="rides" options={{ title: "رحلاتي", tabBarLabel: "الرحلات" }} />
      <Tabs.Screen name="rating" options={{ title: "التصنيف", tabBarLabel: "⭐ التصنيف" }} />
      <Tabs.Screen name="verification" options={{ title: "التوثيق", tabBarLabel: "التوثيق" }} />
      <Tabs.Screen name="profile" options={{ title: "الملف", tabBarLabel: "الملف" }} />
    </Tabs>
  );
}
