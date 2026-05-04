import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

type ProviderConfig = {
  name: string;
  apiKey: string;
  baseURL: string;
  model: string;
  headers?: Record<string, string>;
};

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly providers: ProviderConfig[];

  constructor(private readonly configService: ConfigService) {
    this.providers = this.buildProviderChain();
  }

  async generateResponse(prompt: string): Promise<string> {
    if (this.providers.length === 0) {
      return 'AI provider is not configured. Set GROQ_API_KEY or OPENROUTER_API_KEY or OPENAI_API_KEY.';
    }

    const failures: string[] = [];

    for (const provider of this.providers) {
      try {
        const client = new OpenAI({
          apiKey: provider.apiKey,
          baseURL: provider.baseURL,
          defaultHeaders: provider.headers,
        });

        const res = await client.chat.completions.create({
          model: provider.model,
          messages: [{ role: 'user', content: prompt }],
        });

        const content = res.choices[0]?.message?.content?.trim();
        if (content) {
          return content;
        }

        failures.push(`${provider.name}: empty response`);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown provider error';
        failures.push(`${provider.name}: ${message}`);
        this.logger.warn(`Provider ${provider.name} failed: ${message}`);
      }
    }

    this.logger.error(`All AI providers failed. ${failures.join(' | ')}`);
    return 'AI providers are temporarily unavailable. Please retry shortly.';
  }

  private buildProviderChain(): ProviderConfig[] {
    const chain: ProviderConfig[] = [];

    const groqApiKey = this.configService.get<string>('GROQ_API_KEY') || '';
    if (groqApiKey) {
      chain.push({
        name: 'groq',
        apiKey: groqApiKey,
        baseURL:
          this.configService.get<string>('GROQ_BASE_URL') ||
          'https://api.groq.com/openai/v1',
        model:
          this.configService.get<string>('GROQ_MODEL') || 'llama-3.1-8b-instant',
      });
    }

    const openRouterApiKey =
      this.configService.get<string>('OPENROUTER_API_KEY') || '';
    if (openRouterApiKey) {
      const referer = this.configService.get<string>('OPENROUTER_REFERER') || '';
      const title = this.configService.get<string>('OPENROUTER_TITLE') || '';

      const headers: Record<string, string> = {};
      if (referer) headers['HTTP-Referer'] = referer;
      if (title) headers['X-Title'] = title;

      chain.push({
        name: 'openrouter',
        apiKey: openRouterApiKey,
        baseURL:
          this.configService.get<string>('OPENROUTER_BASE_URL') ||
          'https://openrouter.ai/api/v1',
        model:
          this.configService.get<string>('OPENROUTER_MODEL') ||
          'openai/gpt-4o-mini',
        headers,
      });
    }

    const openAiApiKey = this.configService.get<string>('OPENAI_API_KEY') || '';
    if (openAiApiKey) {
      chain.push({
        name: 'openai',
        apiKey: openAiApiKey,
        baseURL:
          this.configService.get<string>('OPENAI_BASE_URL') ||
          'https://api.openai.com/v1',
        model: this.configService.get<string>('OPENAI_MODEL') || 'gpt-4o-mini',
      });
    }

    return chain;
  }
}
