import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { StorageService } from '../../../core/services/storage.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-wrapper">
      <!-- Left Hero Banner -->
      <div class="hero-section">
        <div class="hero-brand">
          <div class="brand-badge">SF</div>
          <div>
            <h3 class="brand-name">FinOps</h3>
            <p class="brand-tag">AI Powered Finance</p>
          </div>
        </div>

        <div class="hero-content">
          <h1 class="hero-title">
            Welcome Back<br>
            <span class="hero-highlight">Manage Your Finances</span>
          </h1>
          <p class="hero-desc">
            Securely access your account and continue tracking your income, expenses and financial goals with AI-powered insights.
          </p>

          <div class="feature-list">
            <div class="feature-item">
              <div class="feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              </div>
              <div>
                <h4 class="feature-title">Bank-Level Security</h4>
                <p class="feature-text">Your financial data is protected with enterprise-grade security.</p>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                </svg>
              </div>
              <div>
                <h4 class="feature-title">AI Smart Insights</h4>
                <p class="feature-text">Get personalized spending analytics and recommendations.</p>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                </svg>
              </div>
              <div>
                <h4 class="feature-title">Track Your Growth</h4>
                <p class="feature-text">Monitor savings, investments and monthly financial progress.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Decorative Card Preview -->
        <div class="preview-card-container">
          <div class="preview-stat-card">
            <span class="preview-card-lbl">Dashboard</span>
            <span class="preview-card-title">Total Balance</span>
            <span class="preview-card-val">{{ storage.currency() }}1,25,430</span>
            <span class="preview-card-growth">▲ 8.25%</span>
          </div>

          <div class="preview-debit-card">
            <div class="debit-card-top">
              <span class="debit-logo">SF</span>
              <div class="chip"></div>
            </div>
            <span class="card-num">**** **** **** 7890</span>
          </div>
        </div>
      </div>

      <!-- Right Form Section -->
      <div class="form-section">
        <div class="form-container">
          @if (step === 'CREDENTIALS') {
            <div class="form-header">
              <h2 class="auth-title">Sign In</h2>
              <p class="auth-subtitle">Welcome back! Please login to your account.</p>
            </div>

            @if (errorMessage) {
              <div class="alert alert-danger">
                {{ errorMessage }}
              </div>
            }

            <form [formGroup]="loginForm" (ngSubmit)="onLoginSubmit()">
              <!-- Email -->
              <div class="form-group">
                <div class="input-wrapper">
                  <span class="input-icon-left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                      <polyline points="22,6 12,13 2,6"></polyline>
                    </svg>
                  </span>
                  <input type="email"
                         placeholder="Email Address"
                         class="form-control has-icon-left"
                         formControlName="email">
                </div>
              </div>

              <!-- Password -->
              <div class="form-group">
                <div class="input-wrapper">
                  <span class="input-icon-left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                  </span>
                  <input [type]="showPassword ? 'text' : 'password'"
                         placeholder="Password"
                         class="form-control has-icon-left has-icon-right"
                         formControlName="password">
                  <button type="button"
                          class="input-icon-right"
                          (click)="showPassword = !showPassword">
                    <svg *ngIf="!showPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <svg *ngIf="showPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Options Row -->
              <div class="options-row">
                <label class="remember-label">
                  <input type="checkbox" formControlName="rememberMe">
                  <span>Remember Me</span>
                </label>
                <a href="javascript:void(0)" class="forgot-link">Forgot Password?</a>
              </div>

              <!-- Sign In Button -->
              <button type="submit"
                      class="btn btn-auth-submit"
                      [disabled]="loginForm.invalid || loading">
                <span>{{ loading ? 'Authenticating...' : 'Sign In' }}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </form>

            <div class="divider">
              <span>or continue with</span>
            </div>

            <!-- Social Logins -->
            <div class="social-grid">
              <button type="button" class="btn-social" (click)="loginWithGoogle()">
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                </svg>
                Google
              </button>

              <button type="button" class="btn-social">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.76 1.05-1.82.93-2.87-1 .04-2.19.67-2.88 1.48-.56.64-1.06 1.71-.92 2.74 1.11.08 2.24-.59 2.87-1.35z"/>
                </svg>
                Apple
              </button>
            </div>

            <div class="auth-switch">
              <span>Don't have an account? </span>
              <a routerLink="/signup" class="switch-link">Create Account</a>
            </div>
          } @else {
            <!-- Step 2: 2FA OTP Verification -->
            <div class="form-header">
              <div class="otp-badge-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </div>
              <h2 class="auth-title">Two-Factor Authentication</h2>
              <p class="auth-subtitle">
                Enter the 6-digit verification code sent to <br>
                <strong>{{ pendingEmail }}</strong>
              </p>
            </div>

            @if (errorMessage) {
              <div class="alert alert-danger">{{ errorMessage }}</div>
            }

            <form [formGroup]="otpForm" (ngSubmit)="onOtpSubmit()">
              <div class="form-group">
                <label class="form-label">6-Digit Security Code</label>
                <input type="text"
                       maxlength="6"
                       placeholder="••••••"
                       class="form-control otp-input"
                       formControlName="otp">
              </div>

              <button type="submit"
                      class="btn btn-auth-submit"
                      [disabled]="otpForm.invalid || loading">
                <span>{{ loading ? 'Verifying...' : 'Verify & Continue' }}</span>
              </button>

              <div class="back-action">
                <button type="button" class="btn-link" (click)="step = 'CREDENTIALS'">
                  ← Back to Login
                </button>
              </div>
            </form>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      min-height: 100vh;
      display: flex;
      background-color: #ffffff;
    }

    .hero-section {
      flex: 1;
      background: linear-gradient(145deg, #f8faff 0%, #edf2f9 100%);
      padding: 60px 80px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
    }

    .hero-brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .brand-badge {
      width: 44px;
      height: 44px;
      background: #0b1528;
      color: #ffffff;
      font-size: 1.25rem;
      font-weight: 800;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .brand-name {
      font-size: 1.3rem;
      font-weight: 800;
      color: #0b1528;
      line-height: 1.1;
    }

    .brand-tag {
      font-size: 0.75rem;
      color: #64748b;
    }

    .hero-content {
      max-width: 480px;
      margin: 40px 0;
    }

    .hero-title {
      font-size: 2.5rem;
      font-weight: 800;
      color: #0b1528;
      line-height: 1.2;
      letter-spacing: -0.03em;
      margin-bottom: 16px;
    }

    .hero-highlight {
      color: #2563eb;
    }

    .hero-desc {
      color: #64748b;
      font-size: 1rem;
      line-height: 1.6;
      margin-bottom: 36px;
    }

    .feature-list {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .feature-item {
      display: flex;
      align-items: flex-start;
      gap: 14px;
    }

    .feature-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: #ffffff;
      color: #2563eb;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(37, 99, 235, 0.12);
      flex-shrink: 0;
    }

    .feature-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: #0b1528;
    }

    .feature-text {
      font-size: 0.82rem;
      color: #64748b;
      margin-top: 2px;
    }

    .preview-card-container {
      display: flex;
      gap: 16px;
      align-items: flex-end;
    }

    .preview-stat-card {
      background: #ffffff;
      padding: 16px 20px;
      border-radius: 16px;
      box-shadow: 0 10px 25px -4px rgba(15, 23, 42, 0.08);
      display: flex;
      flex-direction: column;
      width: 170px;
    }

    .preview-card-lbl {
      font-size: 0.72rem;
      color: #94a3b8;
    }

    .preview-card-title {
      font-size: 0.82rem;
      font-weight: 600;
      color: #0b1528;
    }

    .preview-card-val {
      font-size: 1.25rem;
      font-weight: 800;
      color: #0b1528;
      margin: 4px 0;
    }

    .preview-card-growth {
      font-size: 0.75rem;
      font-weight: 700;
      color: #10b981;
    }

    .preview-debit-card {
      width: 220px;
      height: 120px;
      background: linear-gradient(135deg, #0b1528 0%, #1e3a8a 100%);
      border-radius: 16px;
      padding: 16px;
      color: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-shadow: 0 10px 25px -4px rgba(11, 21, 40, 0.2);
    }

    .debit-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .debit-logo {
      font-weight: 800;
      font-size: 0.9rem;
    }

    .chip {
      width: 28px;
      height: 20px;
      background: #f8c050;
      border-radius: 4px;
    }

    .card-num {
      font-size: 0.82rem;
      letter-spacing: 2px;
      color: #cbd5e1;
    }

    .form-section {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 60px 40px;
    }

    .form-container {
      width: 100%;
      max-width: 440px;
    }

    .form-header {
      margin-bottom: 28px;
    }

    .auth-title {
      font-size: 1.85rem;
      font-weight: 800;
      color: #0b1528;
      margin-bottom: 6px;
    }

    .auth-subtitle {
      font-size: 0.92rem;
      color: #64748b;
    }

    .alert {
      padding: 12px 16px;
      border-radius: 10px;
      font-size: 0.85rem;
      margin-bottom: 20px;
    }

    .alert-danger {
      background: #fef2f2;
      color: #991b1b;
      border: 1px solid #fecaca;
    }

    .options-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
    }

    .remember-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.85rem;
      color: #475569;
      cursor: pointer;
    }

    .forgot-link {
      font-size: 0.85rem;
      color: #2563eb;
      text-decoration: none;
      font-weight: 600;
    }

    .btn-auth-submit {
      width: 100%;
      height: 48px;
      background-color: #0b1528;
      color: #ffffff;
      border-radius: 12px;
      font-size: 0.95rem;
      font-weight: 700;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(11, 21, 40, 0.2);
      transition: all 0.2s;
    }

    .btn-auth-submit:hover:not(:disabled) {
      background-color: #162444;
      transform: translateY(-1px);
    }

    .btn-auth-submit:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .divider {
      display: flex;
      align-items: center;
      text-align: center;
      margin: 24px 0;
      color: #94a3b8;
      font-size: 0.82rem;
    }

    .divider::before, .divider::after {
      content: '';
      flex: 1;
      border-bottom: 1px solid #e2e8f0;
    }

    .divider span {
      padding: 0 12px;
    }

    .social-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }

    .btn-social {
      height: 44px;
      border: 1px solid #e2e8f0;
      background: #ffffff;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      font-size: 0.88rem;
      font-weight: 600;
      color: #0f172a;
      cursor: pointer;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
      transition: all 0.15s;
    }

    .btn-social:hover {
      background: #f8fafc;
      border-color: #cbd5e1;
    }

    .auth-switch {
      text-align: center;
      margin-top: 28px;
      font-size: 0.88rem;
      color: #64748b;
    }

    .switch-link {
      color: #2563eb;
      text-decoration: none;
      font-weight: 700;
    }

    .otp-badge-icon {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      background: #eff6ff;
      color: #2563eb;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
    }

    .otp-input {
      letter-spacing: 8px;
      font-size: 1.4rem;
      font-weight: 800;
      text-align: center;
      height: 54px;
    }

    .back-action {
      text-align: center;
      margin-top: 16px;
    }

    .btn-link {
      background: none;
      border: none;
      color: #2563eb;
      font-weight: 600;
      font-size: 0.88rem;
      cursor: pointer;
    }

    @media (max-width: 1024px) {
      .hero-section {
        display: none;
      }
    }
  `]
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  public storage = inject(StorageService);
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
      password: ['', Validators.required],
      rememberMe: [false]
    });

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]]
    });
  }

  public onLoginSubmit(): void {
    if (this.loginForm.invalid) return;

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
        } else {
          this.errorMessage = res.message || 'Login failed';
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message || 'Invalid email or password. Please try again.';
      }
    });
  }

  public onOtpSubmit(): void {
    if (this.otpForm.invalid) return;

    this.loading = true;
    this.errorMessage = '';
    const otp = this.otpForm.value.otp.trim();

    this.authService.verifyOtp({ email: this.pendingEmail, otp }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'SUCCESS') {
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage = res.message || 'OTP verification failed';
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message || 'Invalid or expired OTP. Please try again.';
      }
    });
  }

  public loginWithGoogle(): void {
    this.authService.getGoogleAuthUrl().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response?.url) {
          window.location.href = res.response.url;
        }
      },
      error: () => {
        this.errorMessage = 'Unable to initialize Google login. Please try again.';
      }
    });
  }
}
