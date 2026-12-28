"use client";

import React, { createContext, useContext, useState } from "react";
import {
  DEMO_LIVE_QUEUE,
  getNextWashStage,
  type QueueItem,
  type UserRole,
  type VehicleCategory,
  type VehicleSubType,
} from "@namaste/shared";

interface AppState {
  role: UserRole;
  userName: string;
  phone: string;
  walletCoins: number;
  completedWashes: number;
  myVehicle: { category: VehicleCategory; type: VehicleSubType; model: string };
  queue: QueueItem[];
  setRole: (role: UserRole) => void;
  setMyVehicle: (v: { category: VehicleCategory; type: VehicleSubType; model: string }) => void;
  addBookingToQueue: (item: Omit<QueueItem, "id" | "tokenNumber">) => QueueItem;
  advanceQueueStage: (bookingId: number) => void;
  awardWalletCoins: (delta: number) => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>("customer");
  const [walletCoins, setWalletCoins] = useState<number>(60);
  const [completedWashes, setCompletedWashes] = useState<number>(3);
  const [myVehicle, setMyVehicle] = useState<{
    category: VehicleCategory;
    type: VehicleSubType;
    model: string;
  }>({
    category: "car",
    type: "suv",
    model: "Hyundai Creta",
  });
  const [queue, setQueue] = useState<QueueItem[]>(DEMO_LIVE_QUEUE);

  function addBookingToQueue(item: Omit<QueueItem, "id" | "tokenNumber">): QueueItem {
    const nextToken = queue.reduce((m, q) => Math.max(m, q.tokenNumber), 10) + 1;
    const created: QueueItem = {
      ...item,
      id: Date.now(),
      tokenNumber: nextToken,
    };
    setQueue((prev) => [...prev, created]);
    return created;
  }

  function advanceQueueStage(bookingId: number) {
    setQueue((prev) =>
      prev.map((q) => {
        if (q.id !== bookingId) return q;
        const next = getNextWashStage(q.stage);
        if (!next) return q;
        if (next === "completed") {
          setCompletedWashes((w) => w + 1);
        }
        return {
          ...q,
          stage: next,
          etaMins: next === "completed" ? 0 : Math.max(3, q.etaMins - 4),
        };
      })
    );
  }

  function awardWalletCoins(delta: number) {
    setWalletCoins((c) => Math.max(0, c + delta));
  }

  return (
    <AppContext.Provider
      value={{
        role,
        userName: role === "owner" ? "मालक (Owner)" : role === "manager" ? "स्टेशन मॅनेजर" : role === "bay_staff" ? "राहुल (Bay Staff)" : "अमित देशमुख",
        phone: "9834603708",
        walletCoins,
        completedWashes,
        myVehicle,
        queue,
        setRole,
        setMyVehicle,
        addBookingToQueue,
        advanceQueueStage,
        awardWalletCoins,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppState must be used inside AppProvider");
  return ctx;
}
