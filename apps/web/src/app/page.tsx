"use client";

import Link from "next/link";
import { useAppState } from "@/components/AppProvider";
import { DEMO_ACCESSORIES, DEMO_MEMBERSHIP_PLANS, getWashStageProgress } from "@namaste/shared";

export default function HomePage() {
  const { queue, walletCoins, myVehicle } = useAppState();
  const activeCount = queue.filter((q) => q.stage !== "completed" && q.stage !== "cancelled").length;
  const estWait = activeCount * 7;

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-8 text-white md:p-10">
        <div className="grid gap-8 md:grid-cols-12 md:items-center">
          <div className="space-y-4 md:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/50 bg-orange-500/20 px-3 py-1 text-xs font-bold text-orange-200">
              ● स्टेशन सुरू • @namaste.auto.station
            </span>
            <h1 className="text-3xl font-extrabold leading-tight md:text-4xl">
              लांबलचक रांगा विसरा — <span className="text-[#F26522]">३० सेकंदांत</span> स्मार्ट कार व बाईक वॉश बुक करा!
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 md:text-base">
              ₹२०० च्या वॉशवर प्री-बुकिंग करा व <strong>२० Coins (₹२०)</strong> वॉलेटमध्ये मिळवा — प्रभावी दर फक्त{" "}
              <strong className="text-emerald-400">₹१८०!</strong> १० वेळा वॉश (२०० Coins) = १ कार वॉश पूर्णपणे मोफत.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/book"
                className="rounded-xl bg-[#F26522] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#E85D04]"
              >
                📅 ३-स्टेप वॉश बुक करा
              </Link>
              <Link
                href="/queue"
                className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20"
              >
                ⚡ लाईव्ह क्यू पहा ({activeCount} वाहने)
              </Link>
            </div>
          </div>

          {/* Live Queue Snapshot Card */}
          <div className="rounded-2xl border border-white/15 bg-slate-800/80 p-5 md:col-span-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-orange-300">लाईव्ह स्टेशन बोर्ड</span>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                ~{estWait} मिनिटे प्रतीक्षा
              </span>
            </div>
            <div className="space-y-2.5">
              {queue.slice(0, 3).map((q) => {
                const prog = getWashStageProgress(q.stage);
                return (
                  <div key={q.id} className="rounded-xl border border-white/10 bg-slate-900/70 p-3">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-bold">
                        टोकन #{q.tokenNumber} • {q.vehicleCategory === "car" ? "🚗" : "🏍️"} {q.vehicleLabel}
                      </span>
                      <span className="font-bold text-orange-300">{prog.percent}%</span>
                    </div>
                    <div className="mb-1.5 h-1.5 overflow-hidden rounded-full bg-slate-700">
                      <div className="h-full rounded-full bg-[#F26522]" style={{ width: `${prog.percent}%` }} />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>{prog.labelMr}</span>
                      <span>अंदाजे {q.etaMins} मि.</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Feature Strip: Wallet Coins + My Garage + Memberships */}
      <section className="grid gap-4 md:grid-cols-3">
        <Link href="/wallet" className="rounded-2xl border border-orange-200 bg-white p-5 transition hover:border-[#F26522]">
          <div className="mb-2 text-xs font-extrabold text-[#E85D04]">🪙 नमस्ते डिजिटल वॉलेट (१ Coin = ₹१)</div>
          <div className="text-2xl font-extrabold text-slate-900">{walletCoins} Coins उपलब्ध</div>
          <p className="mt-1 text-xs text-slate-600">
            प्री-बुकिंगवर +२० Coins कॅशबॅक व १० वॉश पूर्ण झाल्यावर १ वॉश मोफत!
          </p>
        </Link>

        <Link href="/shop" className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#F26522]">
          <div className="mb-2 text-xs font-extrabold text-slate-600">🚘 My Garage &amp; अ‍ॅक्सेसरीज शॉप</div>
          <div className="text-lg font-extrabold text-slate-900">{myVehicle.model} साठी सुसंगत वस्तू</div>
          <p className="mt-1 text-xs text-slate-600">
            {DEMO_ACCESSORIES.length}+ उत्पादने — वॉशिंगसोबत रिझर्व्ह करा किंवा WhatsApp वर विचारा.
          </p>
        </Link>

        <Link href="/memberships" className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#F26522]">
          <div className="mb-2 text-xs font-extrabold text-emerald-700">⭐ स्वतंत्र मेंबरशिप प्लॅन्स</div>
          <div className="text-lg font-extrabold text-slate-900">Outer / Inner / Underbody</div>
          <p className="mt-1 text-xs text-slate-600">
            {DEMO_MEMBERSHIP_PLANS.length} प्लॅन्स उपलब्ध — प्राधान्य स्लॉट व मासिक बचत.
          </p>
        </Link>
      </section>
    </div>
  );
}
