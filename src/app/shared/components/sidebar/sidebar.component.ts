import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { StorageService } from '../../../core/services/storage.service';

interface NavItem {
  id: string;
  label: string;
  route: string;
  badge?: string;
  badgeType?: 'blue' | 'green' | 'amber';
  adminOnly?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar" [class.collapsed]="isCollapsed" [class.mobile-open]="isMobileOpen">
      <!-- Brand Logo & Name -->
      <div class="brand">
        <div class="brand-left">
          <div class="brand-logo-container" [title]="isCollapsed ? 'FinOps' : ''">
            <img src="logo.png" alt="FinOps Logo" class="brand-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'">
            <div class="brand-logo-fallback" style="display: none;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
            </div>
          </div>
          @if (!isCollapsed || isMobileOpen) {
            <div class="brand-info">
              <span class="brand-title">FinOps</span>
              <span class="brand-subtitle">Financial Intelligence</span>
            </div>
          }
        </div>

        <!-- Mobile Close Button -->
        <button type="button"
                class="btn-mobile-close"
                (click)="closeMobileSidebar.emit()"
                title="Close Navigation">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <!-- Navigation Menu -->
      <nav class="nav-menu">
        @for (item of filteredNavItems; track item.route) {
          <a [routerLink]="item.route"
             routerLinkActive="active"
             class="nav-item"
             [title]="isCollapsed && !isMobileOpen ? item.label : ''"
             (click)="onNavClick()">
            
            <span class="nav-icon">
              @switch (item.id) {
                @case ('dashboard') {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="7" height="9" rx="1"></rect>
                    <rect x="14" y="3" width="7" height="5" rx="1"></rect>
                    <rect x="14" y="12" width="7" height="9" rx="1"></rect>
                    <rect x="3" y="16" width="7" height="5" rx="1"></rect>
                  </svg>
                }
                @case ('transactions') {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M7 16V4m0 0L3 8m4-4l4 4m6 4v12m0 0l4-4m-4 4l-4-4"></path>
                  </svg>
                }
                @case ('categories') {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
                    <line x1="7" y1="7" x2="7.01" y2="7"></line>
                  </svg>
                }
                @case ('budgets') {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <circle cx="12" cy="12" r="6"></circle>
                    <circle cx="12" cy="12" r="2"></circle>
                  </svg>
                }
                @case ('spending-limits') {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                }
                @case ('analytics') {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="20" x2="18" y2="10"></line>
                    <line x1="12" y1="20" x2="12" y2="4"></line>
                    <line x1="6" y1="20" x2="6" y2="14"></line>
                  </svg>
                }
                @case ('reports') {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="12" y1="18" x2="12" y2="12"></line>
                    <polyline points="9 15 12 18 15 15"></polyline>
                  </svg>
                }
                @case ('ai-insights') {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                  </svg>
                }
                @case ('profile') {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                }
                @case ('admin') {
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                  </svg>
                }
              }
            </span>

            @if (!isCollapsed || isMobileOpen) {
              <span class="nav-label">{{ item.label }}</span>
              @if (item.badge) {
                <span class="nav-badge" [ngClass]="'badge-' + (item.badgeType || 'blue')">
                  {{ item.badge }}
                </span>
              }
            }
          </a>
        }
      </nav>

