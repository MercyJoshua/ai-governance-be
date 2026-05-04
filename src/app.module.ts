import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RiskModule } from './modules/risk/risk.module';
import { AnalyzeModule } from './modules/analyze/analyze.module';
import { LogsModule } from './modules/log/logs.module';
import { PolicyModule } from './modules/policy/policy.module';
import { AiModule } from './modules/ai/ai.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    RiskModule,
    AnalyzeModule,
    LogsModule,
    PolicyModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
