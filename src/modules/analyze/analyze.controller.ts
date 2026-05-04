import { Body, Controller, Post } from '@nestjs/common';
import { AnalyzeService } from './analyze.service';
import type { AnalyzeRequest } from '../../common/type';

@Controller('analyze')
export class AnalyzeController {
  constructor(private readonly analyzeService: AnalyzeService) {}

  @Post()
  analyze(@Body() body: AnalyzeRequest) {
    return this.analyzeService.analyze(body);
  }
}
