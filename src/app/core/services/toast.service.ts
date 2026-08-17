import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {

  public toasts = signal<Toast[]>([]);

  public show(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', duration = 4000): void {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: Toast = { id, type, message, duration };

    this.toasts.update(current => [...current, newToast]);

    if (duration > 0) {
      setTimeout(() => this.remove(id), duration);
    }
  }

  public success(message: string, duration = 4000): void {
    this.show(message, 'success', duration);
  }

  public error(message: string, duration = 5000): void {
    this.show(message, 'error', duration);
  }

  public warning(message: string, duration = 4000): void {
    this.show(message, 'warning', duration);
  }

  public info(message: string, duration = 4000): void {
    this.show(message, 'info', duration);
  }

  public remove(id: string): void {
    this.toasts.update(current => current.filter(t => t.id !== id));
  }
}
