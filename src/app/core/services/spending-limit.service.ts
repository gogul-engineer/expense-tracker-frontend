import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/auth.models';
import {
  MonthlyLimitOverrideRequest,
  SpendingLimitRequest,
  SpendingLimitStatusResponse
} from '../models/spending-limit.models';

@Injectable({
  providedIn: 'root'
})
export class SpendingLimitService {

  private readonly baseUrl = `${environment.apiUrl}/spending-limits`;

  constructor(private http: HttpClient) {}

  public setDefaultLimit(request: SpendingLimitRequest): Observable<ApiResponse<SpendingLimitStatusResponse>> {
    return this.http.post<ApiResponse<SpendingLimitStatusResponse>>(this.baseUrl, request);
  }

  public setMonthlyOverride(request: MonthlyLimitOverrideRequest): Observable<ApiResponse<SpendingLimitStatusResponse>> {
    return this.http.post<ApiResponse<SpendingLimitStatusResponse>>(`${this.baseUrl}/monthly`, request);
  }

  public getStatus(month?: string): Observable<ApiResponse<SpendingLimitStatusResponse>> {
    let params = new HttpParams();
    if (month) params = params.set('month', month);

    return this.http.get<ApiResponse<SpendingLimitStatusResponse>>(`${this.baseUrl}/status`, { params });
  }
}
