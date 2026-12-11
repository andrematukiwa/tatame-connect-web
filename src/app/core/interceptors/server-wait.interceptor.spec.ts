import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import {
  REQUEST_TIMEOUT_MS,
  SLOW_REQUEST_MS,
  ServerWaitService,
  TIMEOUT_STATUS,
  serverWaitInterceptor
} from './server-wait.interceptor';

describe('serverWaitInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let waitService: ServerWaitService;
  const apiUrl = `${environment.apiUrl}/auth/login`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([serverWaitInterceptor])), provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    waitService = TestBed.inject(ServerWaitService);
  });

  afterEach(() => httpMock.verify());

  it('não avisa quando a API responde rápido', fakeAsync(() => {
    http.get(apiUrl).subscribe();
    tick(SLOW_REQUEST_MS - 1);
    httpMock.expectOne(apiUrl).flush({});
    tick(SLOW_REQUEST_MS);
    expect(waitService.waiting()).toBeFalse();
  }));

  it('avisa depois de 5 s e desliga o aviso quando a resposta chega', fakeAsync(() => {
    http.get(apiUrl).subscribe();
    tick(SLOW_REQUEST_MS);
    expect(waitService.waiting()).toBeTrue();
    httpMock.expectOne(apiUrl).flush({});
    expect(waitService.waiting()).toBeFalse();
  }));

  it('encerra com erro claro depois do tempo máximo', fakeAsync(() => {
    let erro: HttpErrorResponse | undefined;
    http.get(apiUrl).subscribe({ error: (e) => (erro = e) });
    httpMock.expectOne(apiUrl);
    tick(REQUEST_TIMEOUT_MS);
    expect(erro?.status).toBe(TIMEOUT_STATUS);
    expect(erro?.error?.message).toContain('demorou demais');
    expect(waitService.waiting()).toBeFalse();
  }));

  it('ignora chamadas que não são para a API', fakeAsync(() => {
    http.get('/assets/qualquer.json').subscribe();
    tick(SLOW_REQUEST_MS);
    expect(waitService.waiting()).toBeFalse();
    httpMock.expectOne('/assets/qualquer.json').flush({});
  }));
});
