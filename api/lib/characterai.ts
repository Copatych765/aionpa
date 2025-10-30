import CharacterAI from 'node_characterai';
import { logger } from './logger.js';
import { AuthenticationError, NotFoundError, ServerError } from './errors.js';

export interface ChatMessage {
  id: string;
  text: string;
  author: {
    is_human: boolean;
    name: string;
  };
  src_char?: {
    participant: {
      name: string;
    };
  };
}

export interface Chat {
  chat_id: string;
  character_id: string;
  greeting?: string;
}

export class CharacterAIClient {
  private client: any;
  private token: string;
  private isAuthenticated: boolean = false;

  constructor(token: string) {
    this.token = token;
    this.client = new CharacterAI();
  }

  async authenticate(): Promise<void> {
    if (this.isAuthenticated) return;

    try {
      logger.debug('Authenticating with Character.AI');
      await this.client.authenticateWithToken(this.token);
      this.isAuthenticated = true;
      logger.debug('Successfully authenticated with Character.AI');
    } catch (error: any) {
      logger.error('Authentication failed', { error: error.message });
      throw new AuthenticationError(
        'Failed to authenticate with Character.AI',
        error.message
      );
    }
  }

  async getOrCreateChat(characterId: string, externalChatId?: string): Promise<Chat> {
    await this.authenticate();

    try {
      logger.debug('Getting or creating chat', { characterId, externalChatId });

      if (externalChatId) {
        const history = await this.client.fetchChatHistory(externalChatId);
        if (history && history.chat_id === externalChatId) {
          logger.debug('Found existing chat', { chatId: externalChatId });
          return {
            chat_id: externalChatId,
            character_id: characterId,
          };
        }
      }

      const chat = await this.client.createOrContinueChat(characterId);
      logger.debug('Created new chat', { chatId: chat.external_id });

      return {
        chat_id: chat.external_id,
        character_id: characterId,
        greeting: chat.greeting,
      };
    } catch (error: any) {
      logger.error('Failed to get or create chat', { error: error.message });
      
      if (error.message?.includes('not found') || error.message?.includes('404')) {
        throw new NotFoundError('Character not found', error.message);
      }
      
      throw new ServerError('Failed to initialize chat', error.message);
    }
  }

  async sendMessage(
    characterId: string,
    chatId: string,
    message: string,
    streaming: boolean = false
  ): Promise<ChatMessage | AsyncGenerator<string, void, unknown>> {
    await this.authenticate();

    try {
      logger.debug('Sending message', { characterId, chatId, messageLength: message.length, streaming });

      const response = await this.client.sendAndAwaitResponse(message, {
        characterId,
        conversationId: chatId,
      }, streaming);

      if (streaming) {
        return this.streamResponse(response);
      }

      logger.debug('Received response', { responseLength: response.text?.length });
      return response;
    } catch (error: any) {
      logger.error('Failed to send message', { error: error.message });
      throw new ServerError('Failed to send message to Character.AI', error.message);
    }
  }

  private async *streamResponse(response: any): AsyncGenerator<string, void, unknown> {
    try {
      if (response && typeof response[Symbol.asyncIterator] === 'function') {
        for await (const chunk of response) {
          if (chunk?.text) {
            yield chunk.text;
          }
        }
      } else if (response?.text) {
        yield response.text;
      }
    } catch (error: any) {
      logger.error('Streaming error', { error: error.message });
      throw new ServerError('Streaming failed', error.message);
    }
  }

  async getChatHistory(chatId: string): Promise<ChatMessage[]> {
    await this.authenticate();

    try {
      logger.debug('Fetching chat history', { chatId });
      const history = await this.client.fetchChatHistory(chatId);
      
      if (!history || !history.messages) {
        return [];
      }

      return history.messages;
    } catch (error: any) {
      logger.error('Failed to fetch chat history', { error: error.message });
      throw new ServerError('Failed to fetch chat history', error.message);
    }
  }

  async deleteMessage(chatId: string, messageId: string): Promise<void> {
    await this.authenticate();

    try {
      logger.debug('Deleting message', { chatId, messageId });
      await this.client.deleteMessage(chatId, messageId);
      logger.debug('Message deleted successfully');
    } catch (error: any) {
      logger.error('Failed to delete message', { error: error.message });
      throw new ServerError('Failed to delete message', error.message);
    }
  }
}
