import { ValidationError } from './errors.js';
import { logger } from './logger.js';
import type { ChatMessage } from './characterai.js';

export interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  name?: string;
}

export interface OpenAIRequest {
  model: string;
  messages: OpenAIMessage[];
  stream?: boolean;
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  user?: string;
}

export interface OpenAIResponse {
  id: string;
  object: 'chat.completion' | 'chat.completion.chunk';
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message?: OpenAIMessage;
    delta?: Partial<OpenAIMessage>;
    finish_reason: string | null;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class OpenAITransformer {
  static validateRequest(body: any): OpenAIRequest {
    if (!body) {
      throw new ValidationError('Request body is required');
    }

    if (!body.model || typeof body.model !== 'string') {
      throw new ValidationError('model field is required and must be a string (use Character ID)');
    }

    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      throw new ValidationError('messages field is required and must be a non-empty array');
    }

    for (const msg of body.messages) {
      if (!msg.role || !['system', 'user', 'assistant'].includes(msg.role)) {
        throw new ValidationError('Each message must have a valid role (system, user, or assistant)');
      }
      if (typeof msg.content !== 'string') {
        throw new ValidationError('Each message must have a content field of type string');
      }
    }

    return body as OpenAIRequest;
  }

  static extractCharacterId(request: OpenAIRequest): string {
    return request.model;
  }

  static extractUserMessage(messages: OpenAIMessage[]): string {
    const lastUserMessage = messages.filter(m => m.role === 'user').pop();
    if (!lastUserMessage) {
      throw new ValidationError('No user message found in request');
    }
    return lastUserMessage.content;
  }

  static buildSystemPrompt(messages: OpenAIMessage[]): string {
    const systemMessages = messages.filter(m => m.role === 'system');
    return systemMessages.map(m => m.content).join('\n');
  }

  static characterMessageToOpenAI(message: ChatMessage): OpenAIMessage {
    return {
      role: message.author.is_human ? 'user' : 'assistant',
      content: message.text,
      name: message.author.name,
    };
  }

  static createResponse(
    characterId: string,
    responseText: string,
    stream: boolean = false
  ): OpenAIResponse {
    const timestamp = Math.floor(Date.now() / 1000);
    const id = `chatcmpl-${Date.now()}`;

    if (stream) {
      return {
        id,
        object: 'chat.completion.chunk',
        created: timestamp,
        model: characterId,
        choices: [
          {
            index: 0,
            delta: {
              role: 'assistant',
              content: responseText,
            },
            finish_reason: null,
          },
        ],
      };
    }

    return {
      id,
      object: 'chat.completion',
      created: timestamp,
      model: characterId,
      choices: [
        {
          index: 0,
          message: {
            role: 'assistant',
            content: responseText,
          },
          finish_reason: 'stop',
        },
      ],
      usage: {
        prompt_tokens: Math.ceil(responseText.length / 4),
        completion_tokens: Math.ceil(responseText.length / 4),
        total_tokens: Math.ceil(responseText.length / 2),
      },
    };
  }

  static createStreamEndResponse(characterId: string): OpenAIResponse {
    return {
      id: `chatcmpl-${Date.now()}`,
      object: 'chat.completion.chunk',
      created: Math.floor(Date.now() / 1000),
      model: characterId,
      choices: [
        {
          index: 0,
          delta: {},
          finish_reason: 'stop',
        },
      ],
    };
  }

  static formatSSE(data: any): string {
    return `data: ${JSON.stringify(data)}\n\n`;
  }
}
