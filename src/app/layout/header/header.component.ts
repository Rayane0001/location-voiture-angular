import { Component } from '@angular/core';
import { RouterModule } from '@angular/router'; // Import pour routerLink

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './header.component.html',
})
export class HeaderComponent {

}
