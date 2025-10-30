import { logger } from './logger.js';

export interface SessionData {
  chatId: string;
  characterId: string;
  greeting?: string;
  lastMessageId?: string;
  createdAt: number;
}

class SessionManager {
  private sessions: Map<string, SessionData> = new Map();
  private readonly MAX_SESSIONS = 1000;
  private readonly SESSION_TTL = 24 * 60 * 60 * 1000;

  generateSessionKey(token: string, characterId: string): string {
    const tokenHash = Buffer.from(token.slice(0, 16)).toString('base64');
    return `${tokenHash}:${characterId}`;
  }

  getSession(key: string): SessionData | undefined {
    const session = this.sessions.get(key);
    
    if (session && Date.now() - session.createdAt > this.SESSION_TTL) {
      logger.debug('Session expired, removing', { sessionKey: key });
      this.sessions.delete(key);
      return undefined;
    }

    return session;
  }

  setSession(key: string, data: SessionData): void {
    if (this.sessions.size >= this.MAX_SESSIONS) {
      const oldestKey = this.sessions.keys().next().value;
      this.sessions.delete(oldestKey);
      logger.debug('Session cache full, removed oldest session');
    }

    this.sessions.set(key, {
      ...data,
      createdAt: Date.now(),
    });
    
    logger.debug('Session saved', { sessionKey: key, chatId: data.chatId });
  }

  updateLastMessage(key: string, messageId: string): void {
    const session = this.getSession(key);
    if (session) {
      session.lastMessageId = messageId;
      this.sessions.set(key, session);
    }
  }

  clearSession(key: string): void {
    this.sessions.delete(key);
    logger.debug('Session cleared', { sessionKey: key });
  }

  cleanup(): void {
    const now = Date.now();
    let removedCount = 0;

    for (const [key, session] of this.sessions.entries()) {
      if (now - session.createdAt > this.SESSION_TTL) {
        this.sessions.delete(key);
        removedCount++;
      }
    }

    if (removedCount > 0) {
      logger.info(`Cleaned up ${removedCount} expired sessions`);
    }
  }
}

export const sessionManager = new SessionManager();

setInterval(() => {
  sessionManager.cleanup();
}, 60 * 60 * 1000);
