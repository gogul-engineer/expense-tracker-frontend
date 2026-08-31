import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { StorageService } from '../../core/services/storage.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { UserProfileResponse } from '../../core/models/user.models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="profile-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">Profile & Account Settings</span>
      </div>

      <div class="page-header-row">
        <div>
          <h1 class="page-title">User Profile & Security</h1>
          <p class="page-subtitle">Manage your personal credentials, password, currency, and account preferences.</p>
        </div>
      </div>

      <div class="profile-grid">
        <!-- Left Column: User Summary & Edit Name Form -->
        <div class="profile-col">
          <!-- User Summary Card -->
          <div class="fin-card">
            <div class="user-hero">
              <div class="avatar-large">
                {{ getUserInitials() }}
              </div>
              <div class="user-hero-info">
                <h2 class="user-hero-name">{{ profile?.fullName || storage.currentUser()?.fullName || 'User' }}</h2>
                <p class="user-hero-email">{{ profile?.email || storage.currentUser()?.email || 'user@example.com' }}</p>
                <div class="role-badges mt-8">
                  @for (role of profile?.roles || storage.currentUser()?.roles || ['ROLE_USER']; track role) {
                    <span class="badge badge-info">{{ role.replace('ROLE_', '') }}</span>
                  }
                </div>
              </div>
            </div>

            <div class="details-list mt-20">
              <div class="detail-row">
                <span class="detail-lbl">Authentication Method</span>
                <span class="detail-val">{{ profile?.authProvider || 'LOCAL' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-lbl">Email Status</span>
                <span class="badge" [class.badge-success]="profile?.emailVerified" [class.badge-warning]="!profile?.emailVerified">
                  {{ profile?.emailVerified ? 'Verified' : 'Pending Verification' }}
                </span>
              </div>
              <div class="detail-row">
                <span class="detail-lbl">Member Since</span>
                <span class="detail-val">{{ formatDate(profile?.createdAt) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-lbl">Total Transactions</span>
                <span class="detail-val font-bold">{{ profile?.totalTransactions || 0 }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-lbl">Active Budgets</span>
                <span class="detail-val font-bold">{{ profile?.totalBudgets || 0 }}</span>
              </div>
            </div>
          </div>

          <!-- Edit Profile Info Form -->
          <div class="fin-card mt-20">
            <div class="card-header-clean">
              <h3 class="card-clean-title">Update Personal Information</h3>
            </div>

            <form [formGroup]="nameForm" (ngSubmit)="saveName()" novalidate>
              <div class="form-group">
                <label class="form-label">Full Name <span class="required-star">*</span></label>
                <input type="text"
                       class="form-control"
                       [class.is-invalid]="nameForm.get('fullName')?.touched && nameForm.get('fullName')?.invalid"
                       formControlName="fullName"
                       placeholder="Enter full name">
                @if (nameForm.get('fullName')?.touched && nameForm.get('fullName')?.errors) {
                  <span class="field-error">Full name must be between 2 and 100 characters</span>
                }
              </div>

              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email"
                       class="form-control bg-disabled"
                       [value]="profile?.email || storage.currentUser()?.email"
                       disabled
                       title="Email cannot be changed">
                <small class="form-hint">Email address is linked to your account authentication identity.</small>
              </div>

              <button type="submit" class="btn btn-primary btn-sm" [disabled]="nameForm.invalid || savingName">
                {{ savingName ? 'Saving...' : 'Save Profile Changes' }}
              </button>
            </form>
          </div>
        </div>

        <!-- Right Column: Change Password & Preferences -->
        <div class="profile-col">
          <!-- Change Password Form -->
          @if (profile?.authProvider === 'LOCAL' || !profile?.authProvider) {
            <div class="fin-card">
              <div class="card-header-clean">
                <div>
                  <h3 class="card-clean-title">Change Password</h3>
                  <p class="card-clean-sub">Ensure your account uses a strong password with symbols and numbers.</p>
                </div>
              </div>

              <form [formGroup]="passwordForm" (ngSubmit)="savePassword()" novalidate>
                <div class="form-group">
                  <label class="form-label">Current Password <span class="required-star">*</span></label>
                  <input type="password"
                         class="form-control"
                         [class.is-invalid]="passwordForm.get('currentPassword')?.touched && passwordForm.get('currentPassword')?.invalid"
                         formControlName="currentPassword"
                         placeholder="••••••••">
                  @if (passwordForm.get('currentPassword')?.touched && passwordForm.get('currentPassword')?.errors) {
                    <span class="field-error">Current password is required</span>
                  }
                </div>

                <div class="form-group">
                  <label class="form-label">New Password <span class="required-star">*</span></label>
                  <input type="password"
                         class="form-control"
                         [class.is-invalid]="passwordForm.get('newPassword')?.touched && passwordForm.get('newPassword')?.invalid"
                         formControlName="newPassword"
                         placeholder="Minimum 8 characters with upper, lower, digit & special">
                  @if (passwordForm.get('newPassword')?.touched && passwordForm.get('newPassword')?.errors) {
                    <span class="field-error">Password must contain at least 8 characters, uppercase, lowercase, digit, and special character</span>
                  }
                </div>

                <div class="form-group">
                  <label class="form-label">Confirm New Password <span class="required-star">*</span></label>
                  <input type="password"
                         class="form-control"
                         [class.is-invalid]="passwordForm.get('confirmNewPassword')?.touched && (passwordForm.get('confirmNewPassword')?.invalid || passwordForm.value.newPassword !== passwordForm.value.confirmNewPassword)"
                         formControlName="confirmNewPassword"
                         placeholder="••••••••">
                  @if (passwordForm.get('confirmNewPassword')?.touched && passwordForm.value.newPassword !== passwordForm.value.confirmNewPassword) {
                    <span class="field-error">Passwords do not match</span>
                  }
                </div>

                <button type="submit" class="btn btn-primary btn-sm" [disabled]="passwordForm.invalid || passwordForm.value.newPassword !== passwordForm.value.confirmNewPassword || savingPassword">
                  {{ savingPassword ? 'Updating Password...' : 'Change Password' }}
                </button>
              </form>
            </div>
          }

          <!-- Display & App Preferences -->
          <div class="fin-card" [class.mt-20]="profile?.authProvider === 'LOCAL' || !profile?.authProvider">
            <div class="card-header-clean">
              <h3 class="card-clean-title">Display Preferences</h3>
            </div>

            <div class="form-group">
              <label class="form-label">Currency Symbol</label>
              <div class="currency-options">
                <button type="button"
                        class="curr-btn"
                        [class.active]="storage.currency() === '₹'"
                        (click)="setCurrency('₹')">
                  ₹ INR
                </button>
                <button type="button"
                        class="curr-btn"
                        [class.active]="storage.currency() === '$'"
                        (click)="setCurrency('$')">
                  $ USD
                </button>
                <button type="button"
                        class="curr-btn"
                        [class.active]="storage.currency() === '€'"
                        (click)="setCurrency('€')">
                  € EUR
                </button>
                <button type="button"
                        class="curr-btn"
                        [class.active]="storage.currency() === '£'"
                        (click)="setCurrency('£')">
                  £ GBP
                </button>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Application Theme</label>
              <div class="theme-options">
                <button type="button"
                        class="theme-btn"
                        [class.active]="storage.theme() === 'light'"
                        (click)="storage.setTheme('light')">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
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
                  <span>Light Mode</span>
                </button>
                <button type="button"
                        class="theme-btn"
                        [class.active]="storage.theme() === 'dark'"
                        (click)="storage.setTheme('dark')">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                  </svg>
                  <span>Dark Mode</span>
                </button>
              </div>
            </div>

            <div class="danger-zone mt-24">
              <h4 class="danger-title">Sign Out Session</h4>
              <p class="danger-desc">End your active session on this device.</p>
              <button type="button" class="btn btn-danger btn-sm mt-10" (click)="logout()">
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-page {
      display: flex;
      flex-direction: column;
    }

    .profile-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    .profile-col {
      display: flex;
      flex-direction: column;
    }

    .mt-20 {
      margin-top: 20px;
    }

    .mt-24 {
      margin-top: 24px;
    }

    .mt-10 {
      margin-top: 10px;
    }

    .mt-8 {
      margin-top: 8px;
    }

    .user-hero {
      display: flex;
      align-items: center;
      gap: 18px;
    }

    .avatar-large {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--brand-primary);
      color: #ffffff;
      font-size: 1.5rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(26, 115, 232, 0.3);
      flex-shrink: 0;
    }

    .user-hero-info {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .user-hero-name {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--text-main);
      line-height: 1.2;
    }

    .user-hero-email {
      font-size: 0.84rem;
      color: var(--text-muted);
    }

    .role-badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }

    .details-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      border-top: 1px solid var(--border-light);
      padding-top: 18px;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.85rem;
    }

    .detail-lbl {
      color: var(--text-muted);
      font-weight: 500;
    }

    .detail-val {
      color: var(--text-main);
      font-weight: 600;
    }

    .font-bold {
      font-weight: 700;
    }

    .bg-disabled {
      background-color: var(--bg-surface-subtle) !important;
      opacity: 0.8;
      cursor: not-allowed;
    }

    .currency-options {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }

    .curr-btn {
      padding: 8px;
      border: 1px solid var(--border-input);
      background: var(--bg-surface);
      border-radius: var(--radius-md);
      font-size: 0.84rem;
      font-weight: 700;
      color: var(--text-main);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .curr-btn.active {
      background: var(--brand-primary);
      color: #ffffff;
      border-color: var(--brand-primary);
      box-shadow: 0 2px 6px rgba(26, 115, 232, 0.25);
    }

    .theme-options {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .theme-btn {
      padding: 9px 14px;
      border: 1px solid var(--border-input);
      background: var(--bg-surface);
      border-radius: var(--radius-md);
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .theme-btn.active {
      background: var(--brand-primary-subtle);
      color: var(--brand-primary);
      border-color: var(--brand-primary);
    }

    .danger-zone {
      border-top: 1px solid var(--border-light);
      padding-top: 18px;
    }

    .danger-title {
      font-size: 0.92rem;
      font-weight: 700;
      color: var(--color-danger);
    }

    .danger-desc {
      font-size: 0.78rem;
      color: var(--text-muted);
      margin-top: 2px;
    }

    @media (max-width: 900px) {
      .profile-grid {
        grid-template-columns: 1fr;
        gap: 16px;
      }
    }

    @media (max-width: 480px) {
      .currency-options {
        grid-template-columns: 1fr 1fr;
      }
      .user-hero {
        flex-direction: column;
        text-align: center;
      }
      .role-badges {
        justify-content: center;
      }
    }
  `]
})
export class ProfileComponent implements OnInit {
  private userService = inject(UserService);
  private authService = inject(AuthService);
  public storage = inject(StorageService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  public profile: UserProfileResponse | null = null;
  public nameForm!: FormGroup;
  public passwordForm!: FormGroup;

  public savingName = false;
  public savingPassword = false;

  ngOnInit(): void {
    this.initForms();
    this.loadProfile();
  }

  private initForms(): void {
    this.nameForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]]
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern('^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!]).{8,}$')
        ]
      ],
      confirmNewPassword: ['', Validators.required]
    });
  }

  public loadProfile(): void {
    this.userService.getProfile().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.profile = res.response;
          this.nameForm.patchValue({ fullName: res.response.fullName });
          // Also sync with StorageService
          this.storage.setUser({
            email: res.response.email,
            fullName: res.response.fullName,
            roles: res.response.roles,
            authProvider: res.response.authProvider
          });
        }
      }
    });
  }

  public saveName(): void {
    if (this.nameForm.invalid) {
      this.nameForm.markAllAsTouched();
      return;
    }

    this.savingName = true;
    const fullName = this.nameForm.value.fullName.trim();

    this.userService.updateProfile({ fullName }).subscribe({
      next: (res) => {
        this.savingName = false;
        this.toast.success('Profile updated successfully!');
        if (res.response) {
          this.profile = res.response;
          this.storage.setUser({
            email: res.response.email,
            fullName: res.response.fullName,
            roles: res.response.roles,
            authProvider: res.response.authProvider
          });
        }
      },
      error: (err) => {
        this.savingName = false;
        this.toast.error(err?.error?.message || 'Failed to update profile.');
      }
    });
  }

  public savePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const val = this.passwordForm.value;
    if (val.newPassword !== val.confirmNewPassword) {
      this.toast.error('Passwords do not match.');
      return;
    }

    this.savingPassword = true;
    this.userService.changePassword({
      currentPassword: val.currentPassword,
      newPassword: val.newPassword
    }).subscribe({
      next: (res) => {
        this.savingPassword = false;
        this.toast.success(res.message || 'Password changed successfully!');
        this.passwordForm.reset();
      },
      error: (err) => {
        this.savingPassword = false;
        this.toast.error(err?.error?.message || 'Failed to change password.');
      }
    });
  }

  public getUserInitials(): string {
    const name = this.profile?.fullName || this.storage.currentUser()?.fullName || 'User';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  }

  public setCurrency(sym: string): void {
    this.storage.setCurrency(sym);
    this.toast.info(`Display currency set to ${sym}`);
  }

  public formatDate(dtStr?: string): string {
    if (!dtStr) return '—';
    return new Date(dtStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  public logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.toast.info('Signed out successfully.');
        this.router.navigate(['/login']);
      },
      error: () => {
        this.storage.clear();
        this.router.navigate(['/login']);
      }
    });
  }
}
