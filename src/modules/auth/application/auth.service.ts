import { Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { FirebaseAdminService } from '../../../shared/firebase/firebase-admin.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly firebaseAdminService: FirebaseAdminService
  ) {}

  async loginWithFirebase(idToken: string): Promise<{ accessToken: string }> {
    const decoded = await this.firebaseAdminService.verifyIdToken(idToken);

    const uid = decoded.uid ?? decoded.sub;
    if (!uid) throw new UnauthorizedException('Token Firebase inválido');

    const email = decoded.email?.trim().toLowerCase() ?? null;
    if (!email) throw new UnauthorizedException('Token Firebase sin email');

    const role = this.extractRole(decoded);

    try {
      await this.firebaseAdminService.db.collection('usuarios').doc(uid).set(
        {
          id: uid,
          nombre: (decoded.name ?? email).trim(),
          email,
          fechaCreacion: Date.now()
        },
        { merge: true }
      );
    } catch {
      throw new ServiceUnavailableException('No se pudo escribir en Firestore');
    }

    return { accessToken: await this.signAccessToken(uid, email, role) };
  }

  private async signAccessToken(
    userId: string,
    email: string,
    role: 'USER' | 'ADMIN'
  ): Promise<string> {
    const expiresIn = (process.env.JWT_EXPIRES_IN ?? '15m') as any;
    return this.jwtService.signAsync({ sub: userId, email, role }, { expiresIn });
  }

  private extractRole(decoded: any): 'USER' | 'ADMIN' {
    const role = decoded?.role;
    if (role === 'ADMIN' || role === 'USER') return role;
    if (decoded?.admin === true) return 'ADMIN';
    return 'USER';
  }
}
