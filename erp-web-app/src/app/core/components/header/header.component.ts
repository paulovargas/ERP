import { Component, OnInit } from '@angular/core';
import { MenuDropdownComponent } from '../menu-dropdown/menu-dropdown.component';
import { NavigationComponent } from '../../../layout/components/navigation/navigation.component';

@Component({
  selector: 'app-header',
  imports: [NavigationComponent],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }

}
