import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { User } from '../models/user.model';
import { Router } from '@angular/router';
import { ToastService } from './toast';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;
  private apiUrl = 'http://localhost:8080/api/auth';

  constructor(private router: Router, private http: HttpClient, private toastService: ToastService) {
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
        this.toastService.showSuccess(`Welcome back, ${user.name}!`, 'Login Successful');
        this.router.navigate(['/dashboard']);
      })
    );
  }

  signup(name: string, email: string, password: string): Observable<User> {
     return this.http.post<User>(`${this.apiUrl}/signup`, { name, email, password }).pipe(
       tap(() => {
         this.toastService.showSuccess('Account created successfully!', 'Signup Complete');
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
