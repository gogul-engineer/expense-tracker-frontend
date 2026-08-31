import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';
import { StorageService } from '../../core/services/storage.service';
import { ToastService } from '../../core/services/toast.service';
import { AdminStatsResponse, UserSummary } from '../../core/models/user.models';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-page">
      <!-- Breadcrumb -->
      <div class="breadcrumb">
        <span class="crumb-root">Home</span>
        <span class="crumb-sep">/</span>
        <span class="crumb-active">Admin Operations</span>
      </div>

      <!-- Page Header -->
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Platform Administration</h1>
          <p class="page-subtitle">System-wide metrics, user accounts management, security roles, and access controls.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" (click)="loadAllData()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="23 4 23 10 17 10"></polyline>
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
          </svg>
          <span>Refresh Data</span>
        </button>
      </div>

      <!-- System Statistics Grid -->
      <div class="stats-grid">
        <div class="fin-card metric-item">
          <div class="metric-icon-box blue-box">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <div>
            <span class="metric-lbl">Total Registered Users</span>
            <h3 class="metric-val">{{ stats?.totalUsers || 0 }}</h3>
          </div>
        </div>

        <div class="fin-card metric-item">
          <div class="metric-icon-box green-box">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <div>
            <span class="metric-lbl">Active Users</span>
            <h3 class="metric-val text-success">{{ stats?.activeUsers || 0 }}</h3>
          </div>
        </div>

        <div class="fin-card metric-item">
          <div class="metric-icon-box amber-box">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="5" width="20" height="14" rx="2"></rect>
              <line x1="2" y1="10" x2="22" y2="10"></line>
            </svg>
          </div>
          <div>
            <span class="metric-lbl">Total Transactions Volume</span>
            <h3 class="metric-val">{{ storage.currency() }}{{ stats?.totalVolume || 0 }}</h3>
          </div>
        </div>

        <div class="fin-card metric-item">
          <div class="metric-icon-box purple-box">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            </svg>
          </div>
          <div>
            <span class="metric-lbl">Budgets & Categories</span>
            <h3 class="metric-val">{{ (stats?.totalBudgets || 0) }} / {{ (stats?.totalCategories || 0) }}</h3>
          </div>
        </div>
      </div>

      <!-- Users Management Table Card -->
      <div class="fin-card mt-24">
        <div class="card-header-clean">
          <div>
            <h3 class="card-clean-title">Registered Accounts</h3>
            <p class="card-clean-sub">Manage user authentication credentials, permissions, and status</p>
          </div>

          <div class="search-user-box">
            <input type="text"
                   placeholder="Filter users..."
                   class="form-control user-search-input"
                   [(ngModel)]="userSearchQuery"
                   (ngModelChange)="applyUserFilter()">
          </div>
        </div>

        <div class="table-responsive">
          <table class="fin-table">
            <thead>
              <tr>
                <th>User Details</th>
                <th>Auth Provider</th>
                <th>Email Verified</th>
                <th>Roles</th>
                <th>Account Status</th>
                <th>Joined</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @if (loadingUsers) {
                <tr>
                  <td colspan="7" class="text-center py-24 text-muted">Loading user accounts...</td>
                </tr>
              } @else if (filteredUsers.length > 0) {
                @for (user of filteredUsers; track user.id) {
                  <tr>
                    <td class="cell-main">
                      <div class="user-cell">
                        <div class="avatar-circle">{{ user.fullName.slice(0, 2).toUpperCase() }}</div>
                        <div>
                          <strong class="user-row-name">{{ user.fullName }}</strong>
                          <span class="user-row-email">{{ user.email }}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="badge badge-info">{{ user.authProvider }}</span>
                    </td>
                    <td>
                      <span class="badge" [class.badge-success]="user.emailVerified" [class.badge-warning]="!user.emailVerified">
                        {{ user.emailVerified ? 'Verified' : 'Pending' }}
                      </span>
                    </td>
                    <td>
                      <div class="roles-tags">
                        @for (role of user.roles; track role) {
                          <span class="badge" [class.badge-primary-role]="role.includes('ADMIN')" [class.badge-neutral]="!role.includes('ADMIN')">
                            {{ role.replace('ROLE_', '') }}
                          </span>
                        }
                      </div>
                    </td>
                    <td>
                      <span class="badge" [class.badge-success]="user.active" [class.badge-danger]="!user.active">
                        {{ user.active ? 'Active' : 'Disabled' }}
                      </span>
                    </td>
                    <td class="cell-muted">{{ formatDate(user.createdAt) }}</td>
                    <td class="text-right">
                      <div class="admin-actions">
                        <button type="button"
                                class="btn btn-outline btn-sm"
                                (click)="openRoleModal(user)"
                                title="Edit Roles">
                          Roles
                        </button>
                        <button type="button"
                                class="btn btn-sm"
                                [class.btn-danger]="user.active"
                                [class.btn-success]="!user.active"
                                (click)="toggleUserStatus(user)">
                          {{ user.active ? 'Disable' : 'Enable' }}
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              } @else {
                <tr>
                  <td colspan="7" class="text-center py-24 text-muted">No users found matching query.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Pagination Controls -->
        <div class="pagination-bar">
          <span class="page-info">Showing page {{ currentPage + 1 }} of {{ totalPages || 1 }}</span>
          <div class="page-btns">
            <button type="button"
                    class="btn btn-secondary btn-sm"
                    [disabled]="currentPage === 0"
                    (click)="changePage(currentPage - 1)">
              Previous
            </button>
            <button type="button"
                    class="btn btn-secondary btn-sm"
                    [disabled]="currentPage >= totalPages - 1"
                    (click)="changePage(currentPage + 1)">
              Next
            </button>
          </div>
        </div>
      </div>

      <!-- Role Assignment Modal -->
      @if (showRoleModal && selectedUser) {
        <div class="modal-backdrop" (click)="showRoleModal = false">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3 class="modal-title">Edit Roles for {{ selectedUser.fullName }}</h3>
              <button type="button" class="btn-icon" (click)="showRoleModal = false">✕</button>
            </div>

            <div class="modal-body">
              <p class="modal-desc mb-16">Select security roles assigned to this account:</p>

              <div class="roles-checklist">
                <label class="role-check-item">
                  <input type="checkbox" [(ngModel)]="hasRoleUser">
                  <div>
                    <strong>ROLE_USER</strong>
                    <span class="role-desc">Standard access to transactions, budgets, limits, and AI insights.</span>
                  </div>
                </label>

                <label class="role-check-item">
                  <input type="checkbox" [(ngModel)]="hasRoleAdmin">
                  <div>
                    <strong>ROLE_ADMIN</strong>
                    <span class="role-desc">Administrative access to platform stats, role assignment, and user management.</span>
                  </div>
                </label>
              </div>

              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="showRoleModal = false">Cancel</button>
                <button type="button" class="btn btn-primary" (click)="saveUserRoles()" [disabled]="savingRole">
                  {{ savingRole ? 'Saving...' : 'Save Roles' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-page {
      display: flex;
      flex-direction: column;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }

    .metric-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 18px 20px;
    }

    .metric-icon-box {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .blue-box { background: rgba(26, 115, 232, 0.12); color: var(--brand-primary); }
    .green-box { background: rgba(22, 163, 74, 0.12); color: var(--color-success); }
    .amber-box { background: rgba(217, 119, 6, 0.12); color: var(--color-warning); }
    .purple-box { background: rgba(147, 51, 234, 0.12); color: #9333ea; }

    .metric-lbl {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-muted);
      display: block;
      margin-bottom: 2px;
    }

    .metric-val {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--text-main);
      line-height: 1.1;
    }

    .mt-24 {
      margin-top: 24px;
    }

    .search-user-box {
      width: 240px;
    }

    .user-search-input {
      height: 36px;
      font-size: 0.84rem;
    }

    .user-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .avatar-circle {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: var(--brand-primary-subtle);
      color: var(--brand-primary);
      font-weight: 700;
      font-size: 0.8rem;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .user-row-name {
      display: block;
      color: var(--text-main);
      font-size: 0.88rem;
    }

    .user-row-email {
      display: block;
      color: var(--text-muted);
      font-size: 0.76rem;
    }

    .roles-tags {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .badge-primary-role {
      background-color: var(--brand-primary-subtle);
      color: var(--brand-primary-subtle-text);
      font-weight: 700;
    }

    .admin-actions {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .pagination-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 4px 4px;
      border-top: 1px solid var(--border-light);
      margin-top: 14px;
    }

    .page-info {
      font-size: 0.82rem;
      color: var(--text-muted);
    }

    .page-btns {
      display: flex;
      gap: 8px;
    }

    .mb-16 {
      margin-bottom: 16px;
    }

    .roles-checklist {
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin-bottom: 24px;
    }

    .role-check-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      cursor: pointer;
      background: var(--bg-surface-subtle);
    }

    .role-check-item input {
      margin-top: 3px;
    }

    .role-check-item strong {
      display: block;
      color: var(--text-main);
      font-size: 0.88rem;
    }

    .role-desc {
      display: block;
      color: var(--text-muted);
      font-size: 0.78rem;
      margin-top: 2px;
    }

    .py-24 {
      padding-top: 24px;
      padding-bottom: 24px;
    }

    .text-center {
      text-align: center;
    }

    .text-right {
      text-align: right;
    }

    @media (max-width: 1100px) {
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 640px) {
      .stats-grid {
        grid-template-columns: 1fr;
        gap: 12px;
      }
      .pagination-bar {
        flex-direction: column;
        gap: 10px;
        align-items: center;
      }
    }
  `]
})
export class AdminComponent implements OnInit {
  private adminService = inject(AdminService);
  public storage = inject(StorageService);
  private toast = inject(ToastService);

  public stats: AdminStatsResponse | null = null;
  public users: UserSummary[] = [];
  public filteredUsers: UserSummary[] = [];
  public loadingUsers = false;
  public userSearchQuery = '';

  public currentPage = 0;
  public totalPages = 0;

  // Role Modal
  public showRoleModal = false;
  public selectedUser: UserSummary | null = null;
  public hasRoleUser = true;
  public hasRoleAdmin = false;
  public savingRole = false;

  ngOnInit(): void {
    this.loadAllData();
  }

  public loadAllData(): void {
    this.loadStats();
    this.loadUsers(this.currentPage);
  }

  public loadStats(): void {
    this.adminService.getSystemStats().subscribe({
      next: (res) => {
        if (res.status === 'SUCCESS' && res.response) {
          this.stats = res.response;
        }
      }
    });
  }

  public loadUsers(page: number): void {
    this.loadingUsers = true;
    this.adminService.getUsers(page, 15).subscribe({
      next: (res) => {
        this.loadingUsers = false;
        if (res.status === 'SUCCESS' && res.response) {
          this.users = res.response.content;
          this.currentPage = res.response.number;
          this.totalPages = res.response.totalPages;
          this.applyUserFilter();
        }
      },
      error: (err) => {
        this.loadingUsers = false;
        this.toast.error(err?.error?.message || 'Failed to load user accounts.');
      }
    });
  }

  public applyUserFilter(): void {
    if (!this.userSearchQuery.trim()) {
      this.filteredUsers = [...this.users];
      return;
    }
    const q = this.userSearchQuery.toLowerCase();
    this.filteredUsers = this.users.filter(u =>
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  }

  public changePage(page: number): void {
    this.loadUsers(page);
  }

  public toggleUserStatus(user: UserSummary): void {
    const nextStatus = !user.active;
    const actionName = nextStatus ? 'enable' : 'disable';

    if (confirm(`Are you sure you want to ${actionName} account for ${user.fullName}?`)) {
      this.adminService.updateUserStatus(user.id, nextStatus).subscribe({
        next: (res) => {
          this.toast.success(res.message || `User account ${actionName}d.`);
          user.active = nextStatus;
          this.loadStats();
        },
        error: (err) => {
          this.toast.error(err?.error?.message || `Failed to ${actionName} user.`);
        }
      });
    }
  }

  public openRoleModal(user: UserSummary): void {
    this.selectedUser = user;
    this.hasRoleUser = user.roles.includes('ROLE_USER') || user.roles.includes('USER');
    this.hasRoleAdmin = user.roles.includes('ROLE_ADMIN') || user.roles.includes('ADMIN');
    this.showRoleModal = true;
  }

  public saveUserRoles(): void {
    if (!this.selectedUser) return;

    const roles: string[] = [];
    if (this.hasRoleUser) roles.push('ROLE_USER');
    if (this.hasRoleAdmin) roles.push('ROLE_ADMIN');

    if (roles.length === 0) {
      this.toast.warning('A user must have at least one assigned role.');
      return;
    }

    this.savingRole = true;
    this.adminService.updateUserRoles(this.selectedUser.id, roles).subscribe({
      next: (res) => {
        this.savingRole = false;
        this.toast.success(res.message || 'Roles updated successfully!');
        if (this.selectedUser && res.response) {
          this.selectedUser.roles = res.response.roles;
        }
        this.showRoleModal = false;
      },
      error: (err) => {
        this.savingRole = false;
        this.toast.error(err?.error?.message || 'Failed to update roles.');
      }
    });
  }

  public formatDate(dtStr?: string): string {
    if (!dtStr) return '—';
    return new Date(dtStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }
}
