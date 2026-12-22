import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from "@nestjs/common";
import { Observable, tap } from "rxjs";
import { Request } from "express";

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger("HTTP");

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>();

    const started = Date.now();

    const requestId = req.headers["x-request-id"];

    const handler = `${context.getClass().name}.${context.getHandler().name}`;

    return next.handle().pipe(
      tap({
        next: () => {
          this.log(req, handler, requestId, started, "ok");
        },

        error: (error: unknown) => {
          const outcome =
            error instanceof Error ? error.name : "Error";

          this.log(req, handler, requestId, started, outcome);
        },
      }),
    );
  }

  private log(
    req: Request,
    handler: string,
    id: string | string[] | undefined,
    started: number,
    outcome: string,
  ) {
    const duration = Date.now() - started;

    this.logger.log(
      `${req.method} ${req.url} -> ${handler} ${outcome} ${duration}ms [${id}]`,
    );
  }
}