import { ScrollView, StyleSheet, Text, View } from "react-native";
import { DEMO_MEMBERSHIP_PLANS } from "@namaste/shared";
import { useMobileState } from "../../src/MobileState";

export default function WalletScreen() {
  const { walletCoins } = useMobileState();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.walletCard}>
        <Text style={styles.lbl}>🪙 नमस्ते वॉलेट (१ Coin = ₹१)</Text>
        <Text style={styles.bal}>{walletCoins} Coins (₹{walletCoins})</Text>
        <Text style={styles.sub}>१० वॉश = २०० Coins = १ कार वॉश मोफत!</Text>
      </View>

      <Text style={styles.heading}>⭐ स्वतंत्र मेंबरशिप प्लॅन्स (Outer / Inner / Underbody)</Text>
      {DEMO_MEMBERSHIP_PLANS.map((p) => (
        <View key={p.id} style={styles.planCard}>
          <Text style={styles.planTitle}>{p.nameMr}</Text>
          <Text style={styles.planPrice}>₹{p.price} • {p.washesIncluded} वॉश • {p.discountBadgeMr}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  content: { padding: 16, gap: 12 },
  walletCard: { backgroundColor: "#0F172A", padding: 20, borderRadius: 16 },
  lbl: { color: "#FDBA74", fontWeight: "800", fontSize: 12 },
  bal: { color: "#FFFFFF", fontSize: 28, fontWeight: "800", marginVertical: 4 },
  sub: { color: "#6EE7B7", fontSize: 12, fontWeight: "700" },
  heading: { fontSize: 16, fontWeight: "800", color: "#0F172A", marginTop: 6 },
  planCard: { backgroundColor: "#FFFFFF", padding: 14, borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0" },
  planTitle: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
  planPrice: { fontSize: 12, color: "#475569", marginTop: 4, fontWeight: "600" },
});
