import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";

import type { Request, Response } from "express";

import {
  OrderNotFoundError,
  PaymentDeclinedError,
  InvalidTransitionError,
} from "../../orders/order.errors";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();

    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();

    const translated = this.translate(exception);

    const statusCode = translated.statusCode;

    if (statusCode >= 500) {
      this.logger.error(
        exception instanceof Error
          ? exception.stack
          : String(exception),
      );
    }

    

response.status(statusCode).json({
  statusCode,
  message: translated.message,
  path: request.url,
  timestamp: new Date().toISOString(),
  requestId: request.headers["x-request-id"] ?? null,
});
  }

  private translate(exception: unknown): {
    statusCode: number;
    message: string | string[];
  } {
    // Existing NestJS HTTP errors
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const errorResponse = exception.getResponse();

      let message: string | string[] = exception.message;

      if (
        typeof errorResponse === "object" &&
        errorResponse !== null &&
        "message" in errorResponse
      ) {
        const responseMessage = errorResponse.message;

        if (
          typeof responseMessage === "string" ||
          Array.isArray(responseMessage)
        ) {
          message = responseMessage as string | string[];
        }
      }

      return { statusCode, message };
    }

    // Order not found
    if (exception instanceof OrderNotFoundError) {
      return {
        statusCode: HttpStatus.NOT_FOUND,
        message: exception.message,
      };
    }

    // Invalid order status transition
    if (exception instanceof InvalidTransitionError) {
      return {
        statusCode: HttpStatus.CONFLICT,
        message: exception.message,
      };
    }

    // TeleBirr payment declined
    if (exception instanceof PaymentDeclinedError) {
      return {
        statusCode: HttpStatus.PAYMENT_REQUIRED,
        message: exception.message,
      };
    }



    if (
  typeof exception === "object" &&
  exception !== null &&
  "code" in exception
) {
  const code = (exception as { code: string }).code;

  if (code === "LIMIT_FILE_SIZE") {
    return {
      statusCode: HttpStatus.PAYLOAD_TOO_LARGE,
      message: "File must not exceed 2 MB",
    };
  }

  if (code === "LIMIT_UNEXPECTED_FILE") {
    return {
      statusCode: HttpStatus.BAD_REQUEST,
      message: "Unexpected file field. Use 'file'",
    };
  }
}

    // Unknown errors
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: "Internal server error",
    };
  }
}