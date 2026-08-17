import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/auth.models';
import { CategoryRequest, CategoryResponse, CategoryType } from '../models/category.models';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  private readonly baseUrl = `${environment.apiUrl}/categories`;

  constructor(private http: HttpClient) {}

  public getCategories(type?: CategoryType, activeOnly?: boolean): Observable<ApiResponse<CategoryResponse[]>> {
    let params = new HttpParams();
    if (type) params = params.set('type', type);
    if (activeOnly !== undefined) params = params.set('activeOnly', activeOnly.toString());

    return this.http.get<ApiResponse<CategoryResponse[]>>(this.baseUrl, { params });
  }

  public getCategoryById(id: number): Observable<ApiResponse<CategoryResponse>> {
    return this.http.get<ApiResponse<CategoryResponse>>(`${this.baseUrl}/${id}`);
  }

  public createCategory(request: CategoryRequest): Observable<ApiResponse<CategoryResponse>> {
    return this.http.post<ApiResponse<CategoryResponse>>(this.baseUrl, request);
  }

  public updateCategory(id: number, request: CategoryRequest): Observable<ApiResponse<CategoryResponse>> {
    return this.http.put<ApiResponse<CategoryResponse>>(`${this.baseUrl}/${id}`, request);
  }

  public deleteCategory(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`);
  }
}
