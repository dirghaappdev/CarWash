"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  calculatePrebookWalletSummary,
  DEMO_ACCESSORIES,
  DEMO_SERVICES,
  type VehicleCategory,
  type VehicleSubType,
} from "@namaste/shared";
import { useAppState } from "@/components/AppProvider";

export default function BookPage() {
  const router = useRouter();
  const { walletCoins, addBookingToQueue, awardWalletCoins } = useAppState();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [category, setCategory] = useState<VehicleCategory>("car");
  const [vehicleType, setVehicleType] = useState<VehicleSubType>("suv");
  const [vehicleModel, setVehicleModel] = useState("Hyundai Creta");
  const [serviceId, setServiceId] = useState<number>(1);
  const [slot, setSlot] = useState("आज • सायं. ५:००");
  const [isOffPeak, setIsOffPeak] = useState(false);
  const [bundleAddon, setBundleAddon] = useState(false);
  const [redeemCoins, setRedeemCoins] = useState(false);
  const [confirmedToken, setConfirmedToken] = useState<number | null>(null);

  const filteredServices = DEMO_SERVICES.filter((s) => s.category === category);
  const selectedService =
    filteredServices.find((s) => s.id === serviceId) ?? filteredServices[0];

  const addonPrice = bundleAddon ? DEMO_ACCESSORIES[0].price : 0;
  const totalBase = selectedService.basePrice + addonPrice;
  const summary = calculatePrebookWalletSummary({
    basePrice: totalBase,
    prebookCoins: selectedService.prebookCoins + (bundleAddon ? 15 : 0),
    currentWalletBalance: walletCoins,
    requestedRedeemCoins: redeemCoins ? walletCoins : 0,
    isOffPeak2x: isOffPeak,
  });

  function handleConfirm() {
    const created = addBookingToQueue({
      vehicleCategory: category,
      vehicleType,
      vehicleLabel: vehicleModel || (category === "car" ? "Car" : "Bike"),
      serviceNameMr: selectedService.nameMr,
      stage: "queued",
      etaMins: selectedService.durationMins,
      source: "web",
      customerFirstName: "तुम्ही",
    });
    awardWalletCoins(summary.coinsEarned - summary.coinsRedeemed);
    setConfirmedToken(created.tokenNumber);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">३-स्टेप अपॉइंटमेंट बुकिंग</h1>
        <p className="text-sm text-slate-600">
          प्री-बुकिंगवर त्वरित Coins मिळवा आणि १० वॉश पूर्ण झाल्यावर १ वॉश मोफत मिळवा!
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { n: 1, t: "१. वाहन व सेवा" },
          { n: 2, t: "२. स्लॉट व कॉम्बो" },
          { n: 3, t: "३. Coins व कन्फर्म" },
        ].map((item) => (
          <button
            key={item.n}
            onClick={() => setStep(item.n as 1 | 2 | 3)}
            className={`rounded-xl px-4 py-3 text-xs font-extrabold md:text-sm ${
              step === item.n
                ? "bg-[#F26522] text-white"
                : step > item.n
                ? "bg-emerald-100 text-emerald-800"
                : "bg-white text-slate-600 border border-slate-200"
            }`}
          >
            {item.t}
          </button>
        ))}
      </div>

      {confirmedToken ? (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-8 text-center">
          <div className="mb-2 text-4xl">🎉</div>
          <h2 className="text-2xl font-extrabold text-emerald-900">बुकिंग कन्फर्म! टोकन #{confirmedToken}</h2>
          <p className="mt-2 text-sm font-semibold text-emerald-800">
            तुमच्या वॉलेटमध्ये +{summary.coinsEarned} Coins जमा झाले (नवीन बॅलन्स: {summary.newWalletBalance} Coins).
          </p>
          <button
            onClick={() => router.push("/queue")}
            className="mt-5 rounded-xl bg-slate-900 px-6 py-3 text-sm font-extrabold text-white"
          >
            लाईव्ह क्यूवर प्रगती पहा →
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setCategory("car");
                    setVehicleType("suv");
                    setVehicleModel("Hyundai Creta");
                    setServiceId(1);
                  }}
                  className={`flex-1 rounded-xl border p-3 text-sm font-extrabold ${
                    category === "car" ? "border-[#F26522] bg-orange-50 text-[#E85D04]" : "border-slate-200"
                  }`}
                >
                  🚗 कार वॉश
                </button>
                <button
                  onClick={() => {
                    setCategory("bike");
                    setVehicleType("sports_bike");
                    setVehicleModel("RE Classic 350");
                    setServiceId(4);
                  }}
                  className={`flex-1 rounded-xl border p-3 text-sm font-extrabold ${
                    category === "bike" ? "border-[#F26522] bg-orange-50 text-[#E85D04]" : "border-slate-200"
                  }`}
                >
                  🏍️ बाईक वॉश
                </button>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">गाडीचे मॉडेल (My Garage)</label>
                <input
                  value={vehicleModel}
                  onChange={(e) => setVehicleModel(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                />
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {filteredServices.map((srv) => (
                  <button
                    key={srv.id}
                    onClick={() => setServiceId(srv.id)}
                    className={`rounded-xl border p-4 text-left transition ${
                      selectedService.id === srv.id
                        ? "border-[#F26522] bg-orange-50"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">{srv.nameMr}</span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                        +{srv.prebookCoins} Coins
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{srv.descriptionMr}</p>
                    <div className="mt-2 text-sm font-extrabold text-[#E85D04]">
                      ₹{srv.basePrice} <span className="text-xs font-semibold text-slate-500">(प्रभावी ₹{srv.basePrice - srv.prebookCoins})</span>
                    </div>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setStep(2)}
                className="w-full rounded-xl bg-slate-900 py-3 text-sm font-extrabold text-white"
              >
                पुढील पायरी: स्लॉट निवडा →
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid gap-2 md:grid-cols-2">
                {[
                  { label: "आज • दुपारी १:३० (ऑफ-पीक 2X Coins!)", offPeak: true },
                  { label: "आज • सायं. ५:०० (पीक अवर)", offPeak: false },
                  { label: "उद्या • सकाळी १०:३०", offPeak: false },
                  { label: "उद्या • दुपारी २:०० (ऑफ-पीक 2X Coins!)", offPeak: true },
                ].map((s) => (
                  <button
                    key={s.label}
                    onClick={() => {
                      setSlot(s.label);
                      setIsOffPeak(s.offPeak);
                    }}
                    className={`rounded-xl border p-3 text-left text-sm font-bold ${
                      slot === s.label ? "border-[#F26522] bg-orange-50 text-[#E85D04]" : "border-slate-200"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Smart Bundle Upsell */}
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-orange-200 bg-orange-50/70 p-4">
                <div>
                  <div className="text-sm font-extrabold text-slate-900">
                    🎁 स्मार्ट बंडल अपसेल: {DEMO_ACCESSORIES[0].nameMr} (+₹{DEMO_ACCESSORIES[0].price})
                  </div>
                  <div className="text-xs text-slate-600">वॉशसोबत जोडल्यास अतिरिक्त +१५ बोनस Coins!</div>
                </div>
                <input
                  type="checkbox"
                  checked={bundleAddon}
                  onChange={(e) => setBundleAddon(e.target.checked)}
                  className="h-5 w-5 accent-[#F26522]"
                />
              </label>

              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold">
                  ← मागील
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="flex-1 rounded-xl bg-slate-900 py-3 text-sm font-extrabold text-white"
                >
                  पुढील: वॉलेट Coins व कन्फर्म →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-xl bg-slate-900 p-5 text-white space-y-2">
                <div className="flex justify-between text-sm">
                  <span>सेवा: {selectedService.nameMr} ({vehicleModel})</span>
                  <strong>₹{totalBase}</strong>
                </div>
                <div className="flex justify-between text-xs text-slate-300">
                  <span>स्लॉट: {slot}</span>
                  <span>{isOffPeak ? "⚡ 2X ऑफ-पीक Coins लागू" : "नियमित स्लॉट"}</span>
                </div>
                <label className="mt-2 flex items-center justify-between rounded-lg bg-white/10 p-3 text-xs font-bold">
                  <span>🪙 वॉलेटमधील {walletCoins} Coins वापरा (₹{summary.redeemableCoins} सूट)</span>
                  <input
                    type="checkbox"
                    checked={redeemCoins}
                    onChange={(e) => setRedeemCoins(e.target.checked)}
                    className="h-4 w-4 accent-[#F26522]"
                  />
                </label>
                <div className="border-t border-white/15 pt-2 flex justify-between text-base font-extrabold">
                  <span>देय रक्कम</span>
                  <span className="text-emerald-400">₹{summary.payableAmount}</span>
                </div>
                <div className="text-xs font-bold text-orange-300">
                  ✓ या बुकिंगवर +{summary.coinsEarned} Coins मिळतील (प्रभावी खर्च: ₹{summary.effectiveCostAfterReward} •{" "}
                  {summary.washesForFreeWash} वेळा वॉश = १ मोफत वॉश!)
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold">
                  ← मागील
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex-1 rounded-xl bg-[#F26522] py-3 text-sm font-extrabold text-white hover:bg-[#E85D04]"
                >
                  ✓ बुकिंग कन्फर्म करा
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
