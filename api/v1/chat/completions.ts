import type { VercelRequest, VercelResponse } from '@vercel/node';
import { CharacterAIClient } from '../../lib/characterai.js';
import { OpenAITransformer } from '../../lib/transformer.js';
import { sessionManager } from '../../lib/session-manager.js';
import { logger, logRequest, logResponse, logError, logDebug } from '../../lib/logger.js';
import { ProxyError, AuthenticationError, ValidationError } from '../../lib/errors.js';
import { randomUUID } from 'crypto';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const requestId = randomUUID();
  
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: { message: 'Method not allowed', type: 'method_not_allowed', code: 'method_not_allowed' } });
    return;
  }

  try {
    logRequest(requestId, req.method!, req.url!, { headers: req.headers });

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Missing or invalid Authorization header. Use: Bearer <CHARACTER_AI_TOKEN>');
    }

    const token = authHeader.substring(7);
    
    const openAIRequest = OpenAITransformer.validateRequest(req.body);
    const characterId = OpenAITransformer.extractCharacterId(openAIRequest);
    const userMessage = OpenAITransformer.extractUserMessage(openAIRequest.messages);
    const streaming = openAIRequest.stream || false;

    logDebug(requestId, 'Processing request', {
      characterId,
      messageCount: openAIRequest.messages.length,
      streaming,
      messagePreview: userMessage.substring(0, 100),
    });

    const client = new CharacterAIClient(token);
    const sessionKey = sessionManager.generateSessionKey(token, characterId);
    let session = sessionManager.getSession(sessionKey);

    let chatId: string;
    let greeting: string | undefined;

    if (!session) {
      logDebug(requestId, 'No existing session, creating new chat');
      const chat = await client.getOrCreateChat(characterId);
      chatId = chat.chat_id;
      greeting = chat.greeting;

      sessionManager.setSession(sessionKey, {
        chatId,
        characterId,
        greeting,
        createdAt: Date.now(),
      });

      if (greeting && openAIRequest.messages.length === 1 && openAIRequest.messages[0].role === 'user') {
        logDebug(requestId, 'Including greeting message in context');
      }
    } else {
      chatId = session.chatId;
      greeting = session.greeting;
      logDebug(requestId, 'Using existing session', { chatId });
    }

    if (streaming) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      try {
        const responseGenerator = await client.sendMessage(characterId, chatId, userMessage, true);
        
        let fullText = '';
        for await (const chunk of responseGenerator as AsyncGenerator<string>) {
          fullText += chunk;
          const response = OpenAITransformer.createResponse(characterId, chunk, true);
          res.write(OpenAITransformer.formatSSE(response));
        }

        const endResponse = OpenAITransformer.createStreamEndResponse(characterId);
        res.write(OpenAITransformer.formatSSE(endResponse));
        res.write('data: [DONE]\n\n');

        logDebug(requestId, 'Streaming complete', { totalLength: fullText.length });
        logResponse(requestId, 200, { streaming: true, responseLength: fullText.length });
        
        res.end();
      } catch (error: any) {
        logError(requestId, error);
        const errorResponse = OpenAITransformer.formatSSE({
          error: {
            message: error.message || 'Streaming failed',
            type: 'streaming_error',
            code: 'stream_failed',
          },
        });
        res.write(errorResponse);
        res.end();
      }
    } else {
      const response = await client.sendMessage(characterId, chatId, userMessage, false);
      const responseText = (response as any).text || '';

      const openAIResponse = OpenAITransformer.createResponse(characterId, responseText, false);

      logDebug(requestId, 'Response generated', { responseLength: responseText.length });
      logResponse(requestId, 200, { responseLength: responseText.length });

      res.status(200).json(openAIResponse);
    }

  } catch (error: any) {
    logError(requestId, error);

    if (error instanceof ProxyError) {
      const errorResponse = error.toJSON();
      logResponse(requestId, error.statusCode, errorResponse);
      res.status(error.statusCode).json(errorResponse);
    } else {
      const errorResponse = {
        error: {
          message: error.message || 'Internal server error',
          type: 'server_error',
          code: 'internal_error',
          details: error.stack,
        },
      };
      logResponse(requestId, 500, errorResponse);
      res.status(500).json(errorResponse);
    }
  }
}
