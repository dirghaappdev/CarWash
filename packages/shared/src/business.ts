import type { UserRole, WashStage } from "./types.ts";

export interface WalletBookingSummary {
  basePrice: number;
  redeemableCoins: number;
  coinsRedeemed: number;
  payableAmount: number;
  coinsEarned: number;
  effectiveCostAfterReward: number;
  washesForFreeWash: number;
  newWalletBalance: number;
}

/**
 * Calculates Namaste Wallet & Coins math (1 Coin = ₹1).
 * Example: ₹200 wash with 20 pre-book coins => effective ₹180; 10 washes = 200 coins = 1 free wash.
 */
export function calculatePrebookWalletSummary(params: {
  basePrice: number;
  prebookCoins: number;
  currentWalletBalance: number;
  requestedRedeemCoins?: number;
  isOffPeak2x?: boolean;
}): WalletBookingSummary {
  const basePrice = Math.max(0, Math.round(params.basePrice));
  const currentBalance = Math.max(0, Math.floor(params.currentWalletBalance));
  const requested = Math.max(0, Math.floor(params.requestedRedeemCoins ?? 0));
  const coinsRedeemed = Math.min(currentBalance, basePrice, requested);
  const payableAmount = Math.max(0, basePrice - coinsRedeemed);
  const multiplier = params.isOffPeak2x ? 2 : 1;
  const coinsEarned = Math.max(0, Math.floor(params.prebookCoins) * multiplier);
  const effectiveCostAfterReward = Math.max(0, payableAmount - coinsEarned);
  const washesForFreeWash =
    coinsEarned > 0 ? Math.ceil(basePrice / coinsEarned) : 0;

  return {
    basePrice,
    redeemableCoins: Math.min(currentBalance, basePrice),
    coinsRedeemed,
    payableAmount,
    coinsEarned,
    effectiveCostAfterReward,
    washesForFreeWash,
    newWalletBalance: currentBalance - coinsRedeemed + coinsEarned,
  };
}

export interface WashStageMeta {
  stage: WashStage;
  stepIndex: number;
  percent: number;
  labelMr: string;
  labelEn: string;
}

export const WASH_PIPELINE_STAGES: WashStageMeta[] = [
  { stage: "queued", stepIndex: 0, percent: 10, labelMr: "रांगेत प्रतीक्षा", labelEn: "Queued" },
  { stage: "dusting_vacuum", stepIndex: 1, percent: 25, labelMr: "डस्टिंग / व्हॅक्यूम", labelEn: "Dusting & Vacuum" },
  { stage: "pressure_spray", stepIndex: 2, percent: 45, labelMr: "प्रेशर स्प्रे", labelEn: "Pressure Spray" },
  { stage: "foam_wash", stepIndex: 3, percent: 65, labelMr: "फोम वॉश", labelEn: "Foam Wash" },
  { stage: "drying_bay", stepIndex: 4, percent: 85, labelMr: "ड्रायिंग बे", labelEn: "Drying Bay" },
  { stage: "final_inspection", stepIndex: 5, percent: 95, labelMr: "अंतिम तपासणी", labelEn: "Final Inspection" },
  { stage: "completed", stepIndex: 6, percent: 100, labelMr: "तयार (Completed)", labelEn: "Ready for Pickup" },
];

export function getWashStageProgress(stage: WashStage): WashStageMeta {
  return (
    WASH_PIPELINE_STAGES.find((s) => s.stage === stage) ?? {
      stage: "cancelled",
      stepIndex: 0,
      percent: 0,
      labelMr: "रद्द (Cancelled)",
      labelEn: "Cancelled",
    }
  );
}

export function getNextWashStage(stage: WashStage): WashStage | null {
  const idx = WASH_PIPELINE_STAGES.findIndex((s) => s.stage === stage);
  if (idx === -1 || idx >= WASH_PIPELINE_STAGES.length - 1) return null;
  return WASH_PIPELINE_STAGES[idx + 1].stage;
}

export interface RatingEvaluation {
  rating: number;
  routeToGoogleReview: boolean;
  alertOwnerPrivately: boolean;
  bonusCoins: number;
  customerMessageMr: string;
}

/**
 * Smart Review Funnel:
 * 4-5★ -> Prompts Google Review + awards 10 bonus Coins.
 * 1-3★ -> Routes private alert to Owner/Manager so issues are fixed before going public.
 */
export function evaluateServiceRating(rating: number): RatingEvaluation {
  const clamped = Math.min(5, Math.max(1, Math.round(rating)));
  if (clamped >= 4) {
    return {
      rating: clamped,
      routeToGoogleReview: true,
      alertOwnerPrivately: false,
      bonusCoins: 10,
      customerMessageMr:
        "धन्यवाद! तुमच्या वॉलेटमध्ये +१० बोनस Coins जमा झाले आहेत. कृपया Google वर रिव्ह्यू शेअर करा.",
    };
  }
  return {
    rating: clamped,
    routeToGoogleReview: false,
    alertOwnerPrivately: true,
    bonusCoins: 10,
    customerMessageMr:
      "तुमच्या अभिप्रायाबद्दल धन्यवाद (+१० Coins जमा). आमचे मॅनेजर/मालक तुमच्याशी त्वरित संपर्क साधतील.",
  };
}

/** RBAC Helpers — Only Owner can manage roles or view Owner Analytics */
export function canManageRoles(role: UserRole): boolean {
  return role === "owner";
}

export function canViewOwnerAnalytics(role: UserRole): boolean {
  return role === "owner";
}

export function canUpdateWashStage(role: UserRole): boolean {
  return role === "bay_staff" || role === "manager" || role === "owner";
}

export function canIssueWalkInToken(role: UserRole): boolean {
  return role === "manager" || role === "owner";
}

export function isValidSixDigitPin(pin: string): boolean {
  return /^\d{6}$/.test(pin.trim());
}

export function isValidIndianPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 || (digits.length === 12 && digits.startsWith("91"));
}

export function buildWhatsAppInquiryUrl(phone: string, itemLabel: string, vehicleModel?: string): string {
  const cleanPhone = phone.replace(/\D/g, "");
  const fullPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
  const text = vehicleModel
    ? `नमस्ते ऑटो स्टेशन, मला माझ्या ${vehicleModel} साठी "${itemLabel}" बद्दल माहिती हवी आहे.`
    : `नमस्ते ऑटो स्टेशन, मला "${itemLabel}" बद्दल माहिती हवी आहे.`;
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(text)}`;
}
