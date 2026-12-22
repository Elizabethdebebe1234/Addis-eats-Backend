
import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const requestId = (req as Request & { id?: string }).id;

    if (requestId) {
      res.setHeader("x-request-id", requestId);
    }

    next();
  }
}
