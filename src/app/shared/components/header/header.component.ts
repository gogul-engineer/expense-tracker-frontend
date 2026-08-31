import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { StorageService } from '../../../core/services/storage.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="topbar">
      <!-- Left: Sidebar Collapse Toggle & Global Search -->
      <div class="topbar-left">
        <button type="button"
                class="btn-icon-topbar"
                (click)="toggleSidebar.emit()"
                [title]="isSidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>

        <div class="topbar-search">
          <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text"
                 placeholder="Search transactions, budgets, insights..."
                 class="search-input"
                 (input)="onSearchInput($event)">
        </div>
      </div>

      <!-- Right: Currency, Theme Switcher, Quick Add, Notifications, Profile Avatar Dropdown -->
      <div class="topbar-right">
        <!-- Currency Selector Pill -->
        <button type="button" class="btn-topbar-pill" (click)="toggleCurrency()" title="Toggle display currency">
          <span class="pill-sym">{{ storage.currency() }}</span>
          <span class="pill-text">{{ storage.currency() === '₹' ? 'INR' : 'USD' }}</span>
        </button>

        <!-- Theme Toggle Button -->
        <button type="button"
                class="btn-icon-topbar"
                (click)="storage.toggleTheme()"
                [title]="storage.theme() === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'">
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

        <!-- Notification Bell Dropdown -->
        <div class="dropdown-container">
          <button type="button"
                  class="btn-icon-topbar"
                  (click)="showNotifications = !showNotifications; showUserMenu = false"
                  title="Notifications">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            <span class="notification-badge-dot"></span>
          </button>

          @if (showNotifications) {
            <div class="dropdown-menu notifications-menu">
              <div class="dropdown-header">
                <span class="dropdown-title">Notifications</span>
                <span class="badge badge-info">Real-time</span>
              </div>
              <div class="notifications-list">
                <div class="notification-item">
                  <span class="notif-dot notif-blue"></span>
                  <div class="notif-content">
                    <p class="notif-title">Welcome to FinOps</p>
                    <span class="notif-time">Just now</span>
                  </div>
                </div>
                <div class="notification-item">
                  <span class="notif-dot notif-green"></span>
                  <div class="notif-content">
                    <p class="notif-title">20 Default Categories seeded</p>
                    <span class="notif-time">Account setup</span>
                  </div>
                </div>
                <div class="notification-item">
                  <span class="notif-dot notif-amber"></span>
                  <div class="notif-content">
                    <p class="notif-title">Spending limits configured</p>
                    <span class="notif-time">Active tracking</span>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>

        <!-- User Profile Avatar & Dropdown -->
        <div class="dropdown-container">
          <button type="button"
                  class="profile-avatar-btn"
                  (click)="showUserMenu = !showUserMenu; showNotifications = false"
                  [title]="storage.currentUser()?.fullName || 'User Profile'">
            {{ getUserInitials() }}
          </button>

          @if (showUserMenu) {
            <div class="dropdown-menu user-dropdown">
              <div class="user-dropdown-header">
                <div class="avatar-large-subtle">{{ getUserInitials() }}</div>
                <div class="user-meta">
                  <strong class="user-fullname">{{ storage.currentUser()?.fullName || 'Personal Account' }}</strong>
                  <span class="user-email-text">{{ storage.currentUser()?.email || 'user@example.com' }}</span>
                  <div class="user-roles-list">
                    @for (role of storage.currentUser()?.roles || ['ROLE_USER']; track role) {
                      <span class="badge badge-info">{{ role.replace('ROLE_', '') }}</span>
                    }
                  </div>
                </div>
              </div>

              <div class="dropdown-divider"></div>

              <a routerLink="/profile" class="dropdown-item" (click)="showUserMenu = false">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <span>My Profile & Settings</span>
              </a>

              @if (isAdmin()) {
                <a routerLink="/admin" class="dropdown-item" (click)="showUserMenu = false">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  </svg>
                  <span>Admin Management</span>
                </a>
              }

              <div class="dropdown-divider"></div>

              <button type="button" class="dropdown-item item-logout" (click)="logout()">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
                <span>Sign Out</span>
              </button>
            </div>
          }
        </div>
      </div>
    </header>
  `,
  styles: [`
    .topbar {
      height: 64px;
      padding: 0 28px;
      background-color: var(--header-bg);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      border-bottom: 1px solid var(--header-border);
      position: sticky;
      top: 0;
      z-index: 50;
      transition: background-color var(--transition-fast), border-color var(--transition-fast);
    }

    .topbar-left {
      display: flex;
      align-items: center;
      gap: 16px;
      flex: 1;
      max-width: 480px;
    }

    .topbar-search {
      position: relative;
      flex: 1;
      display: flex;
      align-items: center;
    }

    .search-icon {
      position: absolute;
      left: 12px;
      color: var(--text-light);
      pointer-events: none;
    }

    .search-input {
      width: 100%;
      height: 38px;
      padding: 6px 14px 6px 38px;
      border-radius: var(--radius-full);
      border: 1px solid var(--border-light);
      background-color: var(--bg-surface-subtle);
      font-size: 0.85rem;
      font-family: inherit;
      color: var(--text-main);
      outline: none;
      transition: all var(--transition-fast);
    }

    .search-input:focus {
      background-color: var(--bg-surface);
      border-color: var(--brand-primary);
      box-shadow: 0 0 0 3px rgba(26, 115, 232, 0.15);
    }

    .topbar-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .btn-icon-topbar {
      width: 38px;
      height: 38px;
      border-radius: var(--radius-full);
      background: var(--bg-surface);
      border: 1px solid var(--border-light);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--text-secondary);
      box-shadow: var(--shadow-subtle);
      position: relative;
      transition: all var(--transition-fast);
    }

    .btn-icon-topbar:hover {
      background: var(--bg-surface-hover);
      color: var(--text-main);
    }

    .btn-topbar-pill {
      height: 36px;
      padding: 0 12px;
      border-radius: var(--radius-full);
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-light);
      display: flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--text-secondary);
      transition: all var(--transition-fast);
    }

    .btn-topbar-pill:hover {
      background: var(--bg-surface-hover);
      color: var(--text-main);
    }

    .pill-sym {
      color: var(--brand-primary);
      font-size: 0.95rem;
    }

    .notification-badge-dot {
      position: absolute;
      top: 9px;
      right: 9px;
      width: 8px;
      height: 8px;
      background-color: var(--color-danger);
      border-radius: 50%;
    }

    .profile-avatar-btn {
      width: 38px;
      height: 38px;
      border-radius: var(--radius-full);
      background: var(--brand-primary);
      color: #ffffff;
      font-weight: 700;
      font-size: 0.85rem;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 2px 8px rgba(26, 115, 232, 0.3);
      transition: transform var(--transition-fast);
    }

    .profile-avatar-btn:hover {
      transform: scale(1.05);
    }

    .dropdown-container {
      position: relative;
    }

    .dropdown-menu {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      background: var(--bg-surface);
      border: 1px solid var(--border-card);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-dropdown);
      z-index: 100;
      animation: modalPop 0.18s ease-out;
    }

    .notifications-menu {
      width: 300px;
      max-width: calc(100vw - 24px);
      padding: 12px 0;
    }

    .user-dropdown {
      width: 260px;
      max-width: calc(100vw - 24px);
      padding: 12px 0;
    }

    @media (max-width: 768px) {
      .topbar {
        padding: 0 14px;
        height: 58px;
      }
      .topbar-search {
        display: none;
      }
      .topbar-right {
        gap: 8px;
      }
      .btn-icon-topbar {
        width: 34px;
        height: 34px;
      }
      .btn-topbar-pill {
        height: 32px;
        padding: 0 8px;
        font-size: 0.76rem;
      }
      .profile-avatar-btn {
        width: 34px;
        height: 34px;
        font-size: 0.78rem;
      }
    }

    @media (max-width: 420px) {
      .topbar {
        padding: 0 10px;
      }
      .btn-topbar-pill .pill-text {
        display: none;
      }
      .btn-topbar-pill {
        padding: 0 10px;
      }
    }

    .dropdown-header {
      padding: 6px 16px 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid var(--border-light);
    }

    .dropdown-title {
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .notifications-list {
      display: flex;
      flex-direction: column;
    }

    .notification-item {
      padding: 10px 16px;
      display: flex;
      align-items: flex-start;
      gap: 10px;
      transition: background-color var(--transition-fast);
    }

    .notification-item:hover {
      background-color: var(--bg-surface-subtle);
    }

    .notif-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-top: 5px;
      flex-shrink: 0;
    }

    .notif-blue { background-color: var(--brand-primary); }
    .notif-green { background-color: var(--color-success); }
    .notif-amber { background-color: var(--color-warning); }

    .notif-title {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-main);
    }

    .notif-time {
      font-size: 0.72rem;
      color: var(--text-muted);
    }

    .user-dropdown {
      width: 260px;
      padding: 12px 0;
    }

    .user-dropdown-header {
      padding: 6px 16px 12px;
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .avatar-large-subtle {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--brand-primary-subtle);
      color: var(--brand-primary);
      font-weight: 800;
      font-size: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .user-meta {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .user-fullname {
      font-size: 0.9rem;
      color: var(--text-main);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-email-text {
      font-size: 0.76rem;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-roles-list {
      display: flex;
      gap: 4px;
      margin-top: 4px;
    }

    .dropdown-divider {
      height: 1px;
      background-color: var(--border-light);
      margin: 6px 0;
    }

    .dropdown-item {
      padding: 9px 16px;
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.84rem;
      font-weight: 500;
      color: var(--text-secondary);
      text-decoration: none;
      background: none;
      border: none;
      width: 100%;
      text-align: left;
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .dropdown-item:hover {
      background-color: var(--bg-surface-subtle);
      color: var(--text-main);
    }

    .item-logout {
      color: var(--color-danger);
    }

    .item-logout:hover {
      background-color: var(--color-danger-bg);
      color: var(--color-danger-text);
    }

    @media (max-width: 768px) {
      .topbar {
        padding: 0 16px;
      }
      .topbar-search {
        display: none;
      }
    }
  `]
})
export class HeaderComponent {
  public storage = inject(StorageService);
  private authService = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  @Input() isSidebarCollapsed = false;
  @Output() toggleSidebar = new EventEmitter<void>();
  @Output() openAddModal = new EventEmitter<void>();
  @Output() search = new EventEmitter<string>();

  public showNotifications = false;
  public showUserMenu = false;

  public getUserInitials(): string {
    const name = this.storage.currentUser()?.fullName || 'User';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }

  public isAdmin(): boolean {
    const roles = this.storage.currentUser()?.roles || [];
    return roles.includes('ROLE_ADMIN') || roles.includes('ADMIN');
  }

  public toggleCurrency(): void {
    const current = this.storage.currency();
    const next = current === '₹' ? '$' : '₹';
    this.storage.setCurrency(next);
    this.toast.info(`Currency switched to ${next === '₹' ? 'INR (₹)' : 'USD ($)'}`);
  }

  public onSearchInput(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.search.emit(query);
  }

  public logout(): void {
    this.showUserMenu = false;
    this.authService.logout().subscribe({
      next: () => {
        this.toast.info('You have signed out.');
        this.router.navigate(['/login']);
      },
      error: () => {
        this.storage.clear();
        this.router.navigate(['/login']);
      }
    });
  }
}
