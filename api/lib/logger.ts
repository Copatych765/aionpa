import winston from 'winston';

const logLevel = process.env.LOG_LEVEL || 'info';
const enableDetailedLogging = process.env.ENABLE_DETAILED_LOGGING === 'true';

export const logger = winston.createLogger({
  level: logLevel,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'characterai-openai-proxy' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message, ...metadata }) => {
          let msg = `${timestamp} [${level}]: ${message}`;
          if (enableDetailedLogging && Object.keys(metadata).length > 0) {
            msg += ` ${JSON.stringify(metadata)}`;
          }
          return msg;
        })
      ),
    }),
  ],
});

export function logRequest(requestId: string, method: string, path: string, metadata?: any) {
  logger.info(`[${requestId}] ${method} ${path}`, metadata);
}

export function logResponse(requestId: string, statusCode: number, metadata?: any) {
  logger.info(`[${requestId}] Response ${statusCode}`, metadata);
}

export function logError(requestId: string, error: Error, metadata?: any) {
  logger.error(`[${requestId}] Error: ${error.message}`, {
    ...metadata,
    stack: error.stack,
  });
}

export function logDebug(requestId: string, message: string, metadata?: any) {
  logger.debug(`[${requestId}] ${message}`, metadata);
}
