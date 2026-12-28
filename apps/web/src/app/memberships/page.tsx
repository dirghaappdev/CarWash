"use client";

import { useState } from "react";
import { DEMO_MEMBERSHIP_PLANS } from "@namaste/shared";

export default function MembershipsPage() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">मेंबरशिप प्लॅन्स (Membership Plans)</h1>
        <p className="text-sm text-slate-600">
          Outer, Inner आणि Underbody वॉशसाठी स्वतंत्र मासिक व त्रैमासिक मेंबरशिप पॅकेजेस (वॉलेट Coins पासून स्वतंत्र).
        </p>
      </div>

      {selectedSlug && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-bold text-emerald-900">
          ✓ मेंबरशिप विनंती नोंदवली! स्टेशन काउंटर किंवा UPI द्वारे त्वरित अ‍ॅक्टिव्हेट होईल.
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-3">
        {DEMO_MEMBERSHIP_PLANS.map((plan) => (
          <div key={plan.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                  {plan.category === "car" ? "🚗 कार प्लॅन" : "🏍️ बाईक प्लॅन"}
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                  {plan.discountBadgeMr}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">{plan.nameMr}</h2>
              <div className="mt-2 text-3xl font-extrabold text-[#F26522]">
                ₹{plan.price}
                <span className="text-xs font-semibold text-slate-500"> / {plan.durationDays} दिवस</span>
              </div>
              <ul className="mt-4 space-y-2 text-xs font-semibold text-slate-700">
                <li>✓ एकूण {plan.washesIncluded} संपूर्ण वॉश</li>
                <li>{plan.includesOuter ? "✓" : "—"} Outer Snow Foam Wash</li>
                <li>{plan.includesInner ? "✓" : "—"} Inner Vacuum &amp; Polish</li>
                <li>{plan.includesUnderbody ? "✓" : "—"} Underbody High-Pressure Jet</li>
              </ul>
            </div>
            <button
              onClick={() => setSelectedSlug(plan.slug)}
              className="mt-6 w-full rounded-xl bg-slate-900 py-3 text-sm font-extrabold text-white hover:bg-[#F26522]"
            >
              प्लॅन निवडा
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
