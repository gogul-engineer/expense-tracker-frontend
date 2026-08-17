import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { StorageService } from '../../../core/services/storage.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-page">
      <!-- Theme Switcher in Auth Navbar -->
      <div class="auth-topbar">
        <div class="auth-brand-logo">
          <div class="logo-icon">
            <img src="logo.png" alt="FinOps Logo" style="width: 28px; height: 28px; object-fit: contain;" onerror="this.style.display='none'">
          </div>
          <span class="logo-text">FinOps</span>
        </div>
        <button type="button" class="btn-theme-toggle" (click)="storage.toggleTheme()" [title]="storage.theme() === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'">
          @if (storage.theme() === 'light') {
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          } @else {
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          }
        </button>
      </div>

      <div class="auth-card-wrapper">
        <div class="auth-card">
          @if (step === 'CREDENTIALS') {
            <!-- Step 1: Email & Password -->
            <div class="auth-header">
              <h1 class="auth-title">Sign in</h1>
              <p class="auth-subtitle">to continue to your FinOps Account</p>
            </div>

            @if (errorMessage) {
              <div class="alert alert-danger">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <span>{{ errorMessage }}</span>
              </div>
            }

            <!-- Google OAuth Button -->
            <button type="button" class="btn-google" (click)="loginWithGoogle()" [disabled]="loading">
              <svg class="google-icon" width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              <span>Continue with Google</span>
            </button>

            <div class="auth-divider">
              <span>or sign in with email</span>
            </div>

            <form [formGroup]="loginForm" (ngSubmit)="onLoginSubmit()" novalidate>
              <!-- Email Input -->
              <div class="form-group">
                <label class="form-label">Email address</label>
                <div class="input-wrapper">
                  <span class="input-icon-left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                  </span>
                  <input type="email"
                         placeholder="name@example.com"
                         class="form-control has-icon-left"
                         [class.is-invalid]="loginForm.get('email')?.touched && loginForm.get('email')?.invalid"
                         formControlName="email"
                         autocomplete="email">
                </div>
                @if (loginForm.get('email')?.touched && loginForm.get('email')?.errors) {
                  <span class="field-error">
                    @if (loginForm.get('email')?.errors?.['required']) { Email is required }
                    @else if (loginForm.get('email')?.errors?.['email']) { Please enter a valid email address }
                  </span>
                }
              </div>

              <!-- Password Input -->
              <div class="form-group">
                <div class="label-with-action">
                  <label class="form-label">Password</label>
                </div>
                <div class="input-wrapper">
                  <span class="input-icon-left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </span>
                  <input [type]="showPassword ? 'text' : 'password'"
                         placeholder="Enter your password"
                         class="form-control has-icon-left has-icon-right"
                         [class.is-invalid]="loginForm.get('password')?.touched && loginForm.get('password')?.invalid"
                         formControlName="password"
                         autocomplete="current-password">
                  <button type="button"
                          class="input-icon-right"
                          (click)="showPassword = !showPassword"
                          [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'">
                    @if (!showPassword) {
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                    } @else {
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                        <line x1="1" y1="1" x2="23" y2="23"></line>
                      </svg>
                    }
                  </button>
                </div>
                @if (loginForm.get('password')?.touched && loginForm.get('password')?.errors) {
                  <span class="field-error">Password is required</span>
                }
              </div>

              <!-- Submit Button -->
              <button type="submit"
                      class="btn btn-primary btn-block"
                      [disabled]="loginForm.invalid || loading">
                @if (loading) {
                  <span class="btn-spinner"></span>
                  <span>Sending verification code...</span>
                } @else {
                  <span>Next</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                }
              </button>
            </form>

            <!-- Bottom Links -->
            <div class="auth-footer-text">
              <span>Don't have an account?</span>
              <a routerLink="/signup" class="link-primary">Create account</a>
            </div>
          } @else {
            <!-- Step 2: 2FA OTP Screen -->
            <div class="auth-header text-center">
              <div class="otp-security-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <h1 class="auth-title">2-Step Verification</h1>
              <p class="auth-subtitle">
                To help keep your account safe, enter the 6-digit code sent to<br>
                <strong class="text-highlight">{{ pendingEmail }}</strong>
              </p>
            </div>

            @if (errorMessage) {
              <div class="alert alert-danger">
                <span>{{ errorMessage }}</span>
              </div>
            }

            <form [formGroup]="otpForm" (ngSubmit)="onOtpSubmit()" novalidate>
              <div class="form-group">
                <label class="form-label text-center">Enter 6-digit code</label>
                <input type="text"
                       inputmode="numeric"
                       maxlength="6"
                       placeholder="••••••"
                       class="form-control otp-input"
                       [class.is-invalid]="otpForm.get('otp')?.touched && otpForm.get('otp')?.invalid"
                       formControlName="otp"
                       autofocus>
                @if (otpForm.get('otp')?.touched && otpForm.get('otp')?.errors) {
                  <span class="field-error text-center">Please enter a valid 6-digit verification code</span>
                }
              </div>

              <button type="submit"
                      class="btn btn-primary btn-block"
                      [disabled]="otpForm.invalid || loading">
                @if (loading) {
                  <span class="btn-spinner"></span>
                  <span>Verifying code...</span>
                } @else {
                  <span>Verify & Sign In</span>
                }
              </button>

              <div class="otp-actions">
                <button type="button" class="btn-clean-link" (click)="step = 'CREDENTIALS'">
                  ← Back to email sign in
                </button>
              </div>
            </form>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background-color: var(--bg-app);
      position: relative;
    }

    .auth-topbar {
      padding: 20px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .auth-brand-logo {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .logo-icon {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background-color: var(--brand-primary);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .logo-text {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--text-main);
      letter-spacing: -0.03em;
    }

    .btn-theme-toggle {
      width: 38px;
      height: 38px;
      border-radius: var(--radius-full);
      background: var(--bg-surface);
      border: 1px solid var(--border-light);
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: var(--shadow-subtle);
      transition: all var(--transition-fast);
    }

    .btn-theme-toggle:hover {
      background: var(--bg-surface-hover);
      color: var(--text-main);
    }

    .auth-card-wrapper {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 16px 48px;
    }

    .auth-card {
      width: 100%;
      max-width: 440px;
      background-color: var(--bg-surface);
      border: 1px solid var(--border-card);
      border-radius: var(--radius-xl);
      padding: 40px 36px;
      box-shadow: var(--shadow-card);
      animation: modalPop 0.25s ease-out;
    }

    .auth-header {
      margin-bottom: 24px;
    }

    .auth-title {
      font-size: 1.6rem;
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 4px;
      letter-spacing: -0.02em;
    }

    .auth-subtitle {
      font-size: 0.88rem;
      color: var(--text-muted);
    }

    .text-highlight {
      color: var(--text-main);
      font-weight: 600;
    }

    .btn-google {
      width: 100%;
      height: 44px;
      border: 1px solid var(--border-input);
      background-color: var(--bg-surface);
      color: var(--text-main);
      font-size: 0.9rem;
      font-weight: 600;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      cursor: pointer;
      transition: all var(--transition-fast);
      box-shadow: var(--shadow-subtle);
    }

    .btn-google:hover:not(:disabled) {
      background-color: var(--bg-surface-hover);
      border-color: var(--border-light);
    }

    .auth-divider {
      display: flex;
      align-items: center;
      text-align: center;
      margin: 20px 0;
      color: var(--text-muted);
      font-size: 0.78rem;
    }

    .auth-divider::before, .auth-divider::after {
      content: '';
      flex: 1;
      border-bottom: 1px solid var(--border-light);
    }

    .auth-divider span {
      padding: 0 12px;
    }

    .btn-block {
      width: 100%;
      height: 44px;
      margin-top: 10px;
      font-size: 0.92rem;
    }

    .btn-spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.4);
      border-top-color: #ffffff;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .auth-footer-text {
      text-align: center;
      margin-top: 24px;
      font-size: 0.85rem;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }

    .link-primary {
      color: var(--brand-primary);
      text-decoration: none;
      font-weight: 600;
    }

    .link-primary:hover {
      text-decoration: underline;
    }

    .otp-security-icon {
      width: 56px;
      height: 56px;
      border-radius: var(--radius-full);
      background-color: var(--brand-primary-subtle);
      color: var(--brand-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
    }

    .otp-input {
      letter-spacing: 12px;
      font-size: 1.5rem;
      font-weight: 700;
      text-align: center;
      height: 52px;
    }

    .otp-actions {
      text-align: center;
      margin-top: 18px;
    }

    .btn-clean-link {
      background: none;
      border: none;
      color: var(--brand-primary);
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
    }

    .btn-clean-link:hover {
      text-decoration: underline;
    }

    .text-center {
      text-align: center;
    }

    @media (max-width: 480px) {
      .auth-card {
        padding: 28px 20px;
        border: none;
        box-shadow: none;
        background: transparent;
      }
    }
  `]
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  public storage = inject(StorageService);
  private toast = inject(ToastService);
  private router = inject(Router);

  public loginForm!: FormGroup;
  public otpForm!: FormGroup;
  public showPassword = false;
  public loading = false;
  public errorMessage = '';
  public step: 'CREDENTIALS' | 'OTP' = 'CREDENTIALS';
  public pendingEmail = '';

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6), Validators.pattern('^[0-9]{6}$')]]
    });
  }

  public onLoginSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    const email = this.loginForm.value.email.trim();
    const password = this.loginForm.value.password;

    this.authService.login({ email, password }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'SUCCESS') {
          this.pendingEmail = email;
          this.step = 'OTP';
          this.toast.info('Verification code sent to your registered email.');
        } else {
          this.errorMessage = res.message || 'Login failed.';
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message || 'Invalid email or password. Please try again.';
      }
    });
  }

  public onOtpSubmit(): void {
    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    const otp = this.otpForm.value.otp.trim();

    this.authService.verifyOtp({ email: this.pendingEmail, otp }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'SUCCESS') {
          this.toast.success('Signed in successfully!');
          // Fetch full profile info and sync storage
          this.userService.getProfile().subscribe({
            next: (profileRes) => {
              if (profileRes.status === 'SUCCESS' && profileRes.response) {
                this.storage.setUser({
                  email: profileRes.response.email,
                  fullName: profileRes.response.fullName,
                  roles: profileRes.response.roles,
                  authProvider: profileRes.response.authProvider
                });
              }
              this.router.navigate(['/dashboard']);
            },
            error: () => this.router.navigate(['/dashboard'])
          });
        } else {
          this.errorMessage = res.message || 'OTP verification failed.';
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message || 'Invalid or expired OTP. Please try again.';
      }
    });
  }

  public loginWithGoogle(): void {
    this.loading = true;
    this.errorMessage = '';
    this.authService.getGoogleAuthUrl().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response?.url) {
          window.location.href = res.response.url;
        } else {
          this.loading = false;
          this.errorMessage = 'Unable to generate Google login URL.';
        }
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Unable to connect to Google OAuth service. Please try again.';
      }
    });
  }
}
