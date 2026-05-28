import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';
import { AsyncPipe, NgIf } from '@angular/common';
import { filter, map, startWith } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-tabs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AsyncPipe, NgIf, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './tabs.page.html'
})
export class TabsPage {
  readonly showNav$: Observable<boolean>;

  constructor(private router: Router) {
    this.showNav$ = this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(() => this.computeShowNav()),
      startWith(this.computeShowNav())
    );
  }

  private computeShowNav(): boolean {
    const url = this.router.url;
    return (
      !url.includes('/vehicle/') &&
      !url.includes('/document/') &&
      !url.includes('/documents') &&
      !url.includes('/maintenances')
    );  
  }
}
