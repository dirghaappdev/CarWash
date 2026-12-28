import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  calculatePrebookWalletSummary,
  DEMO_SERVICES,
  type VehicleCategory,
} from "@namaste/shared";
import { useMobileState } from "../../src/MobileState";

export default function BookScreen() {
  const { walletCoins, garageModel, garageType, addBooking, addCoins } = useMobileState();
  const [category, setCategory] = useState<VehicleCategory>("car");
  const [serviceId, setServiceId] = useState(1);
  const [redeem, setRedeem] = useState(false);
  const [bookedToken, setBookedToken] = useState<number | null>(null);

  const list = DEMO_SERVICES.filter((s) => s.category === category);
  const selected = list.find((s) => s.id === serviceId) ?? list[0];
  const summary = calculatePrebookWalletSummary({
    basePrice: selected.basePrice,
    prebookCoins: selected.prebookCoins,
    currentWalletBalance: walletCoins,
    requestedRedeemCoins: redeem ? walletCoins : 0,
  });

  function confirmBooking() {
    const created = addBooking({
      vehicleCategory: category,
      vehicleType: garageType,
      vehicleLabel: garageModel,
      serviceNameMr: selected.nameMr,
      stage: "queued",
      etaMins: selected.durationMins,
      source: "mobile",
      customerFirstName: "अ‍ॅप युझर",
    });
    addCoins(summary.coinsEarned - summary.coinsRedeemed);
    setBookedToken(created.tokenNumber);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>३-स्टेप बुकिंग (Mobile App Parity)</Text>
      <View style={styles.row}>
        {(["car", "bike"] as VehicleCategory[]).map((cat) => (
          <Pressable
            key={cat}
            onPress={() => {
              setCategory(cat);
              setServiceId(cat === "car" ? 1 : 4);
            }}
            style={[styles.pill, category === cat && styles.pillActive]}
          >
            <Text style={[styles.pillTxt, category === cat && styles.pillTxtActive]}>
              {cat === "car" ? "🚗 कार" : "🏍️ बाईक"}
            </Text>
          </Pressable>
        ))}
      </View>

      {list.map((srv) => (
        <Pressable
          key={srv.id}
          onPress={() => setServiceId(srv.id)}
          style={[styles.card, selected.id === srv.id && styles.cardActive]}
        >
          <Text style={styles.srvTitle}>{srv.nameMr}</Text>
          <Text style={styles.srvSub}>{srv.descriptionMr}</Text>
          <Text style={styles.price}>₹{srv.basePrice} • +{srv.prebookCoins} Coins (प्रभावी ₹{srv.basePrice - srv.prebookCoins})</Text>
        </Pressable>
      ))}

      <Pressable onPress={() => setRedeem(!redeem)} style={styles.redeemBox}>
        <Text style={styles.redeemTxt}>
          {redeem ? "☑" : "☐"} वॉलेटमधील {walletCoins} Coins वापरा (₹{summary.redeemableCoins} सूट)
        </Text>
      </Pressable>

      <Pressable onPress={confirmBooking} style={styles.cta}>
        <Text style={styles.ctaTxt}>✓ ₹{summary.payableAmount} ने कन्फर्म करा (+{summary.coinsEarned} Coins)</Text>
      </Pressable>

      {bookedToken && (
        <View style={styles.success}>
          <Text style={styles.successTxt}>🎉 बुकिंग कन्फर्म! टोकन #{bookedToken}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  content: { padding: 16, gap: 12 },
  heading: { fontSize: 18, fontWeight: "800", color: "#0F172A" },
  row: { flexDirection: "row", gap: 10 },
  pill: { flex: 1, padding: 12, borderRadius: 12, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0", alignItems: "center" },
  pillActive: { backgroundColor: "#FFF3ED", borderColor: "#F26522" },
  pillTxt: { fontWeight: "800", color: "#334155" },
  pillTxtActive: { color: "#E85D04" },
  card: { backgroundColor: "#FFFFFF", padding: 14, borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0" },
  cardActive: { borderColor: "#F26522", backgroundColor: "#FFF3ED" },
  srvTitle: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
  srvSub: { fontSize: 12, color: "#475569", marginVertical: 4 },
  price: { fontSize: 13, fontWeight: "800", color: "#E85D04" },
  redeemBox: { backgroundColor: "#0F172A", padding: 14, borderRadius: 12 },
  redeemTxt: { color: "#FDBA74", fontWeight: "700", fontSize: 13 },
  cta: { backgroundColor: "#F26522", padding: 15, borderRadius: 12, alignItems: "center" },
  ctaTxt: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  success: { backgroundColor: "#D1FAE5", padding: 14, borderRadius: 12, alignItems: "center" },
  successTxt: { color: "#065F46", fontWeight: "800" },
});
