import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/auth.models';
import { AdminStatsResponse, PageResponse, UserSummary } from '../models/user.models';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private readonly baseUrl = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  public getSystemStats(): Observable<ApiResponse<AdminStatsResponse>> {
    return this.http.get<ApiResponse<AdminStatsResponse>>(`${this.baseUrl}/stats`);
  }

  public getUsers(page = 0, size = 20): Observable<ApiResponse<PageResponse<UserSummary>>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<ApiResponse<PageResponse<UserSummary>>>(`${this.baseUrl}/users`, { params });
  }

  public getUserById(id: number): Observable<ApiResponse<UserSummary>> {
    return this.http.get<ApiResponse<UserSummary>>(`${this.baseUrl}/users/${id}`);
  }

  public updateUserRoles(id: number, roles: string[]): Observable<ApiResponse<UserSummary>> {
    return this.http.put<ApiResponse<UserSummary>>(`${this.baseUrl}/users/${id}/roles`, { roles });
  }

  public updateUserStatus(id: number, active: boolean): Observable<ApiResponse<UserSummary>> {
    return this.http.put<ApiResponse<UserSummary>>(`${this.baseUrl}/users/${id}/status`, { active });
  }
}
