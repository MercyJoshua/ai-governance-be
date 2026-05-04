import { Controller, Delete, Get } from '@nestjs/common';
import { LogsService } from './logs.service';

@Controller('logs')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Get()
  getLogs() {
    return this.logsService.getLogs();
  }

  @Delete()
  clearLogs() {
    this.logsService.clearLogs();
    return { success: true };
  }
}
