import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { EmployeesModule } from './employees/employees.module';
import { FieldTemplatesModule } from './field-templates/field-templates.module';
import { EmployeeCardsModule } from './employee-cards/employee-cards.module';
import { FilesModule } from './files/files.module';
import { MedicalNormsModule } from './medical-norms/medical-norms.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AuditLogModule } from './audit-log/audit-log.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { BackupModule } from './backup/backup.module';
import { ESMOIndicatorsModule } from './esmo-indicators/esmo-indicators.module';
import { CardTemplatesModule } from './card-templates/card-templates.module';
import { SickLeavesModule } from './sick-leaves/sick-leaves.module';
import { SettingsModule } from './settings/settings.module';
import { ProfileModule } from './profile/profile.module';

@Module({
  imports: [
    // Конфигурация
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Планировщик задач
    ScheduleModule.forRoot(),

    // Модули приложения
    PrismaModule,
    AuthModule,
    UsersModule,
    EmployeesModule,
    FieldTemplatesModule,
    EmployeeCardsModule,
    FilesModule,
    MedicalNormsModule,
    NotificationsModule,
    AuditLogModule,
    DashboardModule,
    BackupModule,
    ESMOIndicatorsModule,
    CardTemplatesModule,
    SickLeavesModule,
    SettingsModule,
    ProfileModule,
  ],
})
export class AppModule {}
