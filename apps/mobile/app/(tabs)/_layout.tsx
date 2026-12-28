import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#F26522",
        tabBarInactiveTintColor: "#64748B",
        headerStyle: { backgroundColor: "#0F172A" },
        headerTintColor: "#FFFFFF",
      }}
    >
      <Tabs.Screen name="index" options={{ title: "लाईव्ह क्यू" }} />
      <Tabs.Screen name="book" options={{ title: "३-स्टेप बुकिंग" }} />
      <Tabs.Screen name="shop" options={{ title: "शॉप" }} />
      <Tabs.Screen name="wallet" options={{ title: "वॉलेट" }} />
      <Tabs.Screen name="staff" options={{ title: "स्टाफ / Owner" }} />
    </Tabs>
  );
}
