import assert from "node:assert/strict";
import test from "node:test";
import {
  buildWhatsAppInquiryUrl,
  calculatePrebookWalletSummary,
  canIssueWalkInToken,
  canManageRoles,
  canUpdateWashStage,
  canViewOwnerAnalytics,
  evaluateServiceRating,
  getNextWashStage,
  getWashStageProgress,
  isValidIndianPhone,
  isValidSixDigitPin,
} from "../business.ts";

test("calculatePrebookWalletSummary enforces 200 -> 180 effective & 10 washes = free wash", () => {
  const summary = calculatePrebookWalletSummary({
    basePrice: 200,
    prebookCoins: 20,
    currentWalletBalance: 60,
    requestedRedeemCoins: 0,
  });
  assert.equal(summary.payableAmount, 200);
  assert.equal(summary.coinsEarned, 20);
  assert.equal(summary.effectiveCostAfterReward, 180);
  assert.equal(summary.washesForFreeWash, 10);
  assert.equal(summary.newWalletBalance, 80);

  // Full redemption using 200 earned coins (10 washes -> free wash)
  const freeWash = calculatePrebookWalletSummary({
    basePrice: 200,
    prebookCoins: 20,
    currentWalletBalance: 200,
    requestedRedeemCoins: 200,
  });
  assert.equal(freeWash.coinsRedeemed, 200);
  assert.equal(freeWash.payableAmount, 0);
});

test("evaluateServiceRating routes 4-5 stars to Google and 1-3 stars privately to Owner", () => {
  const high = evaluateServiceRating(5);
  assert.equal(high.routeToGoogleReview, true);
  assert.equal(high.alertOwnerPrivately, false);
  assert.equal(high.bonusCoins, 10);

  const low = evaluateServiceRating(2);
  assert.equal(low.routeToGoogleReview, false);
  assert.equal(low.alertOwnerPrivately, true);
  assert.equal(low.bonusCoins, 10);
});

test("RBAC permissions restrict role changes and Owner Analytics strictly to owner", () => {
  assert.equal(canManageRoles("owner"), true);
  assert.equal(canManageRoles("manager"), false);
  assert.equal(canManageRoles("bay_staff"), false);
  assert.equal(canManageRoles("customer"), false);

  assert.equal(canViewOwnerAnalytics("owner"), true);
  assert.equal(canViewOwnerAnalytics("manager"), false);

  assert.equal(canUpdateWashStage("bay_staff"), true);
  assert.equal(canUpdateWashStage("customer"), false);
  assert.equal(canIssueWalkInToken("manager"), true);
  assert.equal(canIssueWalkInToken("bay_staff"), false);
});

test("5-stage pipeline and PIN/phone validation", () => {
  assert.equal(getWashStageProgress("foam_wash").percent, 65);
  assert.equal(getNextWashStage("dusting_vacuum"), "pressure_spray");
  assert.equal(getNextWashStage("completed"), null);
  assert.equal(isValidSixDigitPin("123456"), true);
  assert.equal(isValidSixDigitPin("1234"), false);
  assert.equal(isValidIndianPhone("9834603708"), true);
  assert.match(buildWhatsAppInquiryUrl("9834603708", "Car Perfume", "Creta"), /^https:\/\/wa\.me\/919834603708\?text=/);
});
