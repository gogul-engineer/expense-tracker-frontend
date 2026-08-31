import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { StorageService } from '../../../core/services/storage.service';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="callback-container">
      <div class="spinner"></div>
      <h3 class="status-text">{{ statusMessage }}</h3>
      @if (errorMessage) {
        <p class="error-detail">{{ errorMessage }}</p>
      }
    </div>
  `,
  styles: [`
    .callback-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background-color: var(--bg-app, #f8fafc);
      gap: 16px;
      padding: 24px;
      text-align: center;
    }

    .spinner {
      width: 44px;
      height: 44px;
      border: 4px solid var(--border-light, #e2e8f0);
      border-top-color: var(--brand-primary, #1a73e8);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    .status-text {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text-main, #0f172a);
    }

    .error-detail {
      font-size: 0.88rem;
      color: var(--color-danger, #ef4444);
      max-width: 400px;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class OAuthCallbackComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private storage = inject(StorageService);

  public statusMessage = 'Authenticating with Google...';
  public errorMessage = '';

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const code = params['code'];
      const error = params['error'];

      if (error) {
        this.statusMessage = 'Google sign-in was cancelled or failed.';
        this.errorMessage = error;
        setTimeout(() => this.router.navigate(['/login']), 2500);
        return;
      }

      if (code) {
        this.authService.loginWithGoogle(code).subscribe({
          next: (res) => {
            if (res.status === 'SUCCESS') {
              this.statusMessage = 'Authentication successful! Redirecting to dashboard...';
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
              this.statusMessage = 'Authentication failed. Redirecting to login...';
              this.errorMessage = res.message || 'Unable to exchange authorization code.';
              setTimeout(() => this.router.navigate(['/login']), 2500);
            }
          },
          error: (err) => {
            this.statusMessage = 'Google login failed. Redirecting to login...';
            this.errorMessage = err?.error?.message || 'Server error during Google token verification.';
            setTimeout(() => this.router.navigate(['/login']), 2500);
          }
        });
      } else {
        this.router.navigate(['/login']);
      }
    });
  }
}