      <!-- Collapse Toggle Button at bottom (Desktop only) -->
      <div class="sidebar-bottom">
        <button type="button"
                class="btn-collapse-toggle"
                (click)="toggleCollapse.emit()"
                [title]="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'">
          <svg class="collapse-icon" [class.rotated]="isCollapsed" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          @if (!isCollapsed) {
            <span>Collapse Sidebar</span>
          }
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 250px;
      min-width: 250px;
      height: 100vh;
      position: sticky;
      top: 0;
      background-color: var(--sidebar-bg);
      display: flex;
      flex-direction: column;
      border-right: 1px solid var(--sidebar-border);
      z-index: 100;
      transition: width var(--transition-normal), min-width var(--transition-normal), transform var(--transition-normal);
      overflow: hidden;
    }

    .sidebar.collapsed {
      width: 72px;
      min-width: 72px;
    }

    .brand {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      height: 64px;
      border-bottom: 1px solid var(--sidebar-border);
      box-sizing: border-box;
    }

    .brand-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }

    .brand-logo-container {
      width: 36px;
      height: 36px;
      background: #ffffff;
      border-radius: var(--radius-md);
      padding: 3px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
    }

    .brand-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }

    .brand-logo-fallback {
      width: 100%;
      height: 100%;
      background: var(--brand-primary);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--radius-sm);
    }

    .brand-info {
      display: flex;
      flex-direction: column;
      min-width: 0;
      white-space: nowrap;
    }

    .brand-title {
      font-size: 1.15rem;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.02em;
      line-height: 1.2;
    }

    .brand-subtitle {
      font-size: 0.7rem;
      color: var(--sidebar-text);
      font-weight: 500;
    }

    .btn-mobile-close {
      display: none;
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      background: rgba(255, 255, 255, 0.08);
      border: none;
      color: #ffffff;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color var(--transition-fast);
    }

    .btn-mobile-close:hover {
      background: rgba(255, 255, 255, 0.16);
    }

    .nav-menu {
      flex: 1;
      padding: 14px 10px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      color: #cbd5e1;
      text-decoration: none;
      font-size: 0.88rem;
      font-weight: 500;
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);
      white-space: nowrap;
      height: 42px;
      box-sizing: border-box;
    }

    .sidebar.collapsed:not(.mobile-open) .nav-item {
      justify-content: center;
      padding: 10px 0;
    }

    .nav-item:hover {
      color: #ffffff;
      background-color: rgba(255, 255, 255, 0.08);
    }

    .nav-item.active {
      color: #ffffff;
      background-color: var(--brand-primary);
      font-weight: 600;
    }

    .nav-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      flex-shrink: 0;
      color: inherit;
    }

    .nav-icon svg {
      width: 18px;
      height: 18px;
      stroke: currentColor;
      display: block;
    }

    .nav-label {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .nav-badge {
      font-size: 0.68rem;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: var(--radius-full);
      line-height: 1;
    }

    .badge-blue {
      background-color: #3b82f6;
      color: #ffffff;
    }

    .badge-green {
      background-color: var(--color-success);
      color: #ffffff;
    }

    .badge-amber {
      background-color: var(--color-warning);
      color: #ffffff;
    }

    .sidebar-bottom {
      padding: 12px 10px;
      border-top: 1px solid var(--sidebar-border);
    }

    .btn-collapse-toggle {
      width: 100%;
      height: 40px;
      background: none;
      border: none;
      color: #cbd5e1;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 14px;
      border-radius: var(--radius-md);
      font-size: 0.84rem;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
      transition: all var(--transition-fast);
      font-family: inherit;
    }

    .sidebar.collapsed:not(.mobile-open) .btn-collapse-toggle {
      justify-content: center;
      padding: 0;
    }

    .btn-collapse-toggle:hover {
      background-color: rgba(255, 255, 255, 0.08);
      color: #ffffff;
    }

    .collapse-icon {
      transition: transform var(--transition-fast);
      flex-shrink: 0;
    }

    .collapse-icon.rotated {
      transform: rotate(180deg);
    }

    @media (max-width: 1024px) {
      .sidebar {
        position: fixed;
        top: 0;
        bottom: 0;
        left: 0;
        width: 270px;
        min-width: 270px;
        height: 100%;
        transform: translateX(-100%);
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        z-index: 1100;
      }
      .sidebar.mobile-open {
        transform: translateX(0);
        box-shadow: 0 0 50px rgba(0, 0, 0, 0.6);
      }
      .sidebar-bottom {
        display: none;
      }
      .btn-mobile-close {
        display: flex;
      }
    }
  `]
})
export class SidebarComponent {
  public storage = inject(StorageService);

  @Input() isCollapsed = false;
  @Input() isMobileOpen = false;
  @Output() toggleCollapse = new EventEmitter<void>();
  @Output() closeMobileSidebar = new EventEmitter<void>();

  public navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', route: '/dashboard' },
    { id: 'transactions', label: 'Transactions', route: '/transactions' },
    { id: 'categories', label: 'Categories', route: '/categories' },
    { id: 'budgets', label: 'Budgets', route: '/budget' },
    { id: 'spending-limits', label: 'Spending Limits', route: '/spending-limits', badge: 'Alerts', badgeType: 'amber' },
    { id: 'analytics', label: 'Analytics', route: '/analytics' },
    { id: 'reports', label: 'Reports', route: '/reports' },
    { id: 'ai-insights', label: 'AI Assistant', route: '/ai-insights', badge: 'AI', badgeType: 'green' },
    { id: 'profile', label: 'Profile', route: '/profile' },
    { id: 'admin', label: 'Admin Portal', route: '/admin', adminOnly: true, badge: 'Admin', badgeType: 'blue' }
  ];

  get filteredNavItems(): NavItem[] {
    const roles = this.storage.currentUser()?.roles || [];
    const isAdmin = roles.includes('ROLE_ADMIN') || roles.includes('ADMIN');
    return this.navItems.filter(item => !item.adminOnly || isAdmin);
  }

  public onNavClick(): void {
    this.closeMobileSidebar.emit();
  }
}
