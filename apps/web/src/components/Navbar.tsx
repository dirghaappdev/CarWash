"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppState } from "./AppProvider";
import { STATION_CONFIG } from "@namaste/shared";

const LINKS = [
  { href: "/", label: "मुख्यपृष्ठ" },
  { href: "/queue", label: "लाईव्ह क्यू" },
  { href: "/book", label: "३-स्टेप बुकिंग" },
  { href: "/shop", label: "अ‍ॅक्सेसरीज शॉप" },
  { href: "/memberships", label: "मेंबरशिप" },
  { href: "/wallet", label: "वॉलेट Coins" },
  { href: "/dashboard", label: "डॅशबोर्ड" },
];

export function Navbar() {
  const pathname = usePathname();
  const { walletCoins, role } = useAppState();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-slate-900 text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F26522] text-lg font-extrabold text-white">
            न
          </div>
          <div>
            <div className="text-base font-extrabold leading-tight">{STATION_CONFIG.nameMr}</div>
            <div className="text-[11px] font-semibold text-orange-300">{STATION_CONFIG.instagramHandle}</div>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">
          {LINKS.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-3 py-1.5 transition ${
                  active ? "bg-[#F26522] text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/wallet"
            className="rounded-full border border-orange-400/50 bg-orange-500/20 px-3 py-1 text-xs font-bold text-orange-200"
          >
            🪙 {walletCoins} Coins
          </Link>
          <Link
            href="/login"
            className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20"
          >
            🔐 {role === "owner" ? "Owner" : role === "manager" ? "Manager" : role === "bay_staff" ? "Bay Staff" : "PIN लॉगिन"}
          </Link>
        </div>
      </div>
    </header>
  );
}
