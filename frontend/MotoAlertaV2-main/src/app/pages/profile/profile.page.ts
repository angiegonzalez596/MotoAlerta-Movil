import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IonContent],
  templateUrl: './profile.page.html'
})
export class ProfilePage implements OnInit {
  name = 'Motociclista';
  email = '';
  avatarLetter = 'M';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    const user = this.authService.currentUser;
    if (user?.email) {
      this.email = user.email;
      this.name = user.email.split('@')[0];
      this.avatarLetter = this.name.charAt(0).toUpperCase();
    }
  }

  async logout() {
    await this.authService.logout();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
