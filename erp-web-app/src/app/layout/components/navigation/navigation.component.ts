import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { MenuItem } from '../../../core/models/menu.model';
import { MenuService } from '../../../core/services/menu.service';
import { ModalContentComponent } from '../../../core/components/menu-dropdown/menu-dropdown.component';

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.css'],
  imports: [CommonModule, ModalContentComponent]
})
export class NavigationComponent implements OnInit {

  listaMenus: MenuItem[] = [
    { id: 0, nome: 'Sistema', endereco: null, posicao: 0, raiz: 0},
    { id: 1, nome: 'Cadastros', endereco: null, posicao: 1, raiz: 0},
    { id: 2, nome: 'Movimento', endereco: null, posicao: 2, raiz: 0},
    { id: 3, nome: 'Relatorios', endereco: null, posicao: 3, raiz: 0 },
    { id: 4, nome: 'Integracao', endereco: null, posicao: 4, raiz: 0 },
    { id: 5, nome: 'Usuarios', endereco: '/usuarios', posicao: 1, raiz: 1 },
    { id: 6, nome: 'Permissoes', endereco: '/permissoes', posicao: 2, raiz: 1 },
    { id: 7, nome: 'Pessoas', endereco: '/pessoas', posicao: 3, raiz: 3 },
    { id: 8, nome: 'Contas', endereco: '/contas', posicao: 4, raiz: 3 },
    { id: 9, nome: 'Lancamentos', endereco: '/lancamentos', posicao: 5, raiz: 7 },
    { id: 10, nome: 'Extrato', endereco: '/extrato', posicao: 6, raiz: 16 },
    { id: 11, nome: 'Saldos', endereco: '/saldos', posicao: 7, raiz: 16 },
    { id: 12, nome: 'API ERP', endereco: '/api-erp', posicao: 8, raiz: 13 }
  ];
  private readonly legacyRootByPosition = new Map<number, number>([
    [0, 1],
    [1, 3],
    [2, 7],
    [3, 16],
    [4, 13]
  ]);

  constructor(
    private readonly router: Router,
    private readonly menuService: MenuService
  ) { }

  ngOnInit() {
    this.menuService.findMyMenus().subscribe({
      next: (menus) => {
        this.listaMenus = menus;
      },
      error: () => {
        this.listaMenus = [];
      }
    });
  }

   transformaEmRota(nome: string): string {
    return nome
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  abreModal(input: string | null): void {
    if (!input) {
      return;
    }

    void this.router.navigate(['/backoffice', { outlets: { main: [this.getOutletPath(input)] } }]);
  }

  menusRaiz(): MenuItem[] {
    return this.listaMenus.filter((menu) => menu.endereco === null);
  }

  submenus(menu: MenuItem): MenuItem[] {
    const legacyRoot = menu.posicao === null ? null : this.legacyRootByPosition.get(menu.posicao);

    return this.listaMenus.filter((submenu) =>
      submenu.endereco !== null &&
      (submenu.raiz === menu.id || submenu.raiz === legacyRoot)
    );
  }

  private getOutletPath(address: string): string {
    const backofficePrefix = '/backoffice/';

    return address.startsWith(backofficePrefix)
      ? address.substring(backofficePrefix.length)
      : address.replace(/^\//, '');
  }

}
