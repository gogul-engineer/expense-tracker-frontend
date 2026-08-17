import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/auth.models';
import { BudgetRequest, BudgetResponse } from '../models/budget.models';

@Injectable({
  providedIn: 'root'
})
export class BudgetService {

  private readonly baseUrl = `${environment.apiUrl}/budgets`;

  constructor(private http: HttpClient) {}

  public getBudgets(month?: string): Observable<ApiResponse<BudgetResponse[]>> {
    let params = new HttpParams();
    if (month) params = params.set('month', month);

    return this.http.get<ApiResponse<BudgetResponse[]>>(this.baseUrl, { params });
  }

  public getBudgetById(id: number): Observable<ApiResponse<BudgetResponse>> {
    return this.http.get<ApiResponse<BudgetResponse>>(`${this.baseUrl}/${id}`);
  }

  public createBudget(request: BudgetRequest): Observable<ApiResponse<BudgetResponse>> {
    return this.http.post<ApiResponse<BudgetResponse>>(this.baseUrl, request);
  }

  public updateBudget(id: number, request: BudgetRequest): Observable<ApiResponse<BudgetResponse>> {
    return this.http.put<ApiResponse<BudgetResponse>>(`${this.baseUrl}/${id}`, request);
  }

  public deleteBudget(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`);
  }
}
