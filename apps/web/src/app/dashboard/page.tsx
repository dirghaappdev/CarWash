"use client";

import { useState } from "react";
import {
  canIssueWalkInToken,
  canManageRoles,
  canUpdateWashStage,
  canViewOwnerAnalytics,
  DEMO_OWNER_ANALYTICS,
  getNextWashStage,
  getWashStageProgress,
  STATION_CONFIG,
  type UserRole,
} from "@namaste/shared";
import { useAppState } from "@/components/AppProvider";

export default function DashboardPage() {
  const { role, setRole, queue, advanceQueueStage, addBookingToQueue } = useAppState();
  const [pushMessage, setPushMessage] = useState("पावसाळा Underbody ऑफर • आज बुक करा व २X Coins मिळवा!");
  const [pushSent, setPushSent] = useState(false);

  const carPct = Math.round((DEMO_OWNER_ANALYTICS.carWashes / DEMO_OWNER_ANALYTICS.totalWashes) * 100);
  const bikePct = 100 - carPct;

  function handleWalkInToken() {
    addBookingToQueue({
      vehicleCategory: "car",
      vehicleType: "hatchback",
      vehicleLabel: "Walk-in Swift",
      serviceNameMr: "कार स्नो फोम आउटर वॉश",
      stage: "queued",
      etaMins: 20,
      source: "walk_in",
      customerFirstName: "वॉक-इन",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 p-5 text-white">
        <div>
          <div className="text-xs font-bold text-orange-300">सध्याचा अ‍ॅक्सेस रोल (RBAC)</div>
          <h1 className="text-xl font-extrabold">
            {role === "owner"
              ? "👑 Owner डॅशबोर्ड व Analytics"
              : role === "manager"
              ? "📋 Manager क्यू व टोकन नियंत्रण"
              : role === "bay_staff"
              ? "🚿 Bay Staff ५-टप्पे वर्कफ्लो"
              : "🚗 Customer डॅशबोर्ड"}
          </h1>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["customer", "bay_staff", "manager", "owner"] as UserRole[]).map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                role === r ? "bg-[#F26522] text-white" : "bg-white/10 text-slate-300"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* 5-Stage Pipeline Control (Bay Staff, Manager, Owner) */}
      {canUpdateWashStage(role) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">मल्टी-स्टाफ ५-टप्प्यांची वॉश सिस्टीम</h2>
              <p className="text-xs text-slate-600">
                डस्टिंग/व्हॅक्यूम → प्रेशर स्प्रे → फोम वॉश → ड्रायिंग बे → अंतिम तपासणी
              </p>
            </div>
            {canIssueWalkInToken(role) && (
              <button
                onClick={handleWalkInToken}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-extrabold text-white hover:bg-[#F26522]"
              >
                + नवीन वॉक-इन टोकन द्या
              </button>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {queue.map((q) => {
              const prog = getWashStageProgress(q.stage);
              const next = getNextWashStage(q.stage);
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <div className="flex justify-between text-xs font-extrabold">
                    <span>टोकन #{q.tokenNumber} • {q.vehicleLabel}</span>
                    <span className="text-[#E85D04]">{prog.percent}%</span>
                  </div>
                  <div className="text-xs font-bold text-slate-700">{prog.labelMr}</div>
                  {next ? (
                    <button
                      onClick={() => advanceQueueStage(q.id)}
                      className="w-full rounded-lg bg-[#F26522] py-2 text-xs font-extrabold text-white hover:bg-[#E85D04]"
                    >
                      पुढचा टप्पा: {getWashStageProgress(next).labelMr} →
                    </button>
                  ) : (
                    <div className="rounded-lg bg-emerald-100 py-1.5 text-center text-xs font-extrabold text-emerald-800">
                      ✓ वॉश पूर्ण झाले
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Owner Analytics (Strictly Owner-Only) */}
      {canViewOwnerAnalytics(role) ? (
        <section className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <small className="text-xs font-bold text-slate-500">मासिक वॉश</small>
              <div className="text-2xl font-extrabold">{DEMO_OWNER_ANALYTICS.totalWashes}</div>
              <div className="text-xs font-bold text-emerald-700">
                🚗 {DEMO_OWNER_ANALYTICS.carWashes} कार • 🏍️ {DEMO_OWNER_ANALYTICS.bikeWashes} बाईक
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <small className="text-xs font-bold text-slate-500">एकूण उत्पन्न</small>
              <div className="text-2xl font-extrabold">
                ₹{(DEMO_OWNER_ANALYTICS.washRevenue + DEMO_OWNER_ANALYTICS.accessoriesRevenue).toLocaleString("en-IN")}
              </div>
              <div className="text-xs font-bold text-slate-600">वॉश + अ‍ॅक्सेसरीज</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <small className="text-xs font-bold text-slate-500">ग्राहक रिपीटेशन</small>
              <div className="text-2xl font-extrabold">{DEMO_OWNER_ANALYTICS.repeatRatePct}%</div>
              <div className="text-xs font-bold text-slate-600">
                {DEMO_OWNER_ANALYTICS.repeatCustomers} रिपीट • {DEMO_OWNER_ANALYTICS.newCustomers} नवीन
              </div>
            </div>
            <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4">
              <small className="text-xs font-bold text-[#E85D04]">वॉलेट Coins</small>
              <div className="text-2xl font-extrabold text-slate-900">{DEMO_OWNER_ANALYTICS.coinsIssued}</div>
              <div className="text-xs font-bold text-[#E85D04]">
                {DEMO_OWNER_ANALYTICS.freeWashMilestoneCount} ग्राहक १०-वॉश मोफतवर!
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-extrabold text-slate-900">🚗🏍️ कार / बाईक सेग्रिगेशन व प्रकार</h3>
              <div className="flex h-7 overflow-hidden rounded-lg text-xs font-extrabold text-white">
                <div className="flex items-center justify-center bg-[#F26522]" style={{ width: `${carPct}%` }}>
                  कार {carPct}%
                </div>
                <div className="flex items-center justify-center bg-blue-600" style={{ width: `${bikePct}%` }}>
                  बाईक {bikePct}%
                </div>
              </div>
              <div className="space-y-1.5 text-xs">
                {DEMO_OWNER_ANALYTICS.vehicleTypes.map((vt) => (
                  <div key={vt.label} className="flex justify-between font-bold text-slate-700">
                    <span>{vt.label}</span>
                    <span>{vt.count} वाहने</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-extrabold text-slate-900">👷 कर्मचारी कार्यक्षमता व रेटिंग</h3>
              <div className="space-y-2 text-xs">
                {DEMO_OWNER_ANALYTICS.employees.map((e) => (
                  <div key={e.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                    <div>
                      <strong className="text-slate-900">{e.name}</strong>{" "}
                      <span className="text-slate-500">({e.primaryStageMr})</span>
                    </div>
                    <div className="font-bold text-slate-700">
                      {e.completedVehicles} वाहने • {e.avgMinutes} मि. •{" "}
                      <span className="text-emerald-700">★ {e.avgRating}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Push Offer Control + RBAC Owner Gate */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="font-extrabold text-slate-900">📣 सीझनल / पीक-अवर ऑफर पुश करा</h3>
              <input
                value={pushMessage}
                onChange={(e) => setPushMessage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold"
              />
              <button
                onClick={() => setPushSent(true)}
                className="rounded-xl bg-[#F26522] px-4 py-2 text-xs font-extrabold text-white"
              >
                ग्राहकांना पुश नोटिफिकेशन पाठवा
              </button>
              {pushSent && (
                <div className="text-xs font-bold text-emerald-700">✓ ऑफर सर्व ग्राहकांपर्यंत पाठवली!</div>
              )}
            </div>

            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 space-y-2">
              <div className="inline-block rounded-full bg-amber-700 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                Optional Paid Add-on — वेगळे शुल्क लागू
              </div>
              <h3 className="font-extrabold text-slate-900">EMS व वेतन व्यवस्थापन प्रणाली</h3>
              <p className="text-xs text-amber-900">
                स्थिती: {STATION_CONFIG.emsPaidAddonEnabled ? "सक्रिय" : "मुख्य पॅकेजमध्ये समाविष्ट नाही (Future-Ready Hook तयार)"} •
                रोल बदल अधिकार: {canManageRoles(role) ? "✓ फक्त Owner कडे" : "मर्यादित"}
              </p>
            </div>
          </div>
        </section>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm font-semibold text-slate-600">
          Owner Analytics पाहण्यासाठी व रोल्स बदलण्यासाठी <strong>Owner</strong> रोलने लॉगिन करा.
        </div>
      )}
    </div>
  );
}
