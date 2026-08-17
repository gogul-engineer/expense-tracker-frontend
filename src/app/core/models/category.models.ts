export type CategoryType = 'INCOME' | 'EXPENSE';

export interface CategoryRequest {
  name: string;
  type: CategoryType;
  color?: string;
  active?: boolean;
}

export interface CategoryResponse {
  id: number;
  name: string;
  type: CategoryType;
  color?: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}
