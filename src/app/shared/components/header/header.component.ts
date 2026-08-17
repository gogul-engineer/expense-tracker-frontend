import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StorageService } from '../../../core/services/storage.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="top-header">
      <!-- Greeting & User Context -->
      <div class="header-left">
        <div class="greeting-block">
          <h2 class="greeting-title">
            {{ getGreeting() }} <span class="wave">👋</span>
          </h2>
          <p class="greeting-subtitle">
            Welcome back, {{ storage.currentUser()?.fullName || 'Pushpanjali' }}
          </p>
        </div>
      </div>

      <!-- Search Bar -->
      <div class="header-search">
        <svg class="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input type="text"
               placeholder="Search transactions, budgets, insights..."
               class="search-input"
               (input)="onSearchInput($event)">
      </div>

      <!-- Actions & Profile Icons -->
      <div class="header-actions">
        <!-- Currency Selector -->
        <button class="action-btn currency-toggle" (click)="toggleCurrency()" title="Toggle Currency">
          <span class="currency-sym">{{ storage.currency() }}</span>
        </button>

        <!-- Notification Bell -->
        <div class="notification-wrapper">
          <button class="action-btn" title="Notifications">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            <span class="notification-badge">3</span>
          </button>
        </div>

        <!-- Quick Add Transaction Button -->
        <button class="btn-quick-add" (click)="openAddModal.emit()" title="Record new transaction">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>

        <!-- User Avatar Circle -->
        <div class="profile-avatar">
          {{ getUserInitials() }}
        </div>
      </div>
    </header>
  `,
  styles: [`
    .top-header {
      height: 80px;
      padding: 0 36px;
      background-color: var(--bg-app);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      border-bottom: 1px solid var(--border-light);
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .greeting-title {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 6px;
      line-height: 1.2;
    }

    .wave {
      display: inline-block;
      animation: waveAnimation 2s infinite;
      transform-origin: 70% 70%;
    }

    @keyframes waveAnimation {
      0% { transform: rotate(0deg); }
      10% { transform: rotate(14deg); }
      20% { transform: rotate(-8deg); }
      30% { transform: rotate(14deg); }
      40% { transform: rotate(-4deg); }
      50% { transform: rotate(10deg); }
      60% { transform: rotate(0deg); }
      100% { transform: rotate(0deg); }
    }

    .greeting-subtitle {
      font-size: 0.84rem;
      color: var(--text-muted);
      margin-top: 2px;
    }

    .header-search {
      position: relative;
      flex: 1;
      max-width: 440px;
      display: flex;
      align-items: center;
    }

    .search-icon {
      position: absolute;
      left: 14px;
      color: var(--text-light);
      pointer-events: none;
    }

    .search-input {
      width: 100%;
      height: 44px;
      padding: 8px 16px 8px 44px;
      border-radius: var(--radius-full);
      border: 1px solid var(--border-light);
      background-color: var(--bg-surface);
      font-size: 0.88rem;
      font-family: inherit;
      color: var(--text-main);
      outline: none;
      box-shadow: var(--shadow-subtle);
      transition: all 0.2s;
    }

    .search-input:focus {
      border-color: var(--brand-blue);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .action-btn {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: var(--bg-surface);
      border: 1px solid var(--border-light);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--text-secondary);
      box-shadow: var(--shadow-subtle);
      position: relative;
      transition: all 0.15s;
    }

    .action-btn:hover {
      background: var(--bg-surface-hover);
      color: var(--text-main);
      transform: translateY(-1px);
    }

    .currency-toggle {
      font-weight: 700;
      font-size: 1rem;
      color: #0b1329;
      background: #f8c050;
      border-color: #f8c050;
    }

    .notification-wrapper {
      position: relative;
    }

    .notification-badge {
      position: absolute;
      top: -2px;
      right: -2px;
      width: 18px;
      height: 18px;
      background-color: #ef4444;
      color: #ffffff;
      font-size: 0.68rem;
      font-weight: 700;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid var(--bg-surface);
    }

    .btn-quick-add {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background-color: #0b1329;
      color: #ffffff;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(11, 19, 41, 0.2);
      transition: all 0.2s;
    }

    .btn-quick-add:hover {
      background-color: #1e293b;
      transform: translateY(-1px);
    }

    .profile-avatar {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: #f8c050;
      color: #0b1329;
      font-weight: 800;
      font-size: 0.92rem;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(248, 192, 80, 0.3);
      cursor: pointer;
    }
  `]
})
export class HeaderComponent {
  public storage = inject(StorageService);

  @Output() openAddModal = new EventEmitter<void>();
  @Output() search = new EventEmitter<string>();

  public getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  public getUserInitials(): string {
    const name = this.storage.currentUser()?.fullName || 'Pushpanjali';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  }

  public toggleCurrency(): void {
    const current = this.storage.currency();
    this.storage.setCurrency(current === '₹' ? '$' : '₹');
  }

  public onSearchInput(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.search.emit(query);
  }
}
