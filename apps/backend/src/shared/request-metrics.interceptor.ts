import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor
} from "@nestjs/common";
import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { httpRequestsTotal } from "../metrics";

@Injectable()
export class RequestMetricsInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<{ method: string; route?: { path?: string }; url: string }>();
    const response = context.switchToHttp().getResponse<{ statusCode: number }>();
    const path = request.route?.path ?? request.url;

    return next.handle().pipe(
      finalize(() => {
        httpRequestsTotal.inc({
          method: request.method,
          path,
          status_code: String(response.statusCode)
        });
      })
    );
  }
}
