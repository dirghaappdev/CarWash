"use client";

import { useAppState } from "@/components/AppProvider";
import Link from "next/link";

export default function WalletPage() {
  const { walletCoins, completedWashes } = useAppState();
  const progressPct = Math.min(100, Math.round((walletCoins / 200) * 100));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-3xl bg-slate-900 p-7 text-white">
        <div className="text-xs font-extrabold text-orange-300">🪙 नमस्ते डिजिटल वॉलेट (१ Coin = ₹१)</div>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-4xl font-extrabold">{walletCoins} Coins</div>
            <div className="mt-1 text-sm text-slate-300">
              तुमच्याकडे <strong>₹{walletCoins}</strong> मूल्याचे Coins आहेत • पूर्ण झालेले वॉश: {completedWashes}
            </div>
          </div>
          <Link
            href="/book"
            className="rounded-xl bg-[#F26522] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#E85D04]"
          >
            वॉशवर Coins वापरा →
          </Link>
        </div>

        <div className="mt-6 rounded-2xl border border-white/15 bg-white/5 p-4">
          <div className="mb-2 flex justify-between text-xs font-bold">
            <span>१० वॉश = २०० Coins = १ कार वॉश मोफत!</span>
            <span className="text-emerald-300">{walletCoins} / २०० Coins</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F26522] to-emerald-400"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-extrabold text-slate-900">💰 Coins कसे कमवाल?</h2>
          <ul className="mt-3 space-y-2 text-xs font-semibold text-slate-700">
            <li>✓ ₹२०० प्री-बुकिंगवर +२० Coins (प्रभावी दर ₹१८०)</li>
            <li>✓ दुपारी १२–३ ऑफ-पीक स्लॉटवर 2X Coins (+४० Coins)</li>
            <li>✓ अ‍ॅक्सेसरीज अ‍ॅड-ऑनवर १५% Coins कॅशबॅक</li>
            <li>✓ सर्व्हिस रेटिंग (★) दिल्यावर +१० बोनस Coins</li>
            <li>✓ मित्राला रेफर केल्यावर दोघांनाही +५० Coins</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-extrabold text-slate-900">🤝 Refer &amp; Earn कोड</h2>
          <p className="mt-2 text-xs text-slate-600">
            तुमचा कोड मित्राला शेअर करा; मित्राच्या पहिल्या वॉशवर दोघांनाही ५० Coins मिळतील.
          </p>
          <div className="mt-4 rounded-xl border border-dashed border-[#F26522] bg-orange-50 p-3 text-center text-lg font-extrabold tracking-widest text-[#E85D04]">
            NAMASTE-AMIT50
          </div>
        </div>
      </div>
    </div>
  );
}
