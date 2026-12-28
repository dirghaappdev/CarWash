import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { buildWhatsAppInquiryUrl, DEMO_ACCESSORIES, STATION_CONFIG } from "@namaste/shared";
import { useMobileState } from "../../src/MobileState";

export default function ShopScreen() {
  const { garageType, garageModel } = useMobileState();
  const items = DEMO_ACCESSORIES.filter((a) => a.compatibleVehicleTypes.includes(garageType));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>🚘 My Garage ({garageModel}) अ‍ॅक्सेसरीज</Text>
      {items.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.title}>{item.nameMr}</Text>
          <Text style={styles.price}>₹{item.price} • +{item.coinsCashback} Coins</Text>
          <Pressable
            onPress={() =>
              Linking.openURL(buildWhatsAppInquiryUrl(STATION_CONFIG.whatsappNumber, item.nameMr, garageModel))
            }
            style={styles.waBtn}
          >
            <Text style={styles.waTxt}>💬 WhatsApp वर चौकशी करा</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  content: { padding: 16, gap: 12 },
  heading: { fontSize: 17, fontWeight: "800", color: "#0F172A" },
  card: { backgroundColor: "#FFFFFF", padding: 14, borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0", gap: 6 },
  title: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
  price: { fontSize: 14, fontWeight: "800", color: "#E85D04" },
  waBtn: { backgroundColor: "#25D366", padding: 10, borderRadius: 10, alignItems: "center", marginTop: 4 },
  waTxt: { color: "#052E16", fontWeight: "800", fontSize: 12 },
});
