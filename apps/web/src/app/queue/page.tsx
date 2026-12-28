"use client";

import { useState } from "react";
import { useAppState } from "@/components/AppProvider";
import { evaluateServiceRating, getWashStageProgress } from "@namaste/shared";

export default function QueuePage() {
  const { queue, awardWalletCoins } = useAppState();
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [ratingResult, setRatingResult] = useState<string | null>(null);
  const [googlePrompt, setGooglePrompt] = useState<boolean>(false);

  const active = queue.filter((q) => q.stage !== "completed" && q.stage !== "cancelled");
  const completed = queue.filter((q) => q.stage === "completed");

  function handleRate(stars: number) {
    setSelectedRating(stars);
    const res = evaluateServiceRating(stars);
    awardWalletCoins(res.bonusCoins);
    setRatingResult(res.customerMessageMr);
    setGooglePrompt(res.routeToGoogleReview);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">लाईव्ह क्यू व वेट-टाईम बोर्ड</h1>
          <p className="text-sm text-slate-600">
            कामगारांची अंतर्गत नावे न दाखवता फक्त तुमच्या गाडीची स्वच्छ प्रगती व अंदाजे वेळ.
          </p>
        </div>
        <div className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">
          सक्रिय रांग: <span className="text-[#F26522]">{active.length} वाहने</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {active.map((q) => {
          const prog = getWashStageProgress(q.stage);
          return (
            <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-extrabold text-[#E85D04]">
                  टोकन #{q.tokenNumber}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {q.vehicleCategory === "car" ? "🚗 कार" : "🏍️ बाईक"} • {q.source === "walk_in" ? "Walk-in" : "Pre-booked"}
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-slate-900">{q.vehicleLabel}</h2>
              <p className="mb-4 text-xs text-slate-600">{q.serviceNameMr}</p>

              <div className="mb-1 flex justify-between text-xs font-bold">
                <span className="text-slate-700">{prog.labelMr}</span>
                <span className="text-[#E85D04]">{prog.percent}% पूर्ण</span>
              </div>
              <div className="mb-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#F26522] to-emerald-500 transition-all"
                  style={{ width: `${prog.percent}%` }}
                />
              </div>
              <div className="text-xs font-semibold text-slate-500">अंदाजे प्रतीक्षा वेळ: ~{q.etaMins} मिनिटे</div>
            </div>
          );
        })}
      </div>

      {/* Service Rating & Smart Review Funnel */}
      <section className="rounded-2xl border border-orange-200 bg-white p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">★ वॉश पूर्ण झाल्यावर सर्व्हिस रेटिंग व रिव्ह्यू</h2>
            <p className="text-xs text-slate-600">
              ४–५ स्टार दिल्यास Google Review लिंक + १० Coins बोनस; १–३ स्टार दिल्यास थेट मालकाकडे खाजगी अलर्ट!
            </p>
          </div>
          {completed.length > 0 && (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
              {completed.length} वॉश पूर्ण
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => handleRate(star)}
              className={`rounded-xl border px-4 py-2 text-sm font-extrabold transition ${
                selectedRating === star
                  ? "border-[#F26522] bg-[#F26522] text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#F26522]"
              }`}
            >
              {"★".repeat(star)} ({star})
            </button>
          ))}
        </div>

        {ratingResult && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-900">
            <p>{ratingResult}</p>
            {googlePrompt && (
              <a
                href={process.env.NEXT_PUBLIC_GOOGLE_REVIEW_URL || "https://google.com"}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-extrabold text-white"
              >
                Google वर रिव्ह्यू लिहा ↗
              </a>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
