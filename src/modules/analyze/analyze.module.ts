import { Module } from '@nestjs/common';
import { AnalyzeController } from './analyze.controller';
import { AnalyzeService } from './analyze.service';
import { RiskModule } from '../risk/risk.module';
import { LogsModule } from '../log/logs.module';
import { PolicyModule } from '../policy/policy.module';
import { AiModule } from '../ai/ai.module';
import { IntentService } from './intent.service';
import { RiskService } from '../risk/risk.service';

@Module({
  imports: [RiskModule, LogsModule, PolicyModule, AiModule],
  controllers: [AnalyzeController],
  providers: [AnalyzeService, IntentService, RiskService],
})
export class AnalyzeModule {}
