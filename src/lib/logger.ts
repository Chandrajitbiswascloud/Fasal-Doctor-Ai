/**
 * Structured Production Logger for Fasal Doctor (ফসল ডাক্তার)
 * Formats logs as structured JSON in production for log ingestion,
 * and pretty-prints in development mode. Automatically redacts secrets,
 * base64 images, prompts, and PII.
 */

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogContext {
  service?: string;
  requestId?: string;
  userId?: string;
  path?: string;
  method?: string;
  durationMs?: number;
  [key: string]: unknown;
}

const SENSITIVE_KEYS = [
  "password",
  "secret",
  "token",
  "apikey",
  "api_key",
  "service_role",
  "authorization",
  "cookie",
  "email",
  "phone",
  "prompt",
  "systeminstruction",
  "base64",
  "image",
];

function redactStringPatterns(input: string): string {
  return input
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[REDACTED_GEMINI_KEY]")
    .replace(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*/g, "[REDACTED_JWT]")
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]")
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[REDACTED_EMAIL]")
    .replace(/\b(?:\+91[-\s]?)?[6-9]\d{9}\b/g, "[REDACTED_PHONE]");
}

function sanitizeValue(key: string, value: unknown): unknown {
  if (typeof value === "string") {
    if (
      value.startsWith("data:image/") ||
      (value.length > 500 && /^[A-Za-z0-9+/=\s]+$/.test(value.slice(0, 64)))
    ) {
      return `[BASE64_IMAGE_TRUNCATED_${value.length}_CHARS]`;
    }
    const lowerKey = key.toLowerCase();
    if (SENSITIVE_KEYS.some((s) => lowerKey.includes(s))) {
      return "[REDACTED]";
    }
    return redactStringPatterns(value);
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(key, item));
  }

  if (value && typeof value === "object") {
    const cleanObj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      cleanObj[k] = sanitizeValue(k, v);
    }
    return cleanObj;
  }

  return value;
}

class Logger {
  private isProduction = process.env.NODE_ENV === "production";

  private formatMessage(
    level: LogLevel,
    message: string,
    context?: LogContext,
    error?: unknown
  ) {
    const timestamp = new Date().toISOString();
    const safeMessage = redactStringPatterns(message);
    const cleanContext = context ? (sanitizeValue("context", context) as LogContext) : {};

    const errorDetails = error instanceof Error
      ? {
          name: error.name,
          message: redactStringPatterns(error.message),
          stack: this.isProduction ? undefined : error.stack ? redactStringPatterns(error.stack) : undefined,
        }
      : error
      ? { message: redactStringPatterns(String(error)) }
      : undefined;

    if (this.isProduction) {
      return JSON.stringify({
        timestamp,
        level: level.toUpperCase(),
        app: "fasal-doctor",
        message: safeMessage,
        ...cleanContext,
        ...(errorDetails ? { error: errorDetails } : {}),
      });
    }

    const color = {
      debug: "\x1b[34m",
      info: "\x1b[32m",
      warn: "\x1b[33m",
      error: "\x1b[31m",
    }[level];
    const reset = "\x1b[0m";

    const contextStr = Object.keys(cleanContext).length > 0 ? ` ${JSON.stringify(cleanContext)}` : "";
    const errorStr = errorDetails ? ` [Error: ${errorDetails.message}]` : "";
    return `${color}[${level.toUpperCase()}]${reset} ${timestamp} [fasal-doctor] ${safeMessage}${contextStr}${errorStr}`;
  }

  public info(message: string, context?: LogContext): void {
    console.log(this.formatMessage("info", message, context));
  }

  public warn(message: string, context?: LogContext, error?: unknown): void {
    console.warn(this.formatMessage("warn", message, context, error));
  }

  public error(message: string, context?: LogContext, error?: unknown): void {
    console.error(this.formatMessage("error", message, context, error));
  }

  public debug(message: string, context?: LogContext): void {
    if (!this.isProduction || process.env.LOG_LEVEL === "debug") {
      console.debug(this.formatMessage("debug", message, context));
    }
  }
}

export const logger = new Logger();
