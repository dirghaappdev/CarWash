import { Stack } from "expo-router";
import { MobileProvider } from "../src/MobileState";

export default function RootLayout() {
  return (
    <MobileProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </MobileProvider>
  );
}
