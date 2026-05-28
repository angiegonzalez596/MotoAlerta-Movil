import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { MotorcyclesModule } from './modules/motorcycles/motorcycles.module';
import { EmailModule } from './shared/email/email.module';
import { FirebaseModule } from './shared/firebase/firebase.module';
import { DocumentsModule } from './modules/documents/documents.module';
import { MaintenancesModule } from './modules/maintenances/maintenances.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 120
      }
    ]),
    EmailModule,
    FirebaseModule,
    AuthModule,
    UsersModule,
    MotorcyclesModule,
    DocumentsModule,
    MaintenancesModule
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }]
})
export class AppModule {}