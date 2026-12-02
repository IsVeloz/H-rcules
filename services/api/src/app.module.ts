import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuditModule } from './audit';
import { AuthModule } from './auth';
import { ConfigModule } from './config/config.module';
import { ConsentModule } from './consent';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { IdentityModule } from './identity';

@Module({
  imports: [
    ConfigModule,
    EventEmitterModule.forRoot({ wildcard: false }),
    DatabaseModule,
    AuthModule,
    IdentityModule,
    ConsentModule,
    AuditModule,
    HealthModule,
  ],
})
export class AppModule {}
