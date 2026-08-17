import { Injectable, signal } from '@angular/core';
import { UserProfile } from '../models/auth.models';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private readonly ACCESS_TOKEN_KEY = 'finops_access_token';
  private readonly REFRESH_TOKEN_KEY = 'finops_refresh_token';
  private readonly USER_KEY = 'finops_user';
  private readonly CURRENCY_KEY = 'finops_currency';
  private readonly THEME_KEY = 'finops_theme';

  public currentUser = signal<UserProfile | null>(this.getUser());
  public isAuthenticated = signal<boolean>(!!this.getAccessToken());
  public currency = signal<string>(this.getCurrency());

  constructor() {}

  // Access Token
  public setAccessToken(token: string): void {
    sessionStorage.setItem(this.ACCESS_TOKEN_KEY, token);
    this.isAuthenticated.set(true);
  }

  public getAccessToken(): string | null {
    return sessionStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  // Refresh Token
  public setRefreshToken(token: string): void {
    localStorage.setItem(this.REFRESH_TOKEN_KEY, token);
  }

  public getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  // User Profile
  public setUser(user: UserProfile): void {
    sessionStorage.setItem(this.USER_KEY, JSON.stringify(user));
    this.currentUser.set(user);
  }

  public getUser(): UserProfile | null {
    const data = sessionStorage.getItem(this.USER_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  }

  // Currency
  public setCurrency(symbol: string): void {
    localStorage.setItem(this.CURRENCY_KEY, symbol);
    this.currency.set(symbol);
  }

  public getCurrency(): string {
    return localStorage.getItem(this.CURRENCY_KEY) || '₹';
  }

  // Theme
  public setTheme(theme: 'light' | 'dark'): void {
    localStorage.setItem(this.THEME_KEY, theme);
  }

  public getTheme(): string {
    return localStorage.getItem(this.THEME_KEY) || 'light';
  }

  // Clear all session on logout
  public clear(): void {
    sessionStorage.removeItem(this.ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(this.USER_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
  }
}
