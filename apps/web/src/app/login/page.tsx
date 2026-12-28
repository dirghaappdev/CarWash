"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  isValidIndianPhone,
  isValidSixDigitPin,
  type UserRole,
} from "@namaste/shared";
import { useAppState } from "@/components/AppProvider";

const ROLE_CARDS: Array<{ role: UserRole; title: string; desc: string }> = [
  { role: "customer", title: "Customer", desc: "बुकिंग, लाईव्ह क्यू, वॉलेट Coins, अ‍ॅक्सेसरीज" },
  { role: "bay_staff", title: "Bay Staff", desc: "५-टप्पे वॉश स्टेटस अपडेट व फोटो अपलोड" },
  { role: "manager", title: "Manager", desc: "रांग नियंत्रण, वॉक-इन टोकन व स्टॉक" },
  { role: "owner", title: "Owner", desc: "संपूर्ण Analytics, ऑफर्स पुश व रोल नियंत्रण" },
];

export default function LoginPage() {
  const router = useRouter();
  const { role, setRole } = useAppState();
  const [phone, setPhone] = useState("9834603708");
  const [pin, setPin] = useState("123456");
  const [error, setError] = useState<string | null>(null);

  function handlePinLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidIndianPhone(phone)) {
      setError("कृपया वैध १०-अंकी मोबाईल नंबर टाका.");
      return;
    }
    if (!isValidSixDigitPin(pin)) {
      setError("कृपया अचूक ६-अंकी PIN टाका.");
      return;
    }
    setError(null);
    router.push("/dashboard");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="rounded-3xl bg-white p-7 border border-slate-200">
        <div className="mb-1 text-xs font-extrabold text-[#E85D04]">🔐 सोपे व सुरक्षित लॉगिन</div>
        <h1 className="text-2xl font-extrabold text-slate-900">मोबाईल नंबर + ६-अंकी PIN लॉगिन</h1>
        <p className="mt-1 text-xs text-slate-600">
          प्रत्येक वेळी OTP ची प्रतीक्षा नाही — कमी SMS खर्चात जलद प्रवेश.
        </p>

        <form onSubmit={handlePinLogin} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">मोबाईल नंबर</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="98XXXXXXXX"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">६-अंकी PIN</label>
            <input
              type="password"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••••"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold tracking-[0.5em]"
            />
          </div>
          {error && <div className="rounded-lg bg-red-50 p-2.5 text-xs font-bold text-red-700">{error}</div>}
          <button
            type="submit"
            className="w-full rounded-xl bg-[#F26522] py-3 text-sm font-extrabold text-white hover:bg-[#E85D04]"
          >
            PIN ने लॉगिन करा →
          </button>
        </form>
      </div>

      {/* Role Preview Switcher for MVP Demo */}
      <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white">
        <div className="mb-3 text-xs font-extrabold text-orange-300">
          डेमोसाठी रोल निवडा (प्रत्यक्षात रोल बदलण्याचे अधिकार फक्त Owner कडे)
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {ROLE_CARDS.map((r) => (
            <button
              key={r.role}
              onClick={() => setRole(r.role)}
              className={`rounded-xl border p-3 text-left transition ${
                role === r.role
                  ? "border-[#F26522] bg-[#F26522]/20"
                  : "border-white/15 bg-white/5 hover:bg-white/10"
              }`}
            >
              <div className="text-sm font-extrabold">{r.title}</div>
              <div className="text-[11px] text-slate-300">{r.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
