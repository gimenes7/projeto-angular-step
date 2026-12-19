import { Component } from '@angular/core';
import { PageLayoutComponent } from './features/layout/page-layout/page-layout.component';

@Component({
  selector: 'app-root',
  imports: [PageLayoutComponent],
  template: `<app-page-layout />`
})
export class App {}
