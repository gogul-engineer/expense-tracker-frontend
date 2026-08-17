import { TransactionResponse } from './transaction.models';
import { BudgetResponse } from './budget.models';

export interface CategoryBreakdown {
  categoryId: number;
  categoryName: string;
  amount: number;
  percentage: number;
  transactionCount: number;
}

export interface MonthlyTrend {
  month: string; // YYYY-MM
  income: number;
  expense: number;
  net: number;
}

export interface BudgetSummary {
  categoryId: number;
  categoryName: string;
  budgetAmount: number;
  spentAmount: number;
  remainingAmount: number;
  percentageUsed: number;
}

export interface DashboardResponse {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  incomeByCategory: CategoryBreakdown[];
  expenseByCategory: CategoryBreakdown[];
  monthlyTrends: MonthlyTrend[];
  budgetSummaries: BudgetSummary[];
  recentTransactions: TransactionResponse[];
}
