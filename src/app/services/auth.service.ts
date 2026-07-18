import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRequest, LoginResponse, RegisterRequest, RefreshTokenRequest, RefreshTokenResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private authUrl = `${environment.authApiUrl}/api/auth`;

  constructor(private http: HttpClient) {}

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.authUrl}/login`, request).pipe(
      tap(res => {
        if (res.token) {
          localStorage.setItem('auth_token', res.token);
          localStorage.setItem('refresh_token', res.refreshToken);
        }
      })
    );
  }

  register(request: RegisterRequest): Observable<any> {
    return this.http.post(`${this.authUrl}/register`, request);
  }

  refreshToken(token: string, refreshToken: string): Observable<RefreshTokenResponse> {
    return this.http.post<RefreshTokenResponse>(`${this.authUrl}/refresh`, { token, refreshToken } as RefreshTokenRequest).pipe(
      tap(res => {
        localStorage.setItem('auth_token', res.token);
        localStorage.setItem('refresh_token', res.refreshToken);
      })
    );
  }

  revokeToken(): Observable<any> {
    return this.http.post(`${this.authUrl}/revoke`, {});
  }

  logout(): void {
    this.revokeToken().subscribe({ error: () => {} });
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
