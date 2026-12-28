"use client";

import { useState } from "react";
import {
  buildWhatsAppInquiryUrl,
  DEMO_ACCESSORIES,
  STATION_CONFIG,
  type VehicleSubType,
} from "@namaste/shared";
import { useAppState } from "@/components/AppProvider";

const GARAGE_OPTIONS: Array<{ type: VehicleSubType; label: string }> = [
  { type: "suv", label: "Hyundai Creta (SUV)" },
  { type: "hatchback", label: "Maruti Swift (Hatchback)" },
  { type: "sedan", label: "Honda City (Sedan)" },
  { type: "sports_bike", label: "RE Classic 350 (Bike)" },
];

export default function ShopPage() {
  const { myVehicle, setMyVehicle } = useAppState();
  const [onlyCompatible, setOnlyCompatible] = useState(true);
  const [reservedSlug, setReservedSlug] = useState<string | null>(null);

  const items = onlyCompatible
    ? DEMO_ACCESSORIES.filter((a) => a.compatibleVehicleTypes.includes(myVehicle.type))
    : DEMO_ACCESSORIES;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">कार व बाईक अ‍ॅक्सेसरीज शॉप</h1>
          <p className="text-sm text-slate-600">
            My Garage नुसार सुसंगत वस्तू निवडा — ऑनलाईन रिझर्व्ह करा किंवा थेट WhatsApp वर चौकशी करा.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-slate-600">🚘 My Garage वाहन:</span>
          {GARAGE_OPTIONS.map((opt) => (
            <button
              key={opt.type}
              onClick={() =>
                setMyVehicle({
                  category: opt.type.includes("bike") ? "bike" : "car",
                  type: opt.type,
                  model: opt.label,
                })
              }
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                myVehicle.type === opt.type
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
          <input
            type="checkbox"
            checked={onlyCompatible}
            onChange={(e) => setOnlyCompatible(e.target.checked)}
            className="h-4 w-4 accent-[#F26522]"
          />
          फक्त माझ्या वाहनास सुसंगत दाखवा
        </label>
      </div>

      {reservedSlug && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm font-bold text-emerald-900">
          ✓ अ‍ॅक्सेसरी स्टेशनवर रिझर्व्ह केली आहे! वॉशिंगवेळी काउंटरवर मिळेल.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-extrabold text-[#E85D04]">
                  {item.categoryTag}
                </span>
                <span className="text-[11px] font-bold text-emerald-700">+{item.coinsCashback} Coins</span>
              </div>
              <h2 className="text-base font-extrabold text-slate-900">{item.nameMr}</h2>
              <p className="mt-1 text-xs text-slate-500">{item.nameEn}</p>
              <div className="mt-3 text-xl font-extrabold text-slate-900">₹{item.price}</div>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={() => setReservedSlug(item.slug)}
                className="rounded-xl bg-slate-900 py-2 text-xs font-extrabold text-white hover:bg-[#F26522]"
              >
                वॉशसोबत रिझर्व्ह करा
              </button>
              <a
                href={buildWhatsAppInquiryUrl(STATION_CONFIG.whatsappNumber, item.nameMr, myVehicle.model)}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl bg-[#25D366] py-2 text-center text-xs font-extrabold text-emerald-950"
              >
                💬 WhatsApp चौकशी
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
