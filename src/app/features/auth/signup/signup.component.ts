import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { StorageService } from '../../../core/services/storage.service';

@Component({
  selector: 'app-signup',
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
            Create Your Account<br>
            <span class="hero-highlight">Start Your Financial Journey</span>
          </h1>
          <p class="hero-desc">
            Join FinOps and take control of your finances with AI-powered insights.
          </p>

          <div class="feature-list">
            <div class="feature-item">
              <div class="feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              </div>
              <div>
                <h4 class="feature-title">Secure & Private</h4>
                <p class="feature-text">Bank-level security to keep your data safe.</p>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="20" x2="18" y2="10"></line>
                  <line x1="12" y1="20" x2="12" y2="4"></line>
                  <line x1="6" y1="20" x2="6" y2="14"></line>
                </svg>
              </div>
              <div>
                <h4 class="feature-title">Smart & Intelligent</h4>
                <p class="feature-text">AI insights to help you save more.</p>
              </div>
            </div>

            <div class="feature-item">
              <div class="feature-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 14 14"></polyline>
                </svg>
              </div>
              <div>
                <h4 class="feature-title">Goal Oriented</h4>
                <p class="feature-text">Track, plan and achieve your financial goals.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="preview-card-container">
          <div class="preview-stat-card">
            <span class="preview-card-lbl">Overview</span>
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
          <div class="form-header">
            <h2 class="auth-title">Create Your Account</h2>
            <p class="auth-subtitle">Fill in your details to get started</p>
          </div>

          @if (errorMessage) {
            <div class="alert alert-danger">{{ errorMessage }}</div>
          }

          @if (successMessage) {
            <div class="alert alert-success">{{ successMessage }}</div>
          }

          <form [formGroup]="signupForm" (ngSubmit)="onSignupSubmit()">
            <!-- First Name & Last Name Grid -->
            <div class="form-row">
              <div class="form-group flex-1">
                <div class="input-wrapper">
                  <span class="input-icon-left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </span>
                  <input type="text"
                         placeholder="First name"
                         class="form-control has-icon-left"
                         formControlName="firstName">
                </div>
              </div>

              <div class="form-group flex-1">
                <div class="input-wrapper">
                  <span class="input-icon-left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </span>
                  <input type="text"
                         placeholder="Last name"
                         class="form-control has-icon-left"
                         formControlName="lastName">
                </div>
              </div>
            </div>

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
                       placeholder="Enter your email address"
                       class="form-control has-icon-left"
                       formControlName="email">
              </div>
            </div>

            <!-- Mobile -->
            <div class="form-group">
              <div class="input-wrapper">
                <span class="input-icon-left">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                </span>
                <input type="tel"
                       placeholder="Enter your mobile number"
                       class="form-control has-icon-left"
                       formControlName="mobile">
              </div>
            </div>

            <!-- Password & Confirm Password Grid -->
            <div class="form-row">
              <div class="form-group flex-1">
                <div class="input-wrapper">
                  <span class="input-icon-left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                  </span>
                  <input [type]="showPassword ? 'text' : 'password'"
                         placeholder="Create a password"
                         class="form-control has-icon-left has-icon-right"
                         formControlName="password"
                         (input)="evaluatePassword()">
                  <button type="button"
                          class="input-icon-right"
                          (click)="showPassword = !showPassword">
                    <svg *ngIf="!showPassword" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <svg *ngIf="showPassword" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  </button>
                </div>
              </div>

              <div class="form-group flex-1">
                <div class="input-wrapper">
                  <span class="input-icon-left">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                  </span>
                  <input [type]="showConfirmPassword ? 'text' : 'password'"
                         placeholder="Confirm your password"
                         class="form-control has-icon-left has-icon-right"
                         formControlName="confirmPassword">
                  <button type="button"
                          class="input-icon-right"
                          (click)="showConfirmPassword = !showConfirmPassword">
                    <svg *ngIf="!showConfirmPassword" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <svg *ngIf="showConfirmPassword" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Password Requirements Checklist -->
            <div class="pwd-requirements">
              <span class="pwd-req-title">Password must contain:</span>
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
                  <span>1 special character</span>
                </div>
              </div>
            </div>

            <!-- Terms & Conditions -->
            <div class="form-group terms-group">
              <label class="terms-label">
                <input type="checkbox" formControlName="agreeTerms">
                <span>I agree to the <a href="javascript:void(0)">Terms of Service</a> and <a href="javascript:void(0)">Privacy Policy</a></span>
              </label>
            </div>

            <!-- Create Account Button -->
            <button type="submit"
                    class="btn btn-auth-submit"
                    [disabled]="signupForm.invalid || !signupForm.value.agreeTerms || loading">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="8.5" cy="7" r="4"></circle>
                <line x1="20" y1="8" x2="20" y2="14"></line>
                <line x1="23" y1="11" x2="17" y2="11"></line>
              </svg>
              <span>{{ loading ? 'Creating Account...' : 'Create Account' }}</span>
            </button>
          </form>

          <div class="divider">
            <span>or sign up with</span>
          </div>

          <!-- Social Buttons -->
          <div class="social-grid">
            <button type="button" class="btn-social" (click)="signupWithGoogle()">
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              Sign up with Google
            </button>

            <button type="button" class="btn-social">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.76 1.05-1.82.93-2.87-1 .04-2.19.67-2.88 1.48-.56.64-1.06 1.71-.92 2.74 1.11.08 2.24-.59 2.87-1.35z"/>
              </svg>
              Sign up with Apple
            </button>
          </div>

          <div class="auth-switch">
            <span>Already have an account? </span>
            <a routerLink="/login" class="switch-link">Log In</a>
          </div>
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
      padding: 40px;
      overflow-y: auto;
    }

    .form-container {
      width: 100%;
      max-width: 480px;
    }

    .form-header {
      margin-bottom: 24px;
    }

    .auth-title {
      font-size: 1.85rem;
      font-weight: 800;
      color: #0b1528;
      margin-bottom: 4px;
    }

    .auth-subtitle {
      font-size: 0.92rem;
      color: #64748b;
    }

    .form-row {
      display: flex;
      gap: 14px;
    }

    .flex-1 {
      flex: 1;
    }

    .pwd-requirements {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 12px 16px;
      margin-bottom: 18px;
    }

    .pwd-req-title {
      font-size: 0.78rem;
      font-weight: 700;
      color: #475569;
      display: block;
      margin-bottom: 8px;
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
      font-size: 0.76rem;
      color: #94a3b8;
    }

    .req-item.valid {
      color: #10b981;
      font-weight: 600;
    }

    .terms-group {
      margin-bottom: 20px;
    }

    .terms-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.82rem;
      color: #475569;
      cursor: pointer;
    }

    .terms-label a {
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
      margin: 20px 0;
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
      font-size: 0.84rem;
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
      margin-top: 24px;
      font-size: 0.88rem;
      color: #64748b;
    }

    .switch-link {
      color: #2563eb;
      text-decoration: none;
      font-weight: 700;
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

    .alert-success {
      background: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
    }

    @media (max-width: 1024px) {
      .hero-section {
        display: none;
      }
    }
  `]
})
export class SignupComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  public storage = inject(StorageService);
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
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      mobile: [''],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      agreeTerms: [false, Validators.requiredTrue]
    });
  }

  public evaluatePassword(): void {
    const pwd = this.signupForm.value.password || '';
    this.hasLength = pwd.length >= 8;
    this.hasUpper = /[A-Z]/.test(pwd);
    this.hasNumber = /[0-9]/.test(pwd);
    this.hasSpecial = /[@$!%*?&#]/.test(pwd);
  }

  public onSignupSubmit(): void {
    if (this.signupForm.invalid) return;

    const val = this.signupForm.value;
    if (val.password !== val.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const fullName = `${val.firstName} ${val.lastName}`.trim();
    this.authService.signup({ fullName, email: val.email.trim(), password: val.password }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.status === 'SUCCESS') {
          this.successMessage = 'Account created successfully! Default categories seeded. Please check your email to verify.';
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
    this.authService.getGoogleAuthUrl().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response?.url) {
          window.location.href = res.response.url;
        }
      },
      error: () => {
        this.errorMessage = 'Unable to initialize Google signup. Please try again.';
      }
    });
  }
}
