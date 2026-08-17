export type TransactionType = 'INCOME' | 'EXPENSE';

export interface TransactionRequest {
  categoryId: number;
  type: TransactionType;
  amount: number;
  transactionDate: string; // YYYY-MM-DD
  description?: string;
}

export interface TransactionResponse {
  id: number;
  categoryId: number;
  categoryName: string;
  type: TransactionType;
  amount: number;
  transactionDate: string;
  description?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}
