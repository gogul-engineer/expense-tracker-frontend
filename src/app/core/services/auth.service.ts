import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  AuthResponse,
  GoogleAuthRequest,
  LoginRequest,
  OtpVerifyRequest,
  RefreshTokenRequest,
  SignupRequest,
  UserProfile
} from '../models/auth.models';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly baseUrl = `${environment.apiUrl}/auth`;

  constructor(
    private http: HttpClient,
    private storage: StorageService
  ) {}

  public signup(request: SignupRequest): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.baseUrl}/signup`, request);
  }

  public login(request: LoginRequest): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.baseUrl}/login`, request);
  }

  public verifyOtp(request: OtpVerifyRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/verify-otp`, request).pipe(
      tap(res => {
        if (res.status === 'SUCCESS' && res.response) {
          this.handleAuthSuccess(res.response, request.email);
        }
      })
    );
  }

  public refreshToken(): Observable<ApiResponse<AuthResponse>> {
    const rawToken = this.storage.getRefreshToken();
    const req: RefreshTokenRequest = { refreshToken: rawToken || '' };
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/refresh-token`, req).pipe(
      tap(res => {
        if (res.status === 'SUCCESS' && res.response) {
          this.storage.setAccessToken(res.response.accessToken);
          this.storage.setRefreshToken(res.response.refreshToken);
        }
      })
    );
  }

  public logout(): Observable<ApiResponse<void>> {
    const rawToken = this.storage.getRefreshToken();
    const req: RefreshTokenRequest = { refreshToken: rawToken || '' };
    return this.http.post<ApiResponse<void>>(`${this.baseUrl}/logout`, req).pipe(
      tap(() => this.storage.clear())
    );
  }

  public getGoogleAuthUrl(): Observable<ApiResponse<{ url: string }>> {
    return this.http.get<ApiResponse<{ url: string }>>(`${this.baseUrl}/google/url`);
  }

  public loginWithGoogle(code: string): Observable<ApiResponse<AuthResponse>> {
    const req: GoogleAuthRequest = { code };
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/google`, req).pipe(
      tap(res => {
        if (res.status === 'SUCCESS' && res.response) {
          this.handleAuthSuccess(res.response);
        }
      })
    );
  }

  private handleAuthSuccess(auth: AuthResponse, emailFallback?: string): void {
    this.storage.setAccessToken(auth.accessToken);
    this.storage.setRefreshToken(auth.refreshToken);

    // Decode user details from JWT token payload
    const tokenPayload = this.decodeToken(auth.accessToken);
    const user: UserProfile = {
      email: tokenPayload?.sub || emailFallback || 'user@example.com',
      fullName: tokenPayload?.sub?.split('@')[0] || 'Pushpanjali',
      roles: tokenPayload?.roles || ['ROLE_USER']
    };
    this.storage.setUser(user);
  }

  private decodeToken(token: string): any {
    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        return JSON.parse(atob(parts[1]));
      }
      return null;
    } catch {
      return null;
    }
  }
}
