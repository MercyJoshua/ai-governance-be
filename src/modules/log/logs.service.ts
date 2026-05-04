import { Injectable } from '@nestjs/common';
import { LogEntry } from '../../common/type';


type StoredLogEntry = LogEntry & { timestamp: Date };

@Injectable()
export class LogsService {
  private logs: StoredLogEntry[] = [];

  async log(entry: LogEntry) {
    this.logs.push({
      ...entry,
      timestamp: new Date(),
    });
  }

  getLogs(): StoredLogEntry[] {
    return this.logs;
  }

  clearLogs(): void {
    this.logs = [];
  }
}
