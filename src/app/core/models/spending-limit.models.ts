export interface SpendingLimitRequest {
  defaultMonthlyLimit: number;
  warningThresholdPercent: number;
}

export interface MonthlyLimitOverrideRequest {
  limitMonth: string; // YYYY-MM-01
  limitAmount: number;
  warningThresholdPercent?: number;
}

export interface SpendingLimitStatusResponse {
  month: string;
  configuredLimit: number;
  isOverride: boolean;
  warningThresholdPercent: number;
  totalSpent: number;
  remainingAmount: number;
  percentageUsed: number;
  warningTriggered: boolean;
  limitReached: boolean;
  limitExceeded: boolean;
  statusMessage: string;
  evaluatedAt: string;
}
