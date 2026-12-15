import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { mockCredentials } from '../mock-config';
import { ClientResponse } from '../models/client.model';
import { AuthService } from '../services/auth.service';
import { ClientService } from '../services/client.service';
import { UsuarioService } from '../services/usuario.service';
import { MenuService } from '../services/menu.service';
import { authInterceptor } from './auth.interceptor';
import { mockInterceptor } from './mock.interceptor';

describe('Mock development mode', () => {
  const originalMock = environment.mock;
  const keys = ['erp_mock_clients_v1', 'auth_token', 'auth_user', 'auth_expires_at'];
  let saved: (string | null)[];
  let auth: AuthService;
  let backend: HttpTestingController;

  function apiUnavailable(): void {
    backend.expectOne(`${environment.apiUrl}/auth/login`)
      .error(new ProgressEvent('error'), { status: 0, statusText: 'Unavailable' });
  }

  beforeEach(() => {
    saved = keys.map(key => localStorage.getItem(key));
    keys.forEach(key => localStorage.removeItem(key));
    environment.mock = true;
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(withInterceptors([authInterceptor, mockInterceptor])),
      provideHttpClientTesting()
    ] });
    auth = TestBed.inject(AuthService);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    backend.verify();
    environment.mock = originalMock;
    keys.forEach((key, index) => {
      const value = saved[index];
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    });
  });

  it('authenticates without the API and rejects an invalid password', () => {
    auth.login(mockCredentials).subscribe(user => expect(user.email).toBe(mockCredentials.email));
    apiUnavailable();
    expect(auth.isAuthenticated()).toBeTrue();
    auth.login({ ...mockCredentials, password: 'invalid' }).subscribe({
      next: () => fail('Expected invalid credentials to fail'),
      error: (error: HttpErrorResponse) => expect(error.status).toBe(401)
    });
    apiUnavailable();
    expect(auth.isAuthenticated()).toBeFalse();
    backend.expectNone(`${environment.apiUrl}/auth/login`);
  });

  it('persists CRUD changes and shares records between clients and users', () => {
    auth.login(mockCredentials).subscribe();
    apiUnavailable();
    const clients = TestBed.inject(ClientService);
    const users = TestBed.inject(UsuarioService);
    let created!: ClientResponse;
    clients.create({ name: 'Teste', tradeName: null, email: 'teste@example.com',
      password: 'Demo123*', document: '12345678901', phone: null, userType: 'BUYER'
    }).subscribe(client => created = client);
    expect(JSON.parse(localStorage.getItem('erp_mock_clients_v1')!).length).toBe(2);
    users.findAll().subscribe(records => expect(records.some(user => user.id === created.id)).toBeTrue());
    users.update(created.id, { ...created, name: 'Alterado' }).subscribe();
    clients.findAll().subscribe(records => expect(records.find(client => client.id === created.id)?.name).toBe('Alterado'));
    clients.delete(created.id).subscribe();
    users.findAll().subscribe(records => expect(records.length).toBe(1));
  });

  it('uses the real HTTP backend when mock is disabled', () => {
    environment.mock = false;
    TestBed.inject(HttpClient).get(`${environment.apiUrl}/clients`).subscribe();
    backend.expectOne(`${environment.apiUrl}/clients`).flush([]);
  });

  it('loads the backoffice menus without the API', () => {
    auth.login(mockCredentials).subscribe();
    apiUnavailable();
    TestBed.inject(MenuService).findMyMenus().subscribe(menus => {
      expect(menus.length).toBe(34);
      expect(menus.filter(menu => menu.endereco === null).map(menu => menu.nome))
        .toEqual(['Sistema', 'Cadastros', 'Movimento', 'Relatorios', 'Integracao']);
      for (const menu of menus.filter(menu => menu.endereco !== null)) {
        expect(menus.some(parent => parent.id === menu.raiz && parent.endereco === null)).toBeTrue();
      }
      const system = menus.find(menu => menu.nome === 'Sistema')!;
      const registrations = menus.find(menu => menu.nome === 'Cadastros')!;
      expect(menus.some(menu => menu.endereco === '/backoffice/usuarios' && menu.raiz === system.id)).toBeTrue();
      expect(menus.some(menu => menu.endereco === '/backoffice/clientes' && menu.raiz === registrations.id)).toBeTrue();
    });
    backend.expectNone(`${environment.apiUrl}/menus/me`);
  });

  it('uses the API login and menus when the API is available', () => {
    auth.login(mockCredentials).subscribe();
    backend.expectOne(`${environment.apiUrl}/auth/login`).flush({
      token: 'api-token', tokenType: 'Bearer', expiresIn: 86400000,
      clientId: 15, name: 'API User', email: mockCredentials.email, userType: 'ADMIN'
    });
    expect(auth.getToken()).toBe('Bearer api-token');
    TestBed.inject(MenuService).findMyMenus().subscribe(menus => expect(menus).toEqual([]));
    const request = backend.expectOne(`${environment.apiUrl}/menus/me`);
    expect(request.request.headers.get('Authorization')).toBe('Bearer api-token');
    request.flush([]);
  });

  for (const status of [401, 403, 500]) {
    it(`does not use mock after an API response with status ${status}`, () => {
      auth.login(mockCredentials).subscribe({
        next: () => fail('Expected API error'),
        error: (error: HttpErrorResponse) => expect(error.status).toBe(status)
      });
      backend.expectOne(`${environment.apiUrl}/auth/login`)
        .flush({}, { status, statusText: 'API error' });
      expect(auth.isAuthenticated()).toBeFalse();
    });
  }

  it('retries the API on a new login after a mock session', () => {
    auth.login(mockCredentials).subscribe();
    apiUnavailable();
    auth.login(mockCredentials).subscribe();
    const request = backend.expectOne(`${environment.apiUrl}/auth/login`);
    expect(request.request.headers.has('Authorization')).toBeFalse();
    request.flush({
      token: 'api-token', tokenType: 'Bearer', expiresIn: 86400000,
      clientId: 15, name: 'API User', email: mockCredentials.email, userType: 'ADMIN'
    });
    expect(auth.getToken()).toBe('Bearer api-token');
  });
});
