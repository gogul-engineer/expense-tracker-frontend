export interface BudgetRequest {
  categoryId: number;
  budgetMonth: string; // YYYY-MM-01
  amount: number;
}

export interface BudgetResponse {
  id: number;
  categoryId: number;
  categoryName: string;
  budgetMonth: string;
  amount: number;
  spentAmount: number;
  remainingAmount: number;
  percentageUsed: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}
