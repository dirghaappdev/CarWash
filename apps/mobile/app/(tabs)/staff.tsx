import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  canViewOwnerAnalytics,
  DEMO_OWNER_ANALYTICS,
  getNextWashStage,
  getWashStageProgress,
  type UserRole,
} from "@namaste/shared";
import { useMobileState } from "../../src/MobileState";

export default function StaffOwnerScreen() {
  const { role, setRole, queue, advanceStage } = useMobileState();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>🔐 रोल स्विच (६-अंकी PIN RBAC डेमो)</Text>
      <View style={styles.row}>
        {(["customer", "bay_staff", "manager", "owner"] as UserRole[]).map((r) => (
          <Pressable key={r} onPress={() => setRole(r)} style={[styles.pill, role === r && styles.pillActive]}>
            <Text style={[styles.pillTxt, role === r && styles.pillTxtActive]}>{r}</Text>
          </Pressable>
        ))}
      </View>

      {role !== "customer" && (
        <View style={styles.section}>
          <Text style={styles.subHead}>५-टप्पे वॉश पाइपलाइन अपडेट</Text>
          {queue.map((q) => {
            const prog = getWashStageProgress(q.stage);
            const next = getNextWashStage(q.stage);
            return (
              <View key={q.id} style={styles.card}>
                <Text style={styles.title}>टोकन #{q.tokenNumber} • {q.vehicleLabel} ({prog.labelMr})</Text>
                {next && (
                  <Pressable onPress={() => advanceStage(q.id)} style={styles.btn}>
                    <Text style={styles.btnTxt}>पुढचा टप्पा: {getWashStageProgress(next).labelMr} →</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      )}

      {canViewOwnerAnalytics(role) && (
        <View style={styles.analyticsCard}>
          <Text style={styles.anTitle}>👑 Owner Analytics</Text>
          <Text style={styles.anLine}>एकूण वॉश: {DEMO_OWNER_ANALYTICS.totalWashes} (🚗 {DEMO_OWNER_ANALYTICS.carWashes} • 🏍️ {DEMO_OWNER_ANALYTICS.bikeWashes})</Text>
          <Text style={styles.anLine}>रिपीट ग्राहक दर: {DEMO_OWNER_ANALYTICS.repeatRatePct}%</Text>
          <Text style={styles.anLine}>जारी Coins: {DEMO_OWNER_ANALYTICS.coinsIssued}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  content: { padding: 16, gap: 12 },
  heading: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0" },
  pillActive: { backgroundColor: "#F26522", borderColor: "#F26522" },
  pillTxt: { fontSize: 12, fontWeight: "800", color: "#334155" },
  pillTxtActive: { color: "#FFFFFF" },
  section: { gap: 8 },
  subHead: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
  card: { backgroundColor: "#FFFFFF", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: "#E2E8F0", gap: 8 },
  title: { fontSize: 13, fontWeight: "800", color: "#0F172A" },
  btn: { backgroundColor: "#0F172A", padding: 9, borderRadius: 8, alignItems: "center" },
  btnTxt: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  analyticsCard: { backgroundColor: "#0F172A", padding: 16, borderRadius: 14, gap: 4 },
  anTitle: { color: "#FDBA74", fontWeight: "800", fontSize: 15, marginBottom: 4 },
  anLine: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
});
