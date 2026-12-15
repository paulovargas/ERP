import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { MenuService } from './menu.service';

describe('MenuService', () => {
  let backend: HttpTestingController;
  let service: MenuService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    backend = TestBed.inject(HttpTestingController);
    service = TestBed.inject(MenuService);
  });

  afterEach(() => backend.verify());

  for (const ids of [[1, 2, 3, 4, 5], [1, 3, 7, 16, 13], [40, 50, 60, 70, 80]]) {
    it(`groups API menus for the current template with parent ids ${ids}`, () => {
      service.findMyMenus().subscribe(menus => {
        expect(menus.filter(menu => menu.endereco !== null).map(menu => menu.raiz))
          .toEqual([1, 3, 7, 16, 13]);
        expect(menus.filter(menu => menu.endereco === null).map(menu => menu.id)).toEqual(ids);
      });
      backend.expectOne(`${environment.apiUrl}/menus/me`).flush([
        ...ids.map((id, position) => ({ id: 100 + position, name: 'Item', address: '/item', position: 0, root: id })),
        ...ids.map((id, position) => ({ id, name: 'Grupo', address: null, position, root: null }))
      ]);
    });
  }
});
