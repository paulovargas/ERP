import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { MenuItem, MenuResponse } from '../models/menu.model';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;
  private readonly rootsByPosition = new Map([
    [0, 1], [1, 3], [2, 7], [3, 16], [4, 13]
  ]);

  findMyMenus(): Observable<MenuItem[]> {
    return this.http.get<MenuResponse[]>(`${this.baseUrl}/menus/me`).pipe(
      map((menus) => {
        // O template atual usa codigos fixos de grupo; os IDs do banco variam.
        const roots = new Map(menus
          .filter(menu => menu.address === null && menu.position !== null)
          .map(menu => [menu.id, this.rootsByPosition.get(menu.position!) ?? menu.id]));

        return menus.map(menu => this.toMenuItem(menu, roots));
      })
    );
  }

  private toMenuItem(menu: MenuResponse, roots: Map<number, number>): MenuItem {
    return {
      id: menu.id,
      nome: menu.name,
      endereco: menu.address,
      posicao: menu.position,
      raiz: menu.root === null ? null : roots.get(menu.root) ?? menu.root
    };
  }
}
