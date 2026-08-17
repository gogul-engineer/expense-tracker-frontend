import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { StorageService } from '../../core/services/storage.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="profile-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">Profile & Settings</span>
      </div>

      <div class="page-header-row">
        <div>
          <h1 class="page-title">Account Profile & Preferences</h1>
          <p class="page-subtitle">Manage your personal information, display currency, and security settings.</p>
        </div>
      </div>

      <div class="profile-grid">
        <!-- User Info Card -->
        <div class="fin-card">
          <div class="user-hero">
            <div class="avatar-large">
              {{ getUserInitials() }}
            </div>
            <div class="user-hero-info">
              <h2 class="user-hero-name">{{ storage.currentUser()?.fullName || 'Pushpanjali' }}</h2>
              <p class="user-hero-email">{{ storage.currentUser()?.email || 'user@example.com' }}</p>
              <div class="role-badges mt-8">
                @for (role of storage.currentUser()?.roles || ['ROLE_USER']; track role) {
                  <span class="badge badge-info">{{ role.replace('ROLE_', '') }}</span>
                }
              </div>
            </div>
          </div>

          <div class="details-list mt-24">
            <div class="detail-row">
              <span class="detail-lbl">Authentication Method</span>
              <span class="detail-val">{{ storage.currentUser()?.authProvider || 'LOCAL' }}</span>
            </div>
            <div class="detail-row">
              <span class="detail-lbl">Session Token Status</span>
              <span class="badge badge-success">Active & Verified</span>
            </div>
          </div>
        </div>

        <!-- Preferences Card -->
        <div class="fin-card">
          <h3 class="card-title">Display Preferences</h3>

          <div class="form-group">
            <label class="form-label">Preferred Currency Symbol</label>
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

          <div class="danger-zone mt-32">
            <h4 class="danger-title">Sign Out Session</h4>
            <p class="danger-desc">End your active session and revoke authentication tokens.</p>
            <button class="btn btn-danger mt-12" (click)="logout()">
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-bottom: 8px;
    }

    .crumb-active {
      color: var(--text-main);
      font-weight: 600;
    }

    .page-header-row {
      margin-bottom: 24px;
    }

    .profile-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
    }

    .user-hero {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .avatar-large {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      background: #f8c050;
      color: #0b1329;
      font-size: 1.6rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(248, 192, 80, 0.3);
    }

    .user-hero-name {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--text-main);
    }

    .user-hero-email {
      font-size: 0.88rem;
      color: var(--text-muted);
    }

    .mt-8 {
      margin-top: 8px;
    }

    .mt-12 {
      margin-top: 12px;
    }

    .mt-24 {
      margin-top: 24px;
    }

    .mt-32 {
      margin-top: 32px;
    }

    .details-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
      border-top: 1px solid var(--border-light);
      padding-top: 20px;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.88rem;
    }

    .detail-lbl {
      color: var(--text-muted);
      font-weight: 600;
    }

    .detail-val {
      color: var(--text-main);
      font-weight: 700;
    }

    .card-title {
      font-size: 1.15rem;
      font-weight: 700;
      margin-bottom: 20px;
    }

    .currency-options {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-top: 8px;
    }

    .curr-btn {
      padding: 10px;
      border: 1px solid var(--border-light);
      background: #ffffff;
      border-radius: var(--radius-md);
      font-size: 0.88rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s;
    }

    .curr-btn.active {
      background: #0b1528;
      color: #ffffff;
      border-color: #0b1528;
    }

    .danger-zone {
      border-top: 1px solid var(--border-light);
      padding-top: 20px;
    }

    .danger-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: #991b1b;
    }

    .danger-desc {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-top: 2px;
    }

    @media (max-width: 900px) {
      .profile-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProfileComponent {
  public storage = inject(StorageService);
  private authService = inject(AuthService);
  private router = inject(Router);

  public getUserInitials(): string {
    const name = this.storage.currentUser()?.fullName || 'Pushpanjali';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  }

  public setCurrency(sym: string): void {
    this.storage.setCurrency(sym);
  }

  public logout(): void {
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => {
        this.storage.clear();
        this.router.navigate(['/login']);
      }
    });
  }
}
