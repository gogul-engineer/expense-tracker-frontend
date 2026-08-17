import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { StorageService } from '../../../core/services/storage.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-signup',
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
          <div class="auth-header">
            <h1 class="auth-title">Create account</h1>
            <p class="auth-subtitle">to start tracking your income and AI-guided budgets</p>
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

          @if (successMessage) {
            <div class="alert alert-success">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>{{ successMessage }}</span>
            </div>
          }

          <!-- Google Signup Button -->
          <button type="button" class="btn-google" (click)="signupWithGoogle()" [disabled]="loading">
            <svg class="google-icon" width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
            </svg>
            <span>Sign up with Google</span>
          </button>

          <div class="auth-divider">
            <span>or sign up with email</span>
          </div>

          <form [formGroup]="signupForm" (ngSubmit)="onSignupSubmit()" novalidate>
            <!-- Full Name Row -->
            <div class="form-row">
              <div class="form-group flex-1">
                <label class="form-label">First name <span class="required-star">*</span></label>
                <input type="text"
                       placeholder="e.g. Jane"
                       class="form-control"
                       [class.is-invalid]="signupForm.get('firstName')?.touched && signupForm.get('firstName')?.invalid"
                       formControlName="firstName">
                @if (signupForm.get('firstName')?.touched && signupForm.get('firstName')?.errors) {
                  <span class="field-error">First name required</span>
                }
              </div>

              <div class="form-group flex-1">
                <label class="form-label">Last name <span class="required-star">*</span></label>
                <input type="text"
                       placeholder="e.g. Doe"
                       class="form-control"
                       [class.is-invalid]="signupForm.get('lastName')?.touched && signupForm.get('lastName')?.invalid"
                       formControlName="lastName">
                @if (signupForm.get('lastName')?.touched && signupForm.get('lastName')?.errors) {
                  <span class="field-error">Last name required</span>
                }
              </div>
            </div>

            <!-- Email Input -->
            <div class="form-group">
              <label class="form-label">Email address <span class="required-star">*</span></label>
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
                       [class.is-invalid]="signupForm.get('email')?.touched && signupForm.get('email')?.invalid"
                       formControlName="email">
              </div>
              @if (signupForm.get('email')?.touched && signupForm.get('email')?.errors) {
                <span class="field-error">
                  @if (signupForm.get('email')?.errors?.['required']) { Email is required }
                  @else if (signupForm.get('email')?.errors?.['email']) { Please enter a valid email address }
                </span>
              }
            </div>

            <!-- Password Input -->
            <div class="form-group">
              <label class="form-label">Password <span class="required-star">*</span></label>
              <div class="input-wrapper">
                <span class="input-icon-left">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input [type]="showPassword ? 'text' : 'password'"
                       placeholder="At least 8 characters"
                       class="form-control has-icon-left has-icon-right"
                       [class.is-invalid]="signupForm.get('password')?.touched && signupForm.get('password')?.invalid"
                       formControlName="password"
                       (input)="evaluatePassword()">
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
            </div>

            <!-- Confirm Password Input -->
            <div class="form-group">
              <label class="form-label">Confirm password <span class="required-star">*</span></label>
              <div class="input-wrapper">
                <span class="input-icon-left">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input [type]="showConfirmPassword ? 'text' : 'password'"
                       placeholder="Re-enter your password"
                       class="form-control has-icon-left has-icon-right"
                       [class.is-invalid]="signupForm.get('confirmPassword')?.touched && (signupForm.get('confirmPassword')?.invalid || signupForm.value.password !== signupForm.value.confirmPassword)"
                       formControlName="confirmPassword">
                <button type="button"
                        class="input-icon-right"
                        (click)="showConfirmPassword = !showConfirmPassword"
                        [attr.aria-label]="showConfirmPassword ? 'Hide password' : 'Show password'">
                  @if (!showConfirmPassword) {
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
              @if (signupForm.get('confirmPassword')?.touched && signupForm.value.password && signupForm.value.confirmPassword && signupForm.value.password !== signupForm.value.confirmPassword) {
                <span class="field-error">Passwords do not match</span>
              }
            </div>

            <!-- Password Strength Indicator -->
            <div class="pwd-requirements-box">
              <span class="req-title">Password must contain:</span>
              <div class="req-grid">
                <div class="req-item" [class.valid]="hasLength">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>8+ characters</span>
                </div>
                <div class="req-item" [class.valid]="hasUpper">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>1 uppercase</span>
                </div>
                <div class="req-item" [class.valid]="hasNumber">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>1 number</span>
                </div>
                <div class="req-item" [class.valid]="hasSpecial">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>1 special (!#&#64;%*?)</span>
                </div>
              </div>
            </div>

            <!-- Terms Checkbox -->
            <div class="terms-row">
              <label class="checkbox-label">
                <input type="checkbox" formControlName="agreeTerms">
                <span>I agree to the <a href="javascript:void(0)" class="link-primary">Terms of Service</a> and <a href="javascript:void(0)" class="link-primary">Privacy Policy</a></span>
              </label>
            </div>

            <!-- Submit Button -->
            <button type="submit"
                    class="btn btn-primary btn-block"
                    [disabled]="signupForm.invalid || !signupForm.value.agreeTerms || loading">
              @if (loading) {
                <span class="btn-spinner"></span>
                <span>Creating account...</span>
              } @else {
                <span>Create account</span>
              }
            </button>
          </form>

          <div class="auth-footer-text">
            <span>Already have an account?</span>
            <a routerLink="/login" class="link-primary">Sign in</a>
          </div>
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
      max-width: 480px;
      background-color: var(--bg-surface);
      border: 1px solid var(--border-card);
      border-radius: var(--radius-xl);
      padding: 36px 36px;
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

    .form-row {
      display: flex;
      gap: 14px;
    }

    .flex-1 {
      flex: 1;
    }

    .pwd-requirements-box {
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      padding: 12px 14px;
      margin-bottom: 16px;
    }

    .req-title {
      font-size: 0.76rem;
      font-weight: 700;
      color: var(--text-secondary);
      display: block;
      margin-bottom: 6px;
    }

    .req-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
    }

    .req-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.74rem;
      color: var(--text-light);
    }

    .req-item.valid {
      color: var(--color-success);
      font-weight: 600;
    }

    .terms-row {
      margin-bottom: 18px;
    }

    .checkbox-label {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      font-size: 0.82rem;
      color: var(--text-secondary);
      cursor: pointer;
      line-height: 1.4;
    }

    .checkbox-label input {
      margin-top: 3px;
      cursor: pointer;
    }

    .btn-block {
      width: 100%;
      height: 44px;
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

    @media (max-width: 480px) {
      .auth-card {
        padding: 24px 16px;
        border: none;
        box-shadow: none;
        background: transparent;
      }
      .form-row {
        flex-direction: column;
        gap: 0;
      }
    }
  `]
})
export class SignupComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  public storage = inject(StorageService);
  private toast = inject(ToastService);
  private router = inject(Router);

  public signupForm!: FormGroup;
  public showPassword = false;
  public showConfirmPassword = false;
  public loading = false;
  public errorMessage = '';
  public successMessage = '';

  public hasLength = false;
  public hasUpper = false;
  public hasNumber = false;
  public hasSpecial = false;

  ngOnInit(): void {
    this.signupForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern('^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!]).{8,}$')
        ]
      ],
      confirmPassword: ['', Validators.required],
      agreeTerms: [false, Validators.requiredTrue]
    });
  }

  public evaluatePassword(): void {
    const pwd = this.signupForm.value.password || '';
    this.hasLength = pwd.length >= 8;
    this.hasUpper = /[A-Z]/.test(pwd);
    this.hasNumber = /[0-9]/.test(pwd);
    this.hasSpecial = /[@#$%^&+=!]/.test(pwd);
  }

  public onSignupSubmit(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    const val = this.signupForm.value;
    if (val.password !== val.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const fullName = `${val.firstName.trim()} ${val.lastName.trim()}`;
    this.authService.signup({ fullName, email: val.email.trim(), password: val.password }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'SUCCESS') {
          this.successMessage = 'Account created successfully! We sent a verification email. Redirecting to sign in...';
          this.toast.success('Registration successful! Please verify your email.');
          setTimeout(() => this.router.navigate(['/login']), 2500);
        } else {
          this.errorMessage = res.message || 'Registration failed.';
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err?.error?.message || 'Registration failed. This email may already be in use.';
      }
    });
  }

  public signupWithGoogle(): void {
    this.loading = true;
    this.errorMessage = '';
    this.authService.getGoogleAuthUrl().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response?.url) {
          window.location.href = res.response.url;
        } else {
          this.loading = false;
          this.errorMessage = 'Unable to generate Google signup URL.';
        }
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Unable to connect to Google OAuth service. Please try again.';
      }
    });
  }
}
