import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { App, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { Firestore, getFirestore } from 'firebase-admin/firestore';

@Injectable()
export class FirebaseAdminService {
  private readonly app: App;
  private readonly firestore: Firestore;

  constructor() {
    this.app = this.getOrInitApp();
    this.firestore = getFirestore(this.app);
  }

  async verifyIdToken(idToken: string) {
    try {
      return await getAuth(this.app).verifyIdToken(idToken);
    } catch {
      throw new ServiceUnavailableException('Token Firebase inválido o Firebase no configurado');
    }
  }

  private getOrInitApp(): App {
    const existing = getApps()[0];
    if (existing) return existing;

    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKeyRaw = process.env.FIREBASE_PRIVATE_KEY;

    if (projectId && clientEmail && privateKeyRaw) {
      const privateKey = privateKeyRaw.replace(/\\n/g, '\n');
      return initializeApp({
        credential: cert({ projectId, clientEmail, privateKey })
      });
    }

    try {
      return initializeApp();
    } catch {
      throw new ServiceUnavailableException('Firebase Admin no está configurado');
    }
  }

  get db(): Firestore {
    return this.firestore;
  }
}
