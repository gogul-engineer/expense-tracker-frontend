export type CategoryType = 'INCOME' | 'EXPENSE';

export interface CategoryRequest {
  name: string;
  type: CategoryType;
  active?: boolean;
}

export interface CategoryResponse {
  id: number;
  name: string;
  type: CategoryType;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}
