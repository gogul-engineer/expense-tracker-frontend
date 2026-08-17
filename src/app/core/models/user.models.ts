export interface UserProfileResponse {
  id: number;
  fullName: string;
  email: string;
  emailVerified: boolean;
  authProvider: 'LOCAL' | 'GOOGLE';
  roles: string[];
  createdAt: string;
  totalTransactions: number;
  totalBudgets: number;
}

export interface UpdateProfileRequest {
  fullName: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface AdminStatsResponse {
  totalUsers: number;
  activeUsers: number;
  totalTransactions: number;
  totalVolume: number;
  totalBudgets: number;
  totalCategories: number;
}

export interface UserSummary {
  id: number;
  fullName: string;
  email: string;
  emailVerified: boolean;
  authProvider: string;
  active: boolean;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
