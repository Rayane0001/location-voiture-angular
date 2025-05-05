// src/app/services/auth.service.spec.ts

import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
  TestRequest
} from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';

import { AuthService, LoginResponse, User } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpTestingController: HttpTestingController;
  let router: Router;
  let localStorageMock: { [key: string]: string | null };
  const mockApiUrl = 'http://localhost:8000/api';

  beforeEach(() => {
    localStorageMock = {};
    spyOn(localStorage, 'getItem').and.callFake((key: string) => localStorageMock[key] || null);
    spyOn(localStorage, 'setItem').and.callFake((key: string, value: string) => localStorageMock[key] = value);
    spyOn(localStorage, 'removeItem').and.callFake((key: string) => delete localStorageMock[key]);

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule.withRoutes([])
      ],
      providers: [AuthService]
    });

    service = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    // Ajustement de l'URL API pour les tests
    (service as any).apiUrl = mockApiUrl;
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorageMock = {};
    service.currentUser.set(null);
    (service as any).currentToken.set(null);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // --- Tests pour login ---
  it('login should send POST request, save token and update state on success', () => {
    const credentials = { email: 'test@example.com', password: 'password' };
    const mockResponse: LoginResponse = {
      token: 'fake-jwt-token',
      user: {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        role: 'client'
      }
    };

    service.login(credentials).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req: TestRequest = httpTestingController.expectOne(`${mockApiUrl}/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(credentials);
    req.flush(mockResponse);

    expect(localStorage.getItem('authToken')).toBe(mockResponse.token);
    expect(service.currentUser()?.id).toBe(mockResponse.user!.id);
    expect((service as any).currentToken()).toBe(mockResponse.token);
    expect(service.isAuthenticated()).toBeTrue();
  });

  it('login should handle HTTP errors', () => {
    const credentials = { email: 'test@example.com', password: 'password' };

    service.login(credentials).subscribe({
      next: () => fail('should have failed with 401'),
      error: err => expect(err).toBeTruthy()
    });

    const req = httpTestingController.expectOne(`${mockApiUrl}/login`);
    expect(req.request.method).toBe('POST');
    req.flush('Invalid credentials', { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('authToken')).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect((service as any).currentToken()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
  });

  // --- Tests pour me() ---
  it('me should send GET request with auth header and update user state', () => {
    const mockToken = 'valid-token';
    const mockUser: User = {
      id: 2,
      name: 'Current User',
      email: 'current@example.com',
      role: 'admin'
    };

    localStorage.setItem('authToken', mockToken);
    (service as any).currentToken.set(mockToken);

    service.me().subscribe(user => {
      expect(user).toEqual(mockUser);
    });

    const req = httpTestingController.expectOne(`${mockApiUrl}/me`);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
    req.flush(mockUser);

    expect(service.currentUser()?.id).toBe(mockUser.id);
    expect(service.isAuthenticated()).toBeTrue();
  });

  it('me should handle 401 error, logout and navigate', () => {
    const mockToken = 'invalid-token';
    localStorage.setItem('authToken', mockToken);
    (service as any).currentToken.set(mockToken);
    const navigateSpy = spyOn(router, 'navigate');

    service.me().subscribe({
      next: () => fail('should have failed with 401'),
      error: err => expect(err).toBeTruthy()
    });

    const req = httpTestingController.expectOne(`${mockApiUrl}/me`);
    expect(req.request.method).toBe('GET');
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('authToken')).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect((service as any).currentToken()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  // --- Tests pour logout ---
  it('logout should call API, remove token and reset state', () => {
    const mockToken = 'valid-token';
    localStorage.setItem('authToken', mockToken);
    (service as any).currentToken.set(mockToken);
    service.currentUser.set({
      id: 1,
      name: 'Test',
      email: 'test@test.com',
      role: 'admin'
    });

    const navigateSpy = spyOn(router, 'navigate');
    service.logout().subscribe();

    const req = httpTestingController.expectOne(`${mockApiUrl}/logout`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
    req.flush({});

    expect(localStorage.getItem('authToken')).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect((service as any).currentToken()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  it('logout should clean client state even if API call fails', () => {
    const mockToken = 'valid-token';
    localStorage.setItem('authToken', mockToken);
    (service as any).currentToken.set(mockToken);
    service.currentUser.set({
      id: 1,
      name: 'Test',
      email: 'test@test.com',
      role: 'admin'
    });
    const navigateSpy = spyOn(router, 'navigate');

    service.logout().subscribe();
    const req = httpTestingController.expectOne(`${mockApiUrl}/logout`);
    req.flush('Server error', { status: 500, statusText: 'Server Error' });

    expect(localStorage.getItem('authToken')).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect((service as any).currentToken()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  // --- Tests pour checkAuthStatus() ---
  it('checkAuthStatus should call me() if token exists', () => {
    const mockToken = 'valid-token';
    const mockUser: User = {
      id: 3,
      name: 'Checked User',
      email: 'checked@example.com',
      role: 'client'
    };

    localStorage.setItem('authToken', mockToken);
    (service as any).currentToken.set(mockToken);

    service.checkAuthStatus().subscribe(user => {
      expect(user).toEqual(mockUser);
    });

    const req = httpTestingController.expectOne(`${mockApiUrl}/me`);
    expect(req.request.method).toBe('GET');
    req.flush(mockUser);

    expect(service.currentUser()?.id).toBe(mockUser.id);
  });

  it('checkAuthStatus should return null and not call me() if no token exists', () => {
    localStorage.removeItem('authToken');
    (service as any).currentToken.set(null);

    service.checkAuthStatus().subscribe(user => {
      expect(user).toBeNull();
    });

    httpTestingController.expectNone(`${mockApiUrl}/me`);
    expect(service.currentUser()).toBeNull();
  });
});
