import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { catchError, defer, of, throwError } from 'rxjs';

import { environment } from '../../../environments/environment';
import { mockCredentials } from '../mock-config';
import { AuthRequest, AuthResponse } from '../models/auth.model';
import { ClientCreateRequest, ClientResponse, ClientUpdateRequest } from '../models/client.model';
import { mockMenus } from '../mocks/menus.mock';

const DATA_KEY = 'erp_mock_clients_v1';
export const MOCK_TOKEN = 'erp-mock-token';

function initialClients(): ClientResponse[] {
  const now = new Date().toISOString();
  return [{
    id: 1, name: 'Administrador Demo', tradeName: null,
    email: mockCredentials.email, document: '00000000000', phone: null,
    userType: 'ADMIN', status: 'ACTIVE', sellerApproved: true,
    createdAt: now, updatedAt: now
  }];
}

function failure(status: number, message: string) {
  return throwError(() => new HttpErrorResponse({ status, error: { message } }));
}

export const mockInterceptor: HttpInterceptorFn = (request, next) => {
  if (!environment.mock || !request.url.startsWith(`${environment.apiUrl}/`)) {
    return next(request);
  }

  const mockResponse = defer(() => {
    const path = request.url.slice(environment.apiUrl.length).split('?')[0];
    if (path === '/auth/login' && request.method === 'POST') {
      const credentials = request.body as AuthRequest;
      if (credentials.email.trim().toLowerCase() !== mockCredentials.email ||
          credentials.password !== mockCredentials.password) {
        return failure(401, 'E-mail ou senha invalidos.');
      }
      const body: AuthResponse = {
        token: MOCK_TOKEN, tokenType: 'Bearer', expiresIn: 86400000,
        clientId: 1, name: 'Administrador Demo', email: mockCredentials.email, userType: 'ADMIN'
      };
      return of(new HttpResponse({ status: 200, body }));
    }

    if (request.headers.get('Authorization') !== `Bearer ${MOCK_TOKEN}`) {
      return failure(401, 'Faca login no modo mock.');
    }

    if (path === '/menus/me' && request.method === 'GET') {
      return of(new HttpResponse({ status: 200, body: mockMenus.map(menu => ({ ...menu })) }));
    }

    const match = /^\/(clients|users)(?:\/(\d+))?$/.exec(path);
    if (!match) {
      return failure(404, 'Endpoint nao implementado no modo mock.');
    }

    const stored = localStorage.getItem(DATA_KEY);
    const clients: ClientResponse[] = stored ? JSON.parse(stored) : initialClients();
    const id = match[2] ? Number(match[2]) : null;
    const index = clients.findIndex(client => client.id === id);

    if (request.method === 'GET' && id === null) {
      const body = clients.filter(client =>
        (!request.params.get('status') || client.status === request.params.get('status')) &&
        (!request.params.get('userType') || client.userType === request.params.get('userType')));
      return of(new HttpResponse({ status: 200, body }));
    }

    if ((request.method === 'PUT' || request.method === 'DELETE') && index < 0) {
      return failure(404, 'Cadastro nao encontrado.');
    }

    if (request.method === 'DELETE') {
      clients.splice(index, 1);
      localStorage.setItem(DATA_KEY, JSON.stringify(clients));
      return of(new HttpResponse({ status: 204 }));
    }

    if ((request.method === 'POST' && id === null) || (request.method === 'PUT' && id !== null)) {
      const input = request.body as ClientCreateRequest | ClientUpdateRequest;
      const email = input.email.trim().toLowerCase();
      if (clients.some(client => client.id !== id && (client.email === email || client.document === input.document))) {
        return failure(409, 'E-mail ou documento ja cadastrado.');
      }
      const now = new Date().toISOString();
      const update = input as ClientUpdateRequest;
      const body: ClientResponse = {
        id: id ?? Math.max(0, ...clients.map(client => client.id)) + 1,
        name: input.name, tradeName: input.tradeName, email,
        document: input.document, phone: input.phone, userType: input.userType,
        status: id === null ? 'ACTIVE' : update.status,
        sellerApproved: id === null ? false : update.sellerApproved,
        createdAt: id === null ? now : clients[index].createdAt, updatedAt: now
      };
      if (id === null) {
        clients.push(body);
      } else {
        clients[index] = body;
      }
      localStorage.setItem(DATA_KEY, JSON.stringify(clients));
      return of(new HttpResponse({ status: id === null ? 201 : 200, body }));
    }

    return failure(405, 'Operacao nao implementada no modo mock.');
  });

  const isLogin = request.url.split('?')[0] === `${environment.apiUrl}/auth/login` &&
    request.method === 'POST';
  const isMockSession = request.headers.get('Authorization') === `Bearer ${MOCK_TOKEN}`;

  if (!isLogin) {
    return isMockSession ? mockResponse : next(request);
  }

  // Um novo login tenta a API mesmo quando a sessao anterior era de demonstracao.
  const loginRequest = isMockSession
    ? request.clone({ headers: request.headers.delete('Authorization') })
    : request;

  return next(loginRequest).pipe(
    catchError((error: unknown) => error instanceof HttpErrorResponse && error.status === 0
      ? mockResponse
      : throwError(() => error))
  );
};
