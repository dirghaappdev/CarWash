import React, { createContext, useContext, useState } from "react";
import {
  DEMO_LIVE_QUEUE,
  getNextWashStage,
  type QueueItem,
  type UserRole,
  type VehicleSubType,
} from "@namaste/shared";

interface MobileStateValue {
  role: UserRole;
  walletCoins: number;
  garageType: VehicleSubType;
  garageModel: string;
  queue: QueueItem[];
  setRole: (role: UserRole) => void;
  setGarage: (type: VehicleSubType, model: string) => void;
  addBooking: (item: Omit<QueueItem, "id" | "tokenNumber">) => QueueItem;
  advanceStage: (id: number) => void;
  addCoins: (delta: number) => void;
}

const MobileContext = createContext<MobileStateValue | null>(null);

export function MobileProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>("customer");
  const [walletCoins, setWalletCoins] = useState(60);
  const [garageType, setGarageType] = useState<VehicleSubType>("suv");
  const [garageModel, setGarageModel] = useState("Hyundai Creta");
  const [queue, setQueue] = useState<QueueItem[]>(DEMO_LIVE_QUEUE);

  function addBooking(item: Omit<QueueItem, "id" | "tokenNumber">): QueueItem {
    const nextToken = queue.reduce((m, q) => Math.max(m, q.tokenNumber), 10) + 1;
    const created: QueueItem = { ...item, id: Date.now(), tokenNumber: nextToken };
    setQueue((prev) => [...prev, created]);
    return created;
  }

  function advanceStage(id: number) {
    setQueue((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;
        const next = getNextWashStage(q.stage);
        return next ? { ...q, stage: next, etaMins: next === "completed" ? 0 : Math.max(3, q.etaMins - 4) } : q;
      })
    );
  }

  return (
    <MobileContext.Provider
      value={{
        role,
        walletCoins,
        garageType,
        garageModel,
        queue,
        setRole,
        setGarage: (type, model) => {
          setGarageType(type);
          setGarageModel(model);
        },
        addBooking,
        advanceStage,
        addCoins: (d) => setWalletCoins((c) => Math.max(0, c + d)),
      }}
    >
      {children}
    </MobileContext.Provider>
  );
}

export function useMobileState() {
  const ctx = useContext(MobileContext);
  if (!ctx) throw new Error("useMobileState must be used inside MobileProvider");
  return ctx;
}
