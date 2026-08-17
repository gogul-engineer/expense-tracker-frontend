export interface ApiResponse<T> {
  status: 'SUCCESS' | 'FAILED' | 'EXCEPTION' | 'USER_DEFINED_ERROR';
  message: string;
  response: T;
  errorCode?: string;
  errors?: { field: string; reason: string }[];
  path?: string;
  timestamp?: string;
}

export interface SignupRequest {
  fullName: string;
  email: string;
  password?: string;
}

export interface LoginRequest {
  email: string;
  password?: string;
}

export interface OtpVerifyRequest {
  email: string;
  otp: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface GoogleAuthRequest {
  code: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

export interface UserProfile {
  id?: number;
  fullName: string;
  email: string;
  roles?: string[];
  authProvider?: 'LOCAL' | 'GOOGLE';
}
