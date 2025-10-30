export interface ErrorResponse {
  error: {
    message: string;
    type: string;
    code: string;
    details?: string;
  };
}

export class ProxyError extends Error {
  statusCode: number;
  type: string;
  code: string;
  details?: string;

  constructor(message: string, statusCode: number, type: string, code: string, details?: string) {
    super(message);
    this.name = 'ProxyError';
    this.statusCode = statusCode;
    this.type = type;
    this.code = code;
    this.details = details;
  }

  toJSON(): ErrorResponse {
    return {
      error: {
        message: this.message,
        type: this.type,
        code: this.code,
        details: this.details,
      },
    };
  }
}

export class AuthenticationError extends ProxyError {
  constructor(message: string = 'Invalid or expired Character.AI token', details?: string) {
    super(message, 401, 'authentication_error', 'invalid_token', details);
  }
}

export class NotFoundError extends ProxyError {
  constructor(message: string = 'Character not found', details?: string) {
    super(message, 404, 'not_found_error', 'character_not_found', details);
  }
}

export class RateLimitError extends ProxyError {
  constructor(message: string = 'Character.AI rate limit exceeded', details?: string) {
    super(message, 429, 'rate_limit_error', 'rate_limit_exceeded', details);
  }
}

export class SyncConflictError extends ProxyError {
  constructor(message: string = 'Message history mismatch', details?: string) {
    super(message, 409, 'sync_conflict_error', 'history_mismatch', details);
  }
}

export class ValidationError extends ProxyError {
  constructor(message: string, details?: string) {
    super(message, 400, 'validation_error', 'invalid_request', details);
  }
}

export class ServerError extends ProxyError {
  constructor(message: string = 'Internal server error', details?: string) {
    super(message, 500, 'server_error', 'internal_error', details);
  }
}
