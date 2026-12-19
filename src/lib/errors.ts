import { ZodError } from "zod";
import { NextResponse } from "next/server";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "AI_SERVICE_ERROR"
  | "DATABASE_ERROR"
  | "RATE_LIMIT_EXCEEDED"
  | "INTERNAL_ERROR";

export interface ApiErrorResponse {
  error: string;
  code: ErrorCode;
  statusCode: number;
  details?: Record<string, any>;
  timestamp: string;
}

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly details?: Record<string, any>;

  constructor(
    message: string,
    code: ErrorCode = "INTERNAL_ERROR",
    statusCode: number = 500,
    details?: Record<string, any>
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, "VALIDATION_ERROR", 400, details);
    this.name = "ValidationError";
  }
}

export class AIServiceError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, "AI_SERVICE_ERROR", 502, details);
    this.name = "AIServiceError";
  }
}

export class DatabaseError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, "DATABASE_ERROR", 500, details);
    this.name = "DatabaseError";
  }
}

/**
 * Normalizes any caught error into a standard JSON API NextResponse envelope.
 */
export function toApiErrorResponse(error: unknown): NextResponse<ApiErrorResponse> {
  const timestamp = new Date().toISOString();

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Input validation failed. Please check submitted data.",
        code: "VALIDATION_ERROR",
        statusCode: 400,
        details: error.flatten().fieldErrors,
        timestamp,
      },
      { status: 400 }
    );
  }

  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
        statusCode: error.statusCode,
        details: error.details,
        timestamp,
      },
      { status: error.statusCode }
    );
  }

  const message = error instanceof Error ? error.message : "An unexpected server error occurred.";
  return NextResponse.json(
    {
      error: message,
      code: "INTERNAL_ERROR",
      statusCode: 500,
      timestamp,
    },
    { status: 500 }
  );
}

