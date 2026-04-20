import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { User } from '../models/user.model';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;
  private apiUrl = 'http://localhost:8080/api/auth';

  constructor(private router: Router, private http: HttpClient) {
    const userJson = localStorage.getItem('posUser');
    this.currentUserSubject = new BehaviorSubject<User | null>(userJson ? JSON.parse(userJson) : null);
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  login(email: string, password: string): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap(user => {
        localStorage.setItem('posUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
        this.router.navigate(['/dashboard']);
      })
    );
  }

  signup(name: string, email: string, password: string): Observable<User> {
     return this.http.post<User>(`${this.apiUrl}/signup`, { name, email, password }).pipe(
       tap(() => {
         // Route to login page after successful signup
         this.router.navigate(['/login']);
       })
     );
  }

  logout() {
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe({
      next: () => this.clearUserAndRedirect(),
      error: () => this.clearUserAndRedirect()
    });
  }

  private clearUserAndRedirect() {
    localStorage.removeItem('posUser');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }
}
