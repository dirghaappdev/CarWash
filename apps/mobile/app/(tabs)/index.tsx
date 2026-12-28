import { ScrollView, StyleSheet, Text, View } from "react-native";
import { getWashStageProgress, STATION_CONFIG } from "@namaste/shared";
import { useMobileState } from "../../src/MobileState";

export default function HomeQueueScreen() {
  const { queue, walletCoins, garageModel } = useMobileState();
  const active = queue.filter((q) => q.stage !== "completed" && q.stage !== "cancelled");

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <Text style={styles.handle}>{STATION_CONFIG.instagramHandle}</Text>
        <Text style={styles.title}>{STATION_CONFIG.nameMr}</Text>
        <Text style={styles.sub}>🪙 वॉलेट: {walletCoins} Coins (₹{walletCoins}) • 🚘 {garageModel}</Text>
      </View>

      <Text style={styles.sectionTitle}>लाईव्ह क्यू व वेट-टाईम बोर्ड ({active.length} वाहने)</Text>
      {active.map((q) => {
        const prog = getWashStageProgress(q.stage);
        return (
          <View key={q.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.token}>टोकन #{q.tokenNumber} • {q.vehicleLabel}</Text>
              <Text style={styles.pct}>{prog.percent}%</Text>
            </View>
            <Text style={styles.service}>{q.serviceNameMr}</Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${prog.percent}%` }]} />
            </View>
            <Text style={styles.meta}>{prog.labelMr} • अंदाजे {q.etaMins} मिनिटे</Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  content: { padding: 16, gap: 12 },
  heroCard: { backgroundColor: "#0F172A", borderRadius: 16, padding: 18 },
  handle: { color: "#FDBA74", fontSize: 12, fontWeight: "700" },
  title: { color: "#FFFFFF", fontSize: 22, fontWeight: "800", marginTop: 4 },
  sub: { color: "#CBD5E1", fontSize: 13, marginTop: 6 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#1E293B", marginTop: 4 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: "#E2E8F0" },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  token: { fontWeight: "800", fontSize: 14, color: "#0F172A" },
  pct: { fontWeight: "800", fontSize: 13, color: "#E85D04" },
  service: { fontSize: 12, color: "#475569", marginVertical: 4 },
  track: { height: 8, backgroundColor: "#E2E8F0", borderRadius: 99, overflow: "hidden", marginVertical: 6 },
  fill: { height: "100%", backgroundColor: "#F26522" },
  meta: { fontSize: 12, color: "#64748B", fontWeight: "600" },
});
